
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const initialForm = {
  institution_name: "",
  institution_address: "",
  subject: "",
  cooperation_type: "",
  scope_first_party: "",
  scope_second_party: "",
  implementation_period: "",
  implementation_location: "",
  purpose_benefit: "",
  contact_name: "",
  contact_position: "",
  contact_phone: "",
  contact_email: "",
  signatory_name: "",
  signatory_position: "",
};

function formatDate(value) {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

export default function PartnershipApplication() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [logoUrl, setLogoUrl] = useState("");
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLogo() {
      const { data } = await supabase
        .from("site_content")
        .select("content")
        .limit(1)
        .maybeSingle();

      if (data?.content?.logo_url) {
        setLogoUrl(data.content.logo_url);
      }
    }

    loadLogo();
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(event) {
      if (event.key === "Escape" && !loading) {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open, loading]);

  function updateField(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/partnership/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Pengajuan belum berhasil dikirim."
        );
      }

      setApplication({
        ...form,
        ...result.application,
      });
    } catch (err) {
      setError(err.message || "Terjadi kesalahan. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  function handleNewApplication() {
    setApplication(null);
    setForm(initialForm);
    setError("");
  }

  function closeModal() {
    if (loading) return;
    setOpen(false);
  }

  return (
    <section className="partnership-application">
      <div className="pa-invitation">
        <span className="pa-eyebrow">04 / PARTNERSHIP DOCUMENT</span>
        <h2>Jalin Kerja Sama Bersama Kami</h2>
        <p>
          Punya gagasan dan rencana kolaborasi? Mari bangun peluang
          bersama Aksara Bawana melalui pengajuan kerja sama resmi.
        </p>

        <button
          type="button"
          className="pa-open-button"
          onClick={() => setOpen(true)}
        >
          Ajukan Kerja Sama <span>↗</span>
        </button>
      </div>

      {open && (
        <div
          className="pa-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            className="pa-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pa-modal-title"
          >
            <div className="pa-modal-header">
              <div>
                <span className="pa-eyebrow">AKSARA BAWANA / PARTNERSHIP</span>
                <h2 id="pa-modal-title">
                  {application ? "Dokumen Pengajuan" : "Formulir Kerja Sama"}
                </h2>
              </div>

              <button
                type="button"
                className="pa-close-button"
                onClick={closeModal}
                disabled={loading}
                aria-label="Tutup popup"
              >
                ×
              </button>
            </div>

            {!application ? (
              <form className="pa-form" onSubmit={handleSubmit}>
                <div className="pa-intro">
                  Lengkapi informasi berikut untuk mengajukan kerja sama
                  dengan Aksara Bawana. Kolom bertanda * wajib diisi.
                </div>

                <div className="pa-section-title">
                  <span>01</span>
                  <div>
                    <h3>Identitas Instansi</h3>
                    <p>Informasi instansi atau perusahaan pengaju.</p>
                  </div>
                </div>

                <div className="pa-grid">
                  <label className="pa-field pa-full">
                    Nama Instansi / Perusahaan *
                    <input
                      name="institution_name"
                      value={form.institution_name}
                      onChange={updateField}
                      required
                      maxLength={200}
                      placeholder="Nama instansi atau perusahaan"
                    />
                  </label>

                  <label className="pa-field pa-full">
                    Alamat Instansi
                    <textarea
                      name="institution_address"
                      value={form.institution_address}
                      onChange={updateField}
                      rows={2}
                      maxLength={1000}
                      placeholder="Alamat lengkap instansi"
                    />
                  </label>

                  <label className="pa-field pa-full">
                    Perihal Pengajuan *
                    <input
                      name="subject"
                      value={form.subject}
                      onChange={updateField}
                      required
                      maxLength={250}
                      placeholder="Contoh: Permohonan Kerja Sama Publikasi"
                    />
                  </label>
                </div>

                <div className="pa-section-title">
                  <span>02</span>
                  <div>
                    <h3>Rencana Kerja Sama</h3>
                    <p>Jelaskan bentuk dan rencana kolaborasi.</p>
                  </div>
                </div>

                <div className="pa-grid">
                  <label className="pa-field pa-full">
                    Bentuk Kerja Sama *
                    <textarea
                      name="cooperation_type"
                      value={form.cooperation_type}
                      onChange={updateField}
                      required
                      rows={3}
                      maxLength={2000}
                      placeholder="Jelaskan bentuk kerja sama yang diinginkan."
                    />
                  </label>

                  <label className="pa-field">
                    Ruang Lingkup — Pihak Pertama *
                    <textarea
                      name="scope_first_party"
                      value={form.scope_first_party}
                      onChange={updateField}
                      required
                      rows={4}
                      maxLength={2000}
                      placeholder="Kontribusi atau fasilitas pihak pertama."
                    />
                  </label>

                  <label className="pa-field">
                    Ruang Lingkup — Pihak Kedua *
                    <textarea
                      name="scope_second_party"
                      value={form.scope_second_party}
                      onChange={updateField}
                      required
                      rows={4}
                      maxLength={2000}
                      placeholder="Kontribusi atau fasilitas pihak kedua."
                    />
                  </label>

                  <label className="pa-field">
                    Waktu Pelaksanaan *
                    <input
                      name="implementation_period"
                      value={form.implementation_period}
                      onChange={updateField}
                      required
                      maxLength={200}
                      placeholder="Tanggal atau periode pelaksanaan"
                    />
                  </label>

                  <label className="pa-field">
                    Lokasi Pelaksanaan *
                    <input
                      name="implementation_location"
                      value={form.implementation_location}
                      onChange={updateField}
                      required
                      maxLength={250}
                      placeholder="Lokasi kegiatan"
                    />
                  </label>

                  <label className="pa-field pa-full">
                    Tujuan dan Manfaat Kerja Sama *
                    <textarea
                      name="purpose_benefit"
                      value={form.purpose_benefit}
                      onChange={updateField}
                      required
                      rows={4}
                      maxLength={3000}
                      placeholder="Jelaskan tujuan serta manfaat bagi kedua belah pihak."
                    />
                  </label>
                </div>

                <div className="pa-section-title">
                  <span>03</span>
                  <div>
                    <h3>Narahubung</h3>
                    <p>Kontak yang dapat dihubungi untuk koordinasi.</p>
                  </div>
                </div>

                <div className="pa-grid">
                  <label className="pa-field">
                    Nama Narahubung *
                    <input
                      name="contact_name"
                      value={form.contact_name}
                      onChange={updateField}
                      required
                      maxLength={150}
                      placeholder="Nama lengkap"
                    />
                  </label>

                  <label className="pa-field">
                    Jabatan *
                    <input
                      name="contact_position"
                      value={form.contact_position}
                      onChange={updateField}
                      required
                      maxLength={150}
                      placeholder="Jabatan"
                    />
                  </label>

                  <label className="pa-field">
                    Nomor Telepon *
                    <input
                      name="contact_phone"
                      value={form.contact_phone}
                      onChange={updateField}
                      required
                      maxLength={30}
                      placeholder="08xxxxxxxxxx"
                    />
                  </label>

                  <label className="pa-field">
                    Email *
                    <input
                      type="email"
                      name="contact_email"
                      value={form.contact_email}
                      onChange={updateField}
                      required
                      maxLength={200}
                      placeholder="nama@email.com"
                    />
                  </label>
                </div>

                <div className="pa-section-title">
                  <span>04</span>
                  <div>
                    <h3>Penanggung Jawab Pengajuan</h3>
                    <p>Nama pimpinan yang dicantumkan pada dokumen.</p>
                  </div>
                </div>

                <div className="pa-grid">
                  <label className="pa-field">
                    Nama Pimpinan *
                    <input
                      name="signatory_name"
                      value={form.signatory_name}
                      onChange={updateField}
                      required
                      maxLength={150}
                      placeholder="Nama pimpinan instansi"
                    />
                  </label>

                  <label className="pa-field">
                    Jabatan Pimpinan *
                    <input
                      name="signatory_position"
                      value={form.signatory_position}
                      onChange={updateField}
                      required
                      maxLength={150}
                      placeholder="Jabatan pimpinan"
                    />
                  </label>
                </div>

                {error && <div className="pa-error">{error}</div>}

                <div className="pa-submit-area">
                  <p>
                    Pastikan seluruh informasi telah benar sebelum
                    mengirim pengajuan.
                  </p>
                  <button type="submit" disabled={loading}>
                    {loading ? "Mengirim Pengajuan..." : "Kirim Pengajuan"}
                    {!loading && <span>↗</span>}
                  </button>
                </div>
              </form>
            ) : (
              <div className="pa-result">
                <div className="pa-success-message">
                  <div className="pa-success-icon">✓</div>
                  <h3>Pengajuan Berhasil Dikirim</h3>
                  <p>
                    Pengajuan Anda telah tercatat. Nomor surat resmi:
                  </p>
                  <strong>{application.letter_number}</strong>

                  <div className="pa-success-actions">
                    <button type="button" onClick={handlePrint}>
                      Cetak / Simpan PDF
                    </button>
                    <button
                      type="button"
                      className="pa-secondary-button"
                      onClick={handleNewApplication}
                    >
                      Pengajuan Baru
                    </button>
                  </div>
                </div>

                <div id="partnership-print" className="pa-document">
                  <header className="pa-letterhead">
                    {logoUrl && (
                      <img
                        className="pa-document-logo"
                        src={logoUrl}
                        alt="Logo Aksara Bawana"
                      />
                    )}

                    <div className="pa-letterhead-text">
                      <h1>AKSARA BAWANA</h1>
                      <p>
                        Gg. PJKA, No. 148, Rt.005/Rw.004, Pakis Kembar,
                        Pakis, Malang – 65154
                      </p>
                      <p>
                        Telp: 0851-6284-0311 | Email: aksarabawana@gmail.com
                        | Web: aksarabawana.web.id
                      </p>
                    </div>
                  </header>

                  <div className="pa-letterhead-rule" />

                  <div className="pa-document-date">
                    Malang, {formatDate(application.created_at)}
                  </div>

                  <div className="pa-document-meta">
                    <div>
                      <span>Nomor</span>
                      <span>: {application.letter_number}</span>
                    </div>
                    <div>
                      <span>Perihal</span>
                      <span>: {application.subject}</span>
                    </div>
                  </div>

                  <div className="pa-document-address">
                    Yth. Pimpinan Aksara Bawana
                    <br />
                    di Tempat
                  </div>

                  <p className="pa-document-paragraph">Dengan hormat,</p>

                  <p className="pa-document-paragraph">
                    Yang bertanda tangan di bawah ini, mewakili{" "}
                    <strong>{application.institution_name}</strong>
                    {application.institution_address
                      ? ` yang beralamat di ${application.institution_address}`
                      : ""}
                    , bermaksud mengajukan permohonan kerja sama dengan
                    Aksara Bawana. Adapun rincian rencana kerja sama yang
                    kami ajukan adalah sebagai berikut:
                  </p>

                  <table className="pa-document-table">
                    <tbody>
                      <tr>
                        <th>1.</th>
                        <th>Bentuk Kerja Sama</th>
                        <td>{application.cooperation_type}</td>
                      </tr>
                      <tr>
                        <th>2.</th>
                        <th>Ruang Lingkup</th>
                        <td>
                          <p>
                            <strong>Pihak Pertama:</strong>
                            <br />
                            {application.scope_first_party}
                          </p>
                          <p>
                            <strong>Pihak Kedua:</strong>
                            <br />
                            {application.scope_second_party}
                          </p>
                        </td>
                      </tr>
                      <tr>
                        <th>3.</th>
                        <th>Waktu Pelaksanaan</th>
                        <td>{application.implementation_period}</td>
                      </tr>
                      <tr>
                        <th>4.</th>
                        <th>Lokasi Pelaksanaan</th>
                        <td>{application.implementation_location}</td>
                      </tr>
                      <tr>
                        <th>5.</th>
                        <th>Tujuan / Manfaat</th>
                        <td>{application.purpose_benefit}</td>
                      </tr>
                    </tbody>
                  </table>

                  <p className="pa-document-paragraph">
                    Untuk koordinasi lebih lanjut, berikut narahubung
                    yang dapat dihubungi:
                  </p>

                  <table className="pa-contact-table">
                    <tbody>
                      <tr>
                        <td>Nama</td>
                        <td>: {application.contact_name}</td>
                      </tr>
                      <tr>
                        <td>Jabatan</td>
                        <td>: {application.contact_position}</td>
                      </tr>
                      <tr>
                        <td>No. Telepon</td>
                        <td>: {application.contact_phone}</td>
                      </tr>
                      <tr>
                        <td>Email</td>
                        <td>: {application.contact_email}</td>
                      </tr>
                    </tbody>
                  </table>

                  <p className="pa-document-paragraph">
                    Demikian permohonan kerja sama ini kami sampaikan.
                    Besar harapan kami agar rencana kerja sama ini dapat
                    ditindaklanjuti dan memberikan manfaat bagi kedua
                    belah pihak. Atas perhatian dan kerja samanya, kami
                    ucapkan terima kasih.
                  </p>

                  <div className="pa-signatures">
                    <div>
                      <p>Pimpinan Instansi / Perusahaan Pengaju,</p>
                      <div className="pa-sign-space" />
                      <strong>{application.signatory_name}</strong>
                      <span>{application.signatory_position}</span>
                    </div>

                    <div>
                      <p>Pimpinan / Direktur Aksara Bawana,</p>
                      <div className="pa-sign-space" />
                      <strong>M. Dimas Alhamdani., S.Pd., MOS</strong>
                      <span>Pimpinan / Direktur</span>
                    </div>
                  </div>

                  <footer className="pa-document-footer">
                    AKSARA BAWANA — Setiap Gagasan Punya Ruang
                  </footer>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        .partnership-application {
          padding: 65px 22px;
          background: #faf7f0;
          color: #33201f;
        }

        .pa-invitation {
          max-width: 760px;
          margin: auto;
          padding: 45px 25px;
          text-align: center;
        }

        .pa-eyebrow {
          color: #9b6c2d;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .pa-invitation h2 {
          margin: 15px 0;
          color: #651f2a;
          font-size: clamp(30px, 5vw, 46px);
          line-height: 1.15;
        }

        .pa-invitation p {
          max-width: 610px;
          margin: 0 auto 25px;
          color: #786c65;
          font-size: 15px;
          line-height: 1.8;
        }

        .pa-open-button {
          display: inline-flex;
          align-items: center;
          gap: 25px;
          padding: 16px 25px;
          border: 0;
          border-radius: 7px;
          background: #702631;
          color: white;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: 0.25s;
        }

        .pa-open-button:hover {
          background: #4d1821;
          transform: translateY(-3px);
          box-shadow: 0 10px 25px rgba(80, 25, 33, 0.2);
        }

        .pa-overlay {
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(24, 13, 14, 0.76);
          backdrop-filter: blur(7px);
          animation: paFade 0.2s ease;
        }

        .pa-modal {
          display: flex;
          flex-direction: column;
          width: min(100%, 900px);
          max-height: min(90vh, 900px);
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.4);
          border-radius: 17px;
          background: #faf7f0;
          box-shadow: 0 25px 90px rgba(0, 0, 0, 0.3);
          animation: paRise 0.3s ease;
        }

        .pa-modal-header {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
          padding: 23px 30px;
          border-bottom: 1px solid #e9dfd0;
          background: white;
        }

        .pa-modal-header h2 {
          margin: 7px 0 0;
          color: #651f2a;
          font-size: 24px;
        }

        .pa-close-button {
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          border: 1px solid #e8ded4;
          border-radius: 50%;
          background: white;
          color: #702631;
          font-size: 27px;
          cursor: pointer;
          transition: 0.2s;
        }

        .pa-close-button:hover {
          background: #702631;
          color: white;
        }

        .pa-close-button:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .pa-form,
        .pa-result {
          overflow-y: auto;
          padding: 25px 30px 35px;
        }

        .pa-intro {
          padding: 15px 17px;
          border-left: 3px solid #a77b3d;
          background: #f3ede3;
          color: #75675d;
          font-size: 13px;
          line-height: 1.7;
        }

        .pa-section-title {
          display: flex;
          align-items: flex-start;
          gap: 15px;
          margin: 30px 0 20px;
          padding-bottom: 13px;
          border-bottom: 1px solid #e9dfd0;
        }

        .pa-section-title > span {
          display: grid;
          place-items: center;
          flex: 0 0 34px;
          height: 34px;
          border-radius: 50%;
          background: #702631;
          color: white;
          font-size: 12px;
          font-weight: 800;
        }

        .pa-section-title h3 {
          margin: 0 0 5px;
          color: #63232c;
          font-size: 18px;
        }

        .pa-section-title p {
          margin: 0;
          color: #786c65;
          font-size: 12px;
        }

        .pa-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }

        .pa-full {
          grid-column: 1 / -1;
        }

        .pa-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          color: #493c37;
          font-size: 13px;
          font-weight: 700;
        }

        .pa-field input,
        .pa-field textarea {
          box-sizing: border-box;
          width: 100%;
          padding: 12px 13px;
          border: 1px solid #e4d9cc;
          border-radius: 8px;
          outline: none;
          background: white;
          color: #302522;
          font-family: inherit;
          font-size: 13px;
          font-weight: 400;
          transition: 0.2s;
        }

        .pa-field textarea {
          min-height: 85px;
          resize: vertical;
          line-height: 1.6;
        }

        .pa-field input:focus,
        .pa-field textarea:focus {
          border-color: #9a6737;
          box-shadow: 0 0 0 3px rgba(154, 103, 55, 0.1);
        }

        .pa-submit-area {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-top: 30px;
          padding-top: 22px;
          border-top: 1px solid #e9dfd0;
        }

        .pa-submit-area p {
          max-width: 390px;
          color: #82766e;
          font-size: 12px;
          line-height: 1.6;
        }

        .pa-submit-area button,
        .pa-success-actions button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 14px 20px;
          border: 0;
          border-radius: 7px;
          background: #702631;
          color: white;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          transition: 0.2s;
        }

        .pa-submit-area button:hover,
        .pa-success-actions button:hover {
          background: #4d1821;
        }

        .pa-submit-area button:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .pa-error {
          margin-top: 18px;
          padding: 13px 15px;
          border-radius: 8px;
          background: #fff0ed;
          color: #a32d26;
          font-size: 13px;
        }

        .pa-success-message {
          margin-bottom: 25px;
          padding: 25px;
          border: 1px solid #e6d9c7;
          border-radius: 12px;
          background: white;
          text-align: center;
        }

        .pa-success-icon {
          display: grid;
          place-items: center;
          width: 45px;
          height: 45px;
          margin: 0 auto 12px;
          border-radius: 50%;
          background: #e7f4e8;
          color: #26733c;
          font-size: 24px;
          font-weight: 800;
        }

        .pa-success-message h3 {
          color: #63232c;
        }

        .pa-success-message p {
          color: #786c65;
          font-size: 13px;
        }

        .pa-success-message > strong {
          display: block;
          margin: 15px 0;
          color: #8b642e;
          font-size: 19px;
        }

        .pa-success-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 18px;
        }

        .pa-success-actions .pa-secondary-button {
          border: 1px solid #702631;
          background: white;
          color: #702631;
        }

        .pa-document {
          box-sizing: border-box;
          width: 210mm;
          min-height: 330mm;
          margin: 0 auto;
          padding: 15mm;
          background: white;
          color: #171717;
          font-family: "Times New Roman", serif;
          font-size: 11pt;
          line-height: 1.45;
          box-shadow: 0 5px 25px rgba(0, 0, 0, 0.1);
        }

        .pa-letterhead {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          text-align: center;
        }

        .pa-document-logo {
          width: 75px;
          height: 75px;
          object-fit: contain;
        }

        .pa-letterhead-text h1 {
          margin: 0 0 5px;
          color: #651f2a;
          font-size: 21pt;
          letter-spacing: 2px;
        }

        .pa-letterhead-text p {
          margin: 2px 0;
          font-size: 9pt;
        }

        .pa-letterhead-rule {
          height: 3px;
          margin: 12px 0 24px;
          border-top: 1px solid #171717;
          border-bottom: 1px solid #171717;
        }

        .pa-document-date {
          margin-bottom: 18px;
          text-align: right;
        }

        .pa-document-meta {
          margin-bottom: 20px;
        }

        .pa-document-meta div {
          display: grid;
          grid-template-columns: 75px 1fr;
          margin: 4px 0;
        }

        .pa-document-address {
          margin: 20px 0;
        }

        .pa-document-paragraph {
          margin: 12px 0;
          text-align: justify;
          text-indent: 35px;
        }

        .pa-document-table,
        .pa-contact-table {
          width: 100%;
          margin: 15px 0;
          border-collapse: collapse;
          font-size: 10.5pt;
        }

        .pa-document-table th,
        .pa-document-table td {
          padding: 8px;
          border: 1px solid #555;
          text-align: left;
          vertical-align: top;
        }

        .pa-document-table th:first-child {
          width: 28px;
          text-align: center;
        }

        .pa-document-table th:nth-child(2) {
          width: 145px;
        }

        .pa-document-table td p {
          margin: 0 0 9px;
        }

        .pa-document-table td p:last-child {
          margin-bottom: 0;
        }

        .pa-contact-table td {
          padding: 2px 5px;
          vertical-align: top;
        }

        .pa-contact-table td:first-child {
          width: 110px;
        }

        .pa-signatures {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
          margin-top: 35px;
          text-align: center;
        }

        .pa-signatures p {
          min-height: 40px;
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

        .pa-document-footer {
          margin-top: 30px;
          padding-top: 8px;
          border-top: 1px solid #aaa;
          color: #6e2933;
          font-size: 9pt;
          text-align: center;
          letter-spacing: 1px;
        }

        @keyframes paFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes paRise {
          from {
            opacity: 0;
            transform: translateY(18px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (max-width: 650px) {
          .partnership-application {
            padding: 35px 15px;
          }

          .pa-overlay {
            padding: 8px;
          }

          .pa-modal {
            max-height: 94vh;
            border-radius: 12px;
          }

          .pa-modal-header {
            padding: 18px;
          }

          .pa-modal-header h2 {
            font-size: 19px;
          }

          .pa-form,
          .pa-result {
            padding: 18px;
          }

          .pa-grid {
            grid-template-columns: 1fr;
          }

          .pa-full {
            grid-column: auto;
          }

          .pa-submit-area {
            align-items: stretch;
            flex-direction: column;
          }

          .pa-submit-area button {
            width: 100%;
          }

          .pa-document {
            width: 100%;
            min-height: auto;
            padding: 20px;
            overflow-wrap: anywhere;
          }

          .pa-letterhead {
            flex-direction: column;
          }

          .pa-letterhead-text h1 {
            font-size: 17pt;
          }

          .pa-signatures {
            gap: 12px;
          }
        }

        @media print {
          @page {
            size: 210mm 330mm;
            margin: 0;
          }

          :global(body *) {
            visibility: hidden !important;
          }

          :global(body) {
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          #partnership-print,
          #partnership-print * {
            visibility: visible !important;
          }

          #partnership-print {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            min-height: 330mm !important;
            margin: 0 !important;
            padding: 15mm !important;
            box-shadow: none !important;
            background: white !important;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
    </section>
  );
}
