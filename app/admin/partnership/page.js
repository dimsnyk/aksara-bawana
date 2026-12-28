
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const STATUS = {
  waiting: "Menunggu",
  processing: "Diproses",
  approved: "Disetujui",
  rejected: "Ditolak",
};

function formatDate(value) {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "-";

  return new Date(value).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Field({ label, value }) {
  return (
    <div className="pa-document-field">
      <span>{label}</span>
      <div>{value || "-"}</div>
    </div>
  );
}

export default function PartnershipAdminPage() {
  const router = useRouter();

  const [applications, setApplications] = useState([]);
  const [selected, setSelected] = useState(null);
  const [logo, setLogo] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setMessage("");

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.access_token) {
        router.replace("/admin");
        return;
      }

      const [{ data, error }, { data: contentData }] = await Promise.all([
        supabase
          .from("partnership_applications")
          .select("*")
          .order("created_at", { ascending: false }),

        supabase
          .from("site_content")
          .select("content")
          .limit(1)
          .maybeSingle(),
      ]);

      if (error) throw error;

      setApplications(data || []);
      setLogo(contentData?.content?.logo_url || "");
    } catch (error) {
      console.error(error);
      setMessage(error.message || "Gagal memuat pengajuan kerja sama.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function updateStatus(status) {
    if (!selected || saving) return;

    setSaving(true);
    setMessage("");

    try {
      const { error } = await supabase
        .from("partnership_applications")
        .update({
          status,
          admin_notes: adminNotes.trim() || null,
        })
        .eq("id", selected.id);

      if (error) throw error;

      const updated = {
        ...selected,
        status,
        admin_notes: adminNotes.trim() || null,
      };

      setSelected(updated);
      setApplications((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      setMessage("Status pengajuan berhasil diperbarui.");
    } catch (error) {
      console.error(error);
      setMessage(error.message || "Gagal memperbarui status.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteApplication(item) {
    const confirmed = window.confirm(
      `Hapus pengajuan dari "${item.institution_name}"? Tindakan ini tidak dapat dibatalkan.`
    );

    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from("partnership_applications")
        .delete()
        .eq("id", item.id);

      if (error) throw error;

      setApplications((current) =>
        current.filter((application) => application.id !== item.id)
      );

      if (selected?.id === item.id) setSelected(null);

      setMessage("Pengajuan berhasil dihapus.");
    } catch (error) {
      console.error(error);
      setMessage(error.message || "Gagal menghapus pengajuan.");
    }
  }

  function printDocument() {
    if (!selected) return;
    window.print();
  }

  const filteredApplications = applications.filter((item) => {
    const matchesStatus =
      filter === "all" || item.status === filter;

    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      !keyword ||
      [
        item.institution_name,
        item.subject,
        item.contact_name,
        item.letter_number,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(keyword));

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="pa-admin">
      <aside className="pa-sidebar no-print">
        <div className="pa-sidebar-brand">
          {logo ? (
            <img src={logo} alt="Aksara Bawana" />
          ) : (
            <div className="pa-brand-fallback">A.</div>
          )}
          <div>
            <strong>AKSARA BAWANA</strong>
            <span>ADMINISTRATION</span>
          </div>
        </div>

        <div className="pa-menu-label">MENU UTAMA</div>

        <nav className="pa-menu">
          <Link href="/admin/dashboard">▦ Dashboard</Link>
          <Link href="/admin/news">▤ Kelola Berita</Link>
          <Link href="/admin/content">◈ Konten Website</Link>
          <Link href="/admin/messages">✉ Pesan Masuk</Link>
          <Link href="/admin/recruitment">♙ Recruitment</Link>
          <Link href="/admin/partnership" className="active">
            ⇄ Pengajuan Kerja Sama
          </Link>
          <Link href="/admin/customer-service">☏ Customer Service</Link>
        </nav>

        <div className="pa-sidebar-bottom">
          <Link href="/">← Kembali ke Website</Link>
        </div>
      </aside>

      <main className="pa-main">
        <div className="pa-topbar no-print">
          <div>
            <span className="pa-eyebrow">ADMINISTRATION / PARTNERSHIP</span>
            <h1>Pengajuan Kerja Sama</h1>
            <p>Kelola surat permohonan kerja sama yang masuk.</p>
          </div>

          <button className="pa-refresh" onClick={loadData}>
            ↻ Perbarui Data
          </button>
        </div>

        {message && (
          <div className="pa-message no-print">{message}</div>
        )}

        {!selected ? (
          <>
            <div className="pa-stat-grid no-print">
              <div className="pa-stat">
                <span>Total Pengajuan</span>
                <strong>{applications.length}</strong>
              </div>
              <div className="pa-stat">
                <span>Menunggu</span>
                <strong>
                  {applications.filter((item) => item.status === "waiting").length}
                </strong>
              </div>
              <div className="pa-stat">
                <span>Diproses</span>
                <strong>
                  {applications.filter((item) => item.status === "processing").length}
                </strong>
              </div>
              <div className="pa-stat">
                <span>Disetujui</span>
                <strong>
                  {applications.filter((item) => item.status === "approved").length}
                </strong>
              </div>
            </div>

            <section className="pa-panel no-print">
              <div className="pa-panel-heading">
                <div>
                  <h2>Daftar Pengajuan</h2>
                  <p>Seluruh permohonan kerja sama yang diterima website.</p>
                </div>
              </div>

              <div className="pa-toolbar">
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari instansi, nomor surat, atau narahubung..."
                />

                <select
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                >
                  <option value="all">Semua Status</option>
                  <option value="waiting">Menunggu</option>
                  <option value="processing">Diproses</option>
                  <option value="approved">Disetujui</option>
                  <option value="rejected">Ditolak</option>
                </select>
              </div>

              {loading ? (
                <div className="pa-empty">Memuat data pengajuan...</div>
              ) : filteredApplications.length === 0 ? (
                <div className="pa-empty">
                  Belum ada pengajuan yang sesuai.
                </div>
              ) : (
                <div className="pa-table-wrap">
                  <table className="pa-table">
                    <thead>
                      <tr>
                        <th>Nomor Surat</th>
                        <th>Instansi Pengaju</th>
                        <th>Perihal</th>
                        <th>Tanggal Masuk</th>
                        <th>Status</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredApplications.map((item) => (
                        <tr key={item.id}>
                          <td className="pa-number">
                            {item.letter_number || "Belum tersedia"}
                          </td>
                          <td>
                            <strong>{item.institution_name}</strong>
                            <small>{item.contact_name}</small>
                          </td>
                          <td>{item.subject}</td>
                          <td>{formatDate(item.created_at)}</td>
                          <td>
                            <span className={`pa-status ${item.status}`}>
                              {STATUS[item.status] || item.status}
                            </span>
                          </td>
                          <td>
                            <div className="pa-actions">
                              <button
                                onClick={() => {
                                  setSelected(item);
                                  setAdminNotes(item.admin_notes || "");
                                  setMessage("");
                                }}
                              >
                                Detail
                              </button>
                              <button
                                className="delete"
                                onClick={() => deleteApplication(item)}
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : (
          <div className="pa-detail-layout">
            <section className="pa-detail-panel no-print">
              <button
                className="pa-back"
                onClick={() => {
                  setSelected(null);
                  setMessage("");
                }}
              >
                ← Kembali ke daftar
              </button>

              <div className="pa-detail-heading">
                <span className="pa-eyebrow">DETAIL PENGAJUAN</span>
                <h2>{selected.institution_name}</h2>
                <p>{selected.letter_number}</p>
                <span className={`pa-status ${selected.status}`}>
                  {STATUS[selected.status] || selected.status}
                </span>
              </div>

              <div className="pa-detail-section">
                <h3>Identitas Instansi</h3>
                <Field label="Asal Instansi" value={selected.institution_name} />
                <Field label="Alamat Instansi" value={selected.institution_address} />
                <Field label="Perihal" value={selected.subject} />
                <Field label="Tanggal Pengajuan" value={formatDate(selected.created_at)} />
              </div>

              <div className="pa-detail-section">
                <h3>Rencana Kerja Sama</h3>
                <Field label="Bentuk Kerja Sama" value={selected.cooperation_type} />
                <Field label="Ruang Lingkup Pihak Pertama" value={selected.scope_first_party} />
                <Field label="Ruang Lingkup Aksara Bawana" value={selected.scope_second_party} />
                <Field label="Waktu Pelaksanaan" value={selected.implementation_period} />
                <Field label="Lokasi Pelaksanaan" value={selected.implementation_location} />
                <Field label="Tujuan dan Manfaat" value={selected.purpose_benefit} />
              </div>

              <div className="pa-detail-section">
                <h3>Narahubung</h3>
                <Field label="Nama" value={selected.contact_name} />
                <Field label="Jabatan" value={selected.contact_position} />
                <Field label="Telepon" value={selected.contact_phone} />
                <Field label="Email" value={selected.contact_email} />
              </div>

              <div className="pa-detail-section">
                <h3>Penandatangan dari Instansi Pengaju</h3>
                <Field label="Nama" value={selected.signatory_name} />
                <Field label="Jabatan" value={selected.signatory_position} />
              </div>

              <div className="pa-detail-section">
                <h3>Pengelolaan Pengajuan</h3>
                <label className="pa-admin-label">Catatan Admin</label>
                <textarea
                  value={adminNotes}
                  onChange={(event) => setAdminNotes(event.target.value)}
                  rows={4}
                  placeholder="Tambahkan catatan internal atau tindak lanjut..."
                />

                <div className="pa-status-buttons">
                  <button
                    disabled={saving}
                    onClick={() => updateStatus("waiting")}
                  >
                    Menunggu
                  </button>
                  <button
                    disabled={saving}
                    onClick={() => updateStatus("processing")}
                  >
                    Diproses
                  </button>
                  <button
                    disabled={saving}
                    onClick={() => updateStatus("approved")}
                  >
                    Setujui
                  </button>
                  <button
                    disabled={saving}
                    onClick={() => updateStatus("rejected")}
                  >
                    Tolak
                  </button>
                </div>

                <button
                  className="pa-print-button"
                  onClick={printDocument}
                >
                  Cetak Dokumen / Simpan PDF
                </button>
              </div>
            </section>

            <section className="pa-print-document">
              <div className="pa-letterhead">
                {logo && <img src={logo} alt="Logo Aksara Bawana" />}
                <div>
                  <h1>AKSARA BAWANA</h1>
                  <p>
                    Gg. PJKA, No. 148, Rt.005/Rw.004, Pakis Kembar, Pakis,
                    Malang – 65154
                  </p>
                  <p>
                    Telp: 0851-6284-0311 | Email: aksarabawana@gmail.com
                    | Web: aksarabawana.web.id
                  </p>
                </div>
              </div>

              <div className="pa-letter-rule" />

              <div className="pa-letter-date">
                Malang, {formatDate(selected.created_at)}
              </div>

              <div className="pa-letter-meta">
                <div>
                  <span>Nomor</span>
                  <span>: {selected.letter_number || "-"}</span>
                </div>
                <div>
                  <span>Perihal</span>
                  <span>: {selected.subject || "Permohonan Kerja Sama"}</span>
                </div>
                <div>
                  <span>Lampiran</span>
                  <span>: -</span>
                </div>
              </div>

              <div className="pa-letter-recipient">
                Kepada Yth.
                <br />
                Pimpinan Aksara Bawana
                <br />
                di Tempat
              </div>

              <p className="pa-letter-opening">Dengan hormat,</p>

              <p className="pa-letter-paragraph">
                Kami yang bertanda tangan di bawah ini, mewakili{" "}
                <strong>{selected.institution_name}</strong>, bermaksud
                mengajukan kerja sama dengan Aksara Bawana. Adapun rincian
                rencana kerja sama yang kami ajukan adalah sebagai berikut:
              </p>

              <table className="pa-letter-table">
                <tbody>
                  <tr>
                    <th>Asal Instansi</th>
                    <td>{selected.institution_name}</td>
                  </tr>
                  <tr>
                    <th>Bentuk Kerja Sama</th>
                    <td>{selected.cooperation_type}</td>
                  </tr>
                  <tr>
                    <th>Ruang Lingkup</th>
                    <td>
                      <p>
                        <strong>Pihak Pertama:</strong>
                        <br />
                        {selected.scope_first_party}
                      </p>
                      <p>
                        <strong>Pihak Kedua (Aksara Bawana):</strong>
                        <br />
                        {selected.scope_second_party}
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <th>Waktu Pelaksanaan</th>
                    <td>{selected.implementation_period}</td>
                  </tr>
                  <tr>
                    <th>Lokasi Pelaksanaan</th>
                    <td>{selected.implementation_location}</td>
                  </tr>
                  <tr>
                    <th>Tujuan / Manfaat</th>
                    <td>{selected.purpose_benefit}</td>
                  </tr>
                </tbody>
              </table>

              <p className="pa-letter-paragraph">
                Sebagai narahubung dalam pengajuan ini, kami menunjuk:
              </p>

              <div className="pa-letter-contact">
                <div><span>Nama</span><span>: {selected.contact_name}</span></div>
                <div><span>Jabatan</span><span>: {selected.contact_position}</span></div>
                <div><span>No. Telepon</span><span>: {selected.contact_phone}</span></div>
                <div><span>Email</span><span>: {selected.contact_email}</span></div>
              </div>

              <p className="pa-letter-paragraph">
                Demikian pengajuan kerja sama ini kami sampaikan. Besar
                harapan kami agar rencana kolaborasi ini dapat ditindaklanjuti
                dan memberikan manfaat bagi kedua belah pihak. Atas perhatian
                dan kesempatan yang diberikan, kami mengucapkan terima kasih.
              </p>

              <div className="pa-signatures">
                <div>
                  <p>Pimpinan Instansi / Perusahaan Pengaju,</p>
                  <div className="pa-sign-space" />
                  <strong>{selected.signatory_name}</strong>
                  <span>{selected.signatory_position}</span>
                </div>

                <div>
                  <p>Pimpinan / Direktur Aksara Bawana,</p>
                  <div className="pa-sign-space" />
                  <strong>M. Dimas Alhamdani., S.Pd., MOS</strong>
                  <span>Pimpinan / Direktur</span>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #f6f3f0;
        }

        .pa-admin {
          min-height: 100vh;
          color: #38252c;
          font-family: Arial, sans-serif;
        }

        .pa-sidebar {
          position: fixed;
          inset: 0 auto 0 0;
          z-index: 20;
          display: flex;
          flex-direction: column;
          width: 255px;
          padding: 25px 17px;
          background: #351522;
          color: #fff;
        }

        .pa-sidebar-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 8px 30px;
          border-bottom: 1px solid #ffffff1c;
        }

        .pa-sidebar-brand img,
        .pa-brand-fallback {
          width: 42px;
          height: 42px;
          object-fit: contain;
          border-radius: 8px;
          background: white;
        }

        .pa-brand-fallback {
          display: grid;
          place-items: center;
          color: #4b1d2d;
          font-weight: 900;
          font-size: 20px;
        }

        .pa-sidebar-brand strong,
        .pa-sidebar-brand span {
          display: block;
        }

        .pa-sidebar-brand strong {
          font-size: 12px;
          letter-spacing: 1px;
        }

        .pa-sidebar-brand span {
          margin-top: 5px;
          color: #d8b77e;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .pa-menu-label {
          margin: 30px 10px 12px;
          color: #c3a9ae;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .pa-menu {
          display: grid;
          gap: 6px;
        }

        .pa-menu a,
        .pa-sidebar-bottom a {
          display: block;
          padding: 12px 13px;
          border-radius: 7px;
          color: #e9dfe2;
          text-decoration: none;
          font-size: 12px;
          transition: .2s;
        }

        .pa-menu a:hover,
        .pa-menu a.active {
          background: #ffffff17;
          color: #f0c979;
        }

        .pa-sidebar-bottom {
          margin-top: auto;
          border-top: 1px solid #ffffff1c;
          padding-top: 15px;
        }

        .pa-main {
          min-height: 100vh;
          margin-left: 255px;
          padding: 38px;
        }

        .pa-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 28px;
        }

        .pa-eyebrow {
          color: #a17b4c;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .pa-topbar h1 {
          margin: 9px 0 6px;
          color: #451b2b;
          font-size: 30px;
        }

        .pa-topbar p,
        .pa-panel-heading p {
          margin: 0;
          color: #8d7d7d;
          font-size: 13px;
        }

        .pa-refresh,
        .pa-back {
          padding: 11px 15px;
          border: 1px solid #e7dcd6;
          border-radius: 7px;
          background: white;
          color: #4b1d2d;
          cursor: pointer;
          font-weight: 700;
        }

        .pa-message {
          padding: 13px 16px;
          margin-bottom: 18px;
          border: 1px solid #ead9bd;
          border-radius: 7px;
          background: #fff8eb;
          color: #74552c;
          font-size: 13px;
        }

        .pa-stat-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 23px;
        }

        .pa-stat {
          padding: 20px;
          border: 1px solid #eee4df;
          border-radius: 10px;
          background: white;
        }

        .pa-stat span {
          display: block;
          color: #8c7b7b;
          font-size: 11px;
        }

        .pa-stat strong {
          display: block;
          margin-top: 9px;
          color: #4b1d2d;
          font-size: 28px;
        }

        .pa-panel,
        .pa-detail-panel {
          padding: 25px;
          border: 1px solid #eee4df;
          border-radius: 10px;
          background: white;
        }

        .pa-panel-heading h2 {
          margin: 0 0 7px;
          color: #451b2b;
          font-size: 19px;
        }

        .pa-toolbar {
          display: flex;
          gap: 12px;
          margin: 22px 0;
        }

        .pa-toolbar input,
        .pa-toolbar select {
          min-width: 0;
          padding: 12px;
          border: 1px solid #e8ded9;
          border-radius: 6px;
          background: #fffdfb;
          color: #49343a;
          font: inherit;
          font-size: 12px;
        }

        .pa-toolbar input {
          flex: 1;
        }

        .pa-table-wrap {
          overflow-x: auto;
        }

        .pa-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 12px;
        }

        .pa-table th {
          padding: 13px 10px;
          background: #f8f3ef;
          color: #78686a;
          font-size: 10px;
          letter-spacing: .5px;
          white-space: nowrap;
        }

        .pa-table td {
          padding: 15px 10px;
          border-bottom: 1px solid #f0eae6;
          vertical-align: middle;
        }

        .pa-table td strong,
        .pa-table td small {
          display: block;
        }

        .pa-table td strong {
          color: #49303a;
        }

        .pa-table td small {
          margin-top: 5px;
          color: #968889;
        }

        .pa-number {
          color: #805b36;
          font-weight: 700;
          white-space: nowrap;
        }

        .pa-status {
          display: inline-block;
          padding: 6px 9px;
          border-radius: 20px;
          background: #f2eee9;
          color: #71635e;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }

        .pa-status.waiting {
          background: #fff3d9;
          color: #8b6425;
        }

        .pa-status.processing {
          background: #e9f0fb;
          color: #42628e;
        }

        .pa-status.approved {
          background: #e7f5e9;
          color: #347044;
        }

        .pa-status.rejected {
          background: #fbe9e8;
          color: #a34a47;
        }

        .pa-actions {
          display: flex;
          gap: 6px;
        }

        .pa-actions button {
          padding: 7px 9px;
          border: 0;
          border-radius: 5px;
          background: #4b1d2d;
          color: white;
          font-size: 10px;
          cursor: pointer;
        }

        .pa-actions button.delete {
          background: #f7e9e7;
          color: #a13f3a;
        }

        .pa-empty {
          padding: 50px 15px;
          color: #978989;
          text-align: center;
          font-size: 13px;
        }

        .pa-detail-layout {
          display: grid;
          grid-template-columns: minmax(320px, 440px) minmax(0, 1fr);
          align-items: start;
          gap: 25px;
        }

        .pa-detail-panel {
          max-height: calc(100vh - 60px);
          overflow: auto;
        }

        .pa-detail-heading {
          padding: 24px 0 20px;
          border-bottom: 1px solid #eee7e2;
        }

        .pa-detail-heading h2 {
          margin: 10px 0 5px;
          color: #451b2b;
          font-size: 23px;
        }

        .pa-detail-heading p {
          margin: 0 0 12px;
          color: #8a7b79;
          font-size: 11px;
        }

        .pa-detail-section {
          padding: 22px 0;
          border-bottom: 1px solid #eee7e2;
        }

        .pa-detail-section h3 {
          margin: 0 0 17px;
          color: #4b1d2d;
          font-size: 14px;
        }

        .pa-document-field {
          margin: 0 0 15px;
        }

        .pa-document-field span {
          display: block;
          margin-bottom: 5px;
          color: #988888;
          font-size: 10px;
        }

        .pa-document-field div {
          color: #43343a;
          font-size: 12px;
          line-height: 1.7;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .pa-admin-label {
          display: block;
          margin-bottom: 8px;
          color: #8a7779;
          font-size: 11px;
        }

        .pa-detail-section textarea {
          width: 100%;
          padding: 12px;
          border: 1px solid #e7dcd6;
          border-radius: 6px;
          font: inherit;
          font-size: 12px;
          resize: vertical;
        }

        .pa-status-buttons {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
          margin-top: 13px;
        }

        .pa-status-buttons button {
          padding: 10px;
          border: 1px solid #e8ded9;
          border-radius: 5px;
          background: white;
          color: #4b1d2d;
          cursor: pointer;
          font-size: 11px;
          font-weight: 700;
        }

        .pa-status-buttons button:disabled {
          opacity: .5;
          cursor: wait;
        }

        .pa-print-button {
          width: 100%;
          margin-top: 15px;
          padding: 13px;
          border: 0;
          border-radius: 6px;
          background: #4b1d2d;
          color: #f3d18d;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
        }

        .pa-print-document {
          width: 100%;
          min-height: 330mm;
          padding: 15mm;
          background: white;
          box-shadow: 0 5px 30px #35152212;
          color: #171717;
          font-family: "Times New Roman", serif;
          font-size: 11pt;
          line-height: 1.45;
        }

        .pa-letterhead {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          text-align: center;
        }

        .pa-letterhead img {
          width: 75px;
          height: 75px;
          object-fit: contain;
        }

        .pa-letterhead h1 {
          margin: 0 0 5px;
          color: #451b2b;
          font-family: Arial, sans-serif;
          font-size: 19pt;
          letter-spacing: 2px;
        }

        .pa-letterhead p {
          margin: 2px 0;
          font-size: 8.5pt;
        }

        .pa-letter-rule {
          height: 3px;
          margin: 12px 0 22px;
          border-top: 2px solid #222;
          border-bottom: 1px solid #222;
        }

        .pa-letter-date {
          margin-bottom: 18px;
          text-align: right;
        }

        .pa-letter-meta {
          display: grid;
          gap: 3px;
          margin-bottom: 22px;
        }

        .pa-letter-meta div {
          display: grid;
          grid-template-columns: 75px 1fr;
        }

        .pa-letter-recipient {
          margin-bottom: 18px;
          line-height: 1.55;
        }

        .pa-letter-opening {
          margin: 0 0 8px;
        }

        .pa-letter-paragraph {
          margin: 10px 0;
          text-align: justify;
          text-indent: 28px;
        }

        .pa-letter-table {
          width: 100%;
          margin: 13px 0;
          border-collapse: collapse;
          table-layout: fixed;
          font-size: 10pt;
        }

        .pa-letter-table th,
        .pa-letter-table td {
          padding: 8px;
          border: 1px solid #333;
          text-align: left;
          vertical-align: top;
          overflow-wrap: anywhere;
          white-space: pre-wrap;
        }

        .pa-letter-table th {
          width: 30%;
          font-weight: 700;
        }

        .pa-letter-table p {
          margin: 0 0 8px;
        }

        .pa-letter-contact {
          display: grid;
          gap: 3px;
          margin: 8px 0 14px 28px;
        }

        .pa-letter-contact div {
          display: grid;
          grid-template-columns: 100px 1fr;
        }

        .pa-signatures {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 25px;
          margin-top: 35px;
          text-align: center;
          break-inside: avoid;
        }

        .pa-signatures p {
          min-height: 35px;
          margin: 0;
        }

        .pa-sign-space {
          height: 75px;
        }

        .pa-signatures strong,
        .pa-signatures span {
          display: block;
        }

        .pa-signatures strong {
          text-decoration: underline;
        }

        .pa-signatures span {
          margin-top: 3px;
          font-size: 10pt;
        }

        @media (max-width: 1100px) {
          .pa-detail-layout {
            grid-template-columns: 1fr;
          }

          .pa-detail-panel {
            max-height: none;
          }
        }

        @media (max-width: 800px) {
          .pa-sidebar {
            position: static;
            width: 100%;
          }

          .pa-menu {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .pa-main {
            margin-left: 0;
            padding: 20px 14px;
          }

          .pa-stat-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .pa-topbar {
            align-items: flex-start;
            flex-direction: column;
          }

          .pa-toolbar {
            flex-direction: column;
          }
        }

        @page {
          size: 210mm 330mm;
          margin: 15mm;
        }

        @media print {
          html,
          body {
            width: 210mm;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          body * {
            visibility: hidden !important;
          }

          .pa-print-document,
          .pa-print-document * {
            visibility: visible !important;
          }

          .pa-print-document {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 180mm !important;
            min-height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            font-size: 10.5pt !important;
          }

          .pa-letterhead img {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .pa-letter-table tr,
          .pa-signatures {
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}
