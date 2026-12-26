
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function readApiResponse(response) {
  const rawResponse = await response.text();

  if (!rawResponse) {
    throw new Error(`Server mengirim respons kosong. HTTP ${response.status}.`);
  }

  let result;

  try {
    result = JSON.parse(rawResponse);
  } catch {
    throw new Error(
      `Respons server bukan JSON. HTTP ${response.status}. Isi: ${rawResponse.slice(0, 300)}`
    );
  }

  if (!response.ok) {
    throw new Error(result.error || `Permintaan gagal. HTTP ${response.status}.`);
  }

  return result;
}

export default function RecruitmentAdmin() {
  const router = useRouter();

  const [applications, setApplications] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const [positions, setPositions] = useState([]);
  const [newPosition, setNewPosition] = useState("");
  const [positionLoading, setPositionLoading] = useState(false);

  const getToken = useCallback(async () => {
    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session?.access_token) {
      router.replace("/admin");
      return null;
    }

    return data.session.access_token;
  }, [router]);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = await getToken();
      if (!token) return;

      const response = await fetch("/api/recruitment/manage", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await readApiResponse(response);
      setApplications(result.applications || []);
    } catch (err) {
      console.error("Recruitment load error:", err);
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  const loadPositions = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token) return;

      const response = await fetch("/api/recruitment/positions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await readApiResponse(response);
      setPositions(result.positions || []);
    } catch (err) {
      console.error("Recruitment positions error:", err);
      setError(err.message || "Gagal memuat daftar divisi.");
    }
  }, [getToken]);

  useEffect(() => {
    loadApplications();
    loadPositions();
  }, [loadApplications, loadPositions]);

  async function savePosition(e) {
    e.preventDefault();

    const name = newPosition.trim();
    if (!name || positionLoading) return;

    setPositionLoading(true);
    setError("");

    try {
      const token = await getToken();
      if (!token) return;

      const response = await fetch("/api/recruitment/positions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "create",
          name,
        }),
      });

      const result = await readApiResponse(response);

      setNewPosition("");
      setPositions(result.positions || []);
    } catch (err) {
      console.error("Save position error:", err);
      setError(err.message || "Gagal menambahkan divisi.");
    } finally {
      setPositionLoading(false);
    }
  }

  async function deletePosition(position) {
    if (
      !window.confirm(
        `Hapus divisi "${position.name}" dari pilihan pendaftaran?`
      )
    ) {
      return;
    }

    setPositionLoading(true);
    setError("");

    try {
      const token = await getToken();
      if (!token) return;

      const response = await fetch("/api/recruitment/positions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "delete",
          id: position.id,
        }),
      });

      const result = await readApiResponse(response);
      setPositions(result.positions || []);
    } catch (err) {
      console.error("Delete position error:", err);
      setError(err.message || "Gagal menghapus divisi.");
    } finally {
      setPositionLoading(false);
    }
  }

  async function performAction(action, application) {
    if (processing) return;

    if (
      action === "mark_read" &&
      !window.confirm(
        "Tandai lamaran ini sudah dibaca? Berkas PDF akan dihapus permanen dari penyimpanan."
      )
    ) {
      return;
    }

    if (
      action === "retain" &&
      !window.confirm(
        `Pertahankan data pelamar ${application.full_name}? Data dan berkasnya tidak akan dihapus.`
      )
    ) {
      return;
    }

    if (
      action === "delete" &&
      !window.confirm(
        `PERINGATAN: Hapus permanen data pelamar ${application.full_name}? Data pendaftaran dan berkas PDF akan dihapus dan tidak dapat dikembalikan.`
      )
    ) {
      return;
    }

    setProcessing(true);
    setError("");

    try {
      const token = await getToken();
      if (!token) return;

      const response = await fetch("/api/recruitment/manage", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action,
          id: application.id,
        }),
      });

      const result = await readApiResponse(response);

      if (action === "download") {
        if (!result.url) {
          throw new Error("Tautan unduhan tidak ditemukan.");
        }

        window.open(result.url, "_blank", "noopener,noreferrer");
      } else {
        setSelected(null);
        await loadApplications();
      }
    } catch (err) {
      console.error("Recruitment action error:", err);
      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setProcessing(false);
    }
  }

  const filteredApplications = applications.filter((item) => {
    if (filter === "pending") return item.status === "pending";
    if (filter === "read") return item.status === "read";
    if (filter === "retained") return Boolean(item.retained_at);
    return true;
  });

  function formatDate(value) {
    if (!value) return "-";

    return new Date(value).toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="recruitment-admin">
      <aside className="ra-sidebar">
        <Link href="/" className="ra-brand">
          <span className="ra-brand-mark">A.</span>
          <span>
            <strong>AKSARA BAWANA</strong>
            <small>CONTENT MANAGEMENT</small>
          </span>
        </Link>

        <div className="ra-divider" />
        <p className="ra-label">WORKSPACE</p>

        <nav className="ra-nav">
          <Link href="/admin/dashboard">⌂ <span>Dashboard</span></Link>
          <Link href="/admin/news">▤ <span>Kelola Berita</span></Link>
          <Link href="/admin/content">◫ <span>Konten Website</span></Link>
          <Link href="/admin/messages">✉ <span>Pesan Masuk</span></Link>
          <Link href="/admin/recruitment" className="active">
            ♙ <span>Recruitment</span>
          </Link>
          <Link href="/admin/customer-service">
            ◉ <span>Customer Service</span>
          </Link>
        </nav>

        <div className="ra-sidebar-bottom">
          <Link href="/">↗ <span>Lihat Website</span></Link>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              router.replace("/admin");
            }}
          >
            ⇥ <span>Keluar dari Admin</span>
          </button>
          <small>● Sistem Admin Aktif</small>
        </div>
      </aside>

      <main className="ra-main">
        <header className="ra-topbar">
          <div>
            <span className="ra-breadcrumb">
              AKSARA BAWANA / MANAGEMENT / RECRUITMENT
            </span>
            <h1>Recruitment</h1>
          </div>
          <button
            className="ra-refresh"
            onClick={() => {
              loadApplications();
              loadPositions();
            }}
          >
            ↻ Perbarui Data
          </button>
        </header>

        <div className="ra-content">
          <section className="ra-heading">
            <div>
              <span className="ra-eyebrow">HUMAN RESOURCES</span>
              <h2>Daftar Calon Anggota</h2>
              <p>
                Kelola pendaftaran dan periksa berkas calon anggota
                Aksara Bawana.
              </p>
            </div>
          </section>

          <section className="ra-stats">
            <article>
              <span>Total Pendaftar</span>
              <strong>{applications.length}</strong>
            </article>
            <article>
              <span>Belum Dibaca</span>
              <strong>
                {applications.filter((item) => item.status === "pending").length}
              </strong>
            </article>
            <article>
              <span>Sudah Dibaca</span>
              <strong>
                {applications.filter((item) => item.status === "read").length}
              </strong>
            </article>
            <article>
              <span>Dipertahankan</span>
              <strong>
                {applications.filter((item) => Boolean(item.retained_at)).length}
              </strong>
            </article>
          </section>

          {error && <div className="ra-error">{error}</div>}

          <section className="ra-panel ra-position-panel">
            <div className="ra-panel-heading">
              <div>
                <span className="ra-eyebrow">DIVISION MANAGEMENT</span>
                <h2>Kelola Divisi / Posisi</h2>
                <p>
                  Tambahkan divisi yang tersedia untuk dipilih calon anggota
                  saat mendaftar.
                </p>
              </div>
            </div>

            <form className="ra-position-form" onSubmit={savePosition}>
              <input
                type="text"
                value={newPosition}
                onChange={(e) => setNewPosition(e.target.value)}
                placeholder="Contoh: Divisi Media dan Publikasi"
                maxLength={100}
                required
              />
              <button type="submit" disabled={positionLoading || !newPosition.trim()}>
                {positionLoading ? "Memproses..." : "+ Tambah Divisi"}
              </button>
            </form>

            <div className="ra-position-list">
              {positions.length === 0 ? (
                <div className="ra-position-empty">
                  Belum ada divisi. Tambahkan divisi pertama.
                </div>
              ) : (
                positions.map((position) => (
                  <div className="ra-position-item" key={position.id}>
                    <div>
                      <strong>{position.name}</strong>
                      <small>Aktif · Tersedia pada formulir pendaftaran</small>
                    </div>
                    <button
                      type="button"
                      onClick={() => deletePosition(position)}
                      disabled={positionLoading}
                    >
                      Hapus
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="ra-panel">
            <div className="ra-panel-heading">
              <div>
                <span className="ra-eyebrow">APPLICATION MANAGEMENT</span>
                <h2>Data Pendaftaran</h2>
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">Semua Pendaftar</option>
                <option value="pending">Belum Dibaca</option>
                <option value="read">Sudah Dibaca</option>
                <option value="retained">Dipertahankan</option>
              </select>
            </div>

            {loading ? (
              <div className="ra-empty">Memuat data pendaftar...</div>
            ) : filteredApplications.length === 0 ? (
              <div className="ra-empty">
                <span>♙</span>
                <strong>Belum ada pendaftar</strong>
                <p>Data pendaftaran akan muncul di sini.</p>
              </div>
            ) : (
              <div className="ra-table-wrap">
                <table className="ra-table">
                  <thead>
                    <tr>
                      <th>Nama Pelamar</th>
                      <th>Nomor HP</th>
                      <th>Divisi</th>
                      <th>Pendidikan</th>
                      <th>Domisili</th>
                      <th>Tanggal Masuk</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplications.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.full_name}</strong>
                          <small>{item.nik}</small>
                        </td>
                        <td>{item.phone || "-"}</td>
                        <td>{item.division || "-"}</td>
                        <td>
                          {item.education}
                          <small>{item.major || "Jurusan tidak dicantumkan"}</small>
                        </td>
                        <td>{item.domicile}</td>
                        <td>{formatDate(item.created_at)}</td>
                        <td>
                          <div className="ra-status-stack">
                            <span
                              className={`ra-status ${
                                item.status === "read" ? "read" : "pending"
                              }`}
                            >
                              {item.status === "read"
                                ? "Sudah Dibaca"
                                : "Belum Dibaca"}
                            </span>
                            {item.retained_at && (
                              <span className="ra-status retained">
                                Dipertahankan
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="ra-actions">
                            <button
                              className="ra-detail-button"
                              onClick={() => setSelected(item)}
                              disabled={processing}
                            >
                              Detail
                            </button>

                            <button
                              className="ra-retain-button"
                              onClick={() => performAction("retain", item)}
                              disabled={processing || Boolean(item.retained_at)}
                              title={
                                item.retained_at
                                  ? "Data sudah dipertahankan"
                                  : "Pertahankan data pelamar"
                              }
                            >
                              {item.retained_at ? "Dipertahankan" : "Pertahankan"}
                            </button>

                            <button
                              className="ra-delete-button"
                              onClick={() => performAction("delete", item)}
                              disabled={processing}
                            >
                              Hapus Data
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

          <footer className="ra-footer">
            © {new Date().getFullYear()} Aksara Bawana · Recruitment Management
          </footer>
        </div>
      </main>

      {selected && (
        <div
          className="ra-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !processing) {
              setSelected(null);
            }
          }}
        >
          <div className="ra-modal">
            <button
              className="ra-close"
              onClick={() => setSelected(null)}
              disabled={processing}
            >
              ×
            </button>

            <span className="ra-eyebrow">APPLICANT INFORMATION</span>
            <h2>Detail Pendaftar</h2>
            <p className="ra-modal-description">
              Informasi pendaftaran calon anggota Aksara Bawana.
            </p>

            <div className="ra-detail-list">
              <div><span>Nama Lengkap</span><strong>{selected.full_name}</strong></div>
              <div><span>NIK</span><strong>{selected.nik}</strong></div>
              <div><span>Nomor HP</span><strong>{selected.phone || "-"}</strong></div>
              <div><span>Divisi Dilamar</span><strong>{selected.division || "-"}</strong></div>
              <div><span>Pendidikan Terakhir</span><strong>{selected.education}</strong></div>
              <div><span>Jurusan</span><strong>{selected.major || "-"}</strong></div>
              <div><span>Domisili</span><strong>{selected.domicile}</strong></div>
              <div><span>Tanggal Mendaftar</span><strong>{formatDate(selected.created_at)}</strong></div>
              <div>
                <span>Status</span>
                <strong>
                  {selected.status === "read" ? "Sudah Dibaca" : "Belum Dibaca"}
                </strong>
              </div>
              <div>
                <span>Data Pelamar</span>
                <strong>
                  {selected.retained_at ? "Dipertahankan" : "Belum Dipertahankan"}
                </strong>
              </div>
              {selected.retained_at && (
                <div>
                  <span>Tanggal Dipertahankan</span>
                  <strong>{formatDate(selected.retained_at)}</strong>
                </div>
              )}
            </div>

            <div className="ra-file-box">
              <span>▤</span>
              <div>
                <strong>Berkas Lamaran PDF</strong>
                <small>
                  {selected.file_deleted_at || selected.status === "read"
                    ? "Berkas telah dihapus dari penyimpanan."
                    : "Berkas tersimpan secara privat."}
                </small>
              </div>
            </div>

            <div className="ra-modal-actions">
              {selected.status !== "read" && (
                <>
                  <button
                    className="ra-download"
                    disabled={processing || selected.file_deleted_at}
                    onClick={() => performAction("download", selected)}
                  >
                    ↓ Unduh PDF
                  </button>

                  <button
                    className="ra-mark-read"
                    disabled={processing}
                    onClick={() => performAction("mark_read", selected)}
                  >
                    {processing ? "Memproses..." : "✓ Tandai Sudah Dibaca"}
                  </button>
                </>
              )}

              {!selected.retained_at && (
                <button
                  className="ra-retain-button"
                  disabled={processing}
                  onClick={() => performAction("retain", selected)}
                >
                  Pertahankan Data
                </button>
              )}

              <button
                className="ra-delete-button"
                disabled={processing}
                onClick={() => performAction("delete", selected)}
              >
                Hapus Data Permanen
              </button>

              <button
                className="ra-close-modal"
                onClick={() => setSelected(null)}
                disabled={processing}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .recruitment-admin {
          min-height: 100vh;
          background: #f7f5f4;
          color: #30272a;
          font-family: Arial, sans-serif;
        }
        .ra-sidebar {
          position: fixed;
          inset: 0 auto 0 0;
          width: 255px;
          background: #2b1119;
          color: white;
          padding: 28px 18px;
          display: flex;
          flex-direction: column;
          z-index: 10;
        }
        .ra-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          color: white;
          text-decoration: none;
        }
        .ra-brand-mark {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          background: #e5b9a8;
          color: #2b1119;
          font-size: 22px;
          font-weight: 800;
          border-radius: 8px;
        }
        .ra-brand strong, .ra-brand small {
          display: block;
        }
        .ra-brand strong { font-size: 12px; letter-spacing: 1px; }
        .ra-brand small { font-size: 9px; color: #c5aeb3; margin-top: 5px; letter-spacing: 1px; }
        .ra-divider { height: 1px; background: #52313b; margin: 28px 0; }
        .ra-label, .ra-eyebrow {
          color: #a88a91;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 2px;
        }
        .ra-nav { display: grid; gap: 7px; margin-top: 14px; }
        .ra-nav a, .ra-sidebar-bottom a, .ra-sidebar-bottom button {
          display: flex;
          gap: 13px;
          align-items: center;
          color: #d9cbd0;
          padding: 13px 12px;
          border-radius: 6px;
          text-decoration: none;
          font-size: 13px;
          background: transparent;
          border: 0;
          cursor: pointer;
          text-align: left;
        }
        .ra-nav a.active { background: #56313e; color: white; }
        .ra-nav a:hover, .ra-sidebar-bottom a:hover, .ra-sidebar-bottom button:hover { background: #44232e; }
        .ra-sidebar-bottom { margin-top: auto; }
        .ra-sidebar-bottom small { display: block; color: #b5a1a7; font-size: 10px; padding: 18px 12px 0; }
        .ra-main { margin-left: 255px; min-height: 100vh; }
        .ra-topbar {
          height: 92px;
          background: white;
          border-bottom: 1px solid #eee7e8;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 42px;
        }
        .ra-breadcrumb { color: #a28d92; font-size: 9px; letter-spacing: 1.5px; }
        .ra-topbar h1 { font-size: 23px; margin: 8px 0 0; }
        .ra-refresh, .ra-detail-button {
          border: 1px solid #e7dadd;
          border-radius: 5px;
          background: white;
          padding: 10px 14px;
          color: #5a2635;
          cursor: pointer;
          font-weight: 650;
        }
        .ra-content { padding: 38px 42px; max-width: 1500px; margin: auto; }
        .ra-heading h2 { font-size: 29px; margin: 10px 0; }
        .ra-heading p { color: #817579; font-size: 14px; }
        .ra-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 17px; margin: 30px 0; }
        .ra-stats article { background: white; border: 1px solid #eee7e8; border-radius: 9px; padding: 22px; }
        .ra-stats span, .ra-stats strong { display: block; }
        .ra-stats span { color: #84777b; font-size: 12px; }
        .ra-stats strong { font-size: 30px; margin-top: 10px; }
        .ra-panel { background: white; border: 1px solid #eee7e8; border-radius: 9px; overflow: hidden; margin-bottom: 24px; }
        .ra-panel-heading { display: flex; align-items: center; justify-content: space-between; padding: 24px; border-bottom: 1px solid #eee7e8; }
        .ra-panel-heading h2 { margin: 8px 0 0; font-size: 19px; }
        .ra-panel-heading p { color: #817579; font-size: 12px; margin: 8px 0 0; }
        .ra-panel-heading select { border: 1px solid #e5dadd; border-radius: 5px; padding: 10px; background: white; }
        .ra-position-form { display: flex; gap: 10px; padding: 20px 24px; }
        .ra-position-form input { flex: 1; min-width: 0; border: 1px solid #e5dadd; border-radius: 5px; padding: 12px 14px; font-size: 13px; outline: none; }
        .ra-position-form input:focus { border-color: #8d354a; }
        .ra-position-form button { border: 0; border-radius: 5px; padding: 12px 18px; background: #35131f; color: white; font-weight: 700; cursor: pointer; }
        .ra-position-form button:disabled { opacity: .6; cursor: wait; }
        .ra-position-list { padding: 0 24px 20px; display: grid; gap: 9px; }
        .ra-position-item { display: flex; align-items: center; justify-content: space-between; gap: 15px; padding: 13px 15px; border: 1px solid #eee7e8; border-radius: 6px; }
        .ra-position-item strong, .ra-position-item small { display: block; }
        .ra-position-item strong { font-size: 13px; }
        .ra-position-item small { color: #96898d; font-size: 10px; margin-top: 5px; }
        .ra-position-item button { border: 1px solid #eed5d5; background: white; color: #a32d38; padding: 8px 12px; border-radius: 5px; cursor: pointer; font-size: 11px; }
        .ra-position-item button:disabled { opacity: .5; cursor: wait; }
        .ra-position-empty { color: #8d8084; font-size: 12px; padding: 15px 0; }
        .ra-table-wrap { overflow-x: auto; }
        .ra-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 12px; }
        .ra-table th { color: #8b7d81; font-size: 10px; letter-spacing: .7px; background: #fcfaf9; }
        .ra-table th, .ra-table td { padding: 16px; border-bottom: 1px solid #f0ebeb; white-space: nowrap; }
        .ra-table td strong, .ra-table td small { display: block; }
        .ra-table td small { color: #96898d; margin-top: 5px; font-size: 10px; }
        .ra-status { display: inline-block; padding: 6px 9px; border-radius: 20px; font-size: 10px; }
        .ra-status.pending { background: #fff1db; color: #98600d; }
        .ra-status.read { background: #e5f5e9; color: #28703c; }
        .ra-status.retained { background: #e9e5f7; color: #59458a; }
        .ra-status-stack { display: flex; flex-direction: column; align-items: flex-start; gap: 5px; }
        .ra-actions { display: flex; align-items: center; gap: 6px; }
        .ra-actions button { padding: 8px 10px; border-radius: 5px; font-size: 10px; font-weight: 700; cursor: pointer; }
        .ra-actions button:disabled { opacity: .55; cursor: not-allowed; }
        .ra-actions .ra-detail-button { border: 1px solid #e7dadd; background: white; color: #5a2635; }
        .ra-retain-button { border: 1px solid #d9ccef; background: #f3effb; color: #59458a; padding: 10px 13px; border-radius: 5px; font-size: 11px; font-weight: 700; cursor: pointer; }
        .ra-delete-button { border: 1px solid #f0d1d1; background: #fff1f1; color: #a32d38; padding: 10px 13px; border-radius: 5px; font-size: 11px; font-weight: 700; cursor: pointer; }
        .ra-close-modal { border: 1px solid #e7dadd; background: white; color: #5a2635; padding: 10px 13px; border-radius: 5px; font-size: 11px; font-weight: 700; cursor: pointer; }
        .ra-retain-button:disabled, .ra-delete-button:disabled, .ra-close-modal:disabled { opacity: .55; cursor: not-allowed; }
        .ra-empty { padding: 65px 20px; text-align: center; color: #8d8084; font-size: 13px; }
        .ra-empty span { display: block; font-size: 32px; margin-bottom: 12px; }
        .ra-empty strong { display: block; color: #45383d; }
        .ra-empty p { font-size: 12px; }
        .ra-error { background: #fff0f0; color: #a32d38; border: 1px solid #f1d1d1; border-radius: 6px; padding: 13px; margin-bottom: 18px; font-size: 13px; overflow-wrap: anywhere; }
        .ra-footer { padding: 30px 0; color: #988b8f; font-size: 11px; }
        .ra-overlay { position: fixed; inset: 0; z-index: 30; background: #1d1015b8; display: grid; place-items: center; padding: 18px; overflow-y: auto; }
        .ra-modal { width: 100%; max-width: 560px; max-height: 92vh; overflow-y: auto; background: white; padding: 32px; border-radius: 10px; position: relative; }
        .ra-close { position: absolute; right: 18px; top: 12px; border: 0; background: transparent; font-size: 28px; cursor: pointer; }
        .ra-modal h2 { margin: 10px 0; font-size: 25px; }
        .ra-modal-description { color: #897c80; font-size: 13px; line-height: 1.6; }
        .ra-detail-list { display: grid; gap: 0; margin: 22px 0; }
        .ra-detail-list div { display: flex; justify-content: space-between; gap: 20px; padding: 12px 0; border-bottom: 1px solid #f0ebeb; font-size: 12px; }
        .ra-detail-list span { color: #8b7d81; }
        .ra-detail-list strong { text-align: right; overflow-wrap: anywhere; }
        .ra-file-box { display: flex; align-items: center; gap: 14px; background: #faf6f5; border: 1px solid #eee4e3; border-radius: 7px; padding: 15px; }
        .ra-file-box > span { font-size: 25px; color: #8d354a; }
        .ra-file-box strong, .ra-file-box small { display: block; }
        .ra-file-box strong { font-size: 12px; }
        .ra-file-box small { color: #8b7d81; font-size: 11px; margin-top: 5px; }
        .ra-modal-actions { display: flex; gap: 10px; margin-top: 22px; flex-wrap: wrap; }
        .ra-modal-actions button { flex: 1; min-width: 130px; }
        .ra-modal-actions button:disabled { opacity: .6; cursor: wait; }
        .ra-download { background: #f1e6e5; color: #572b37; padding: 13px; border: 0; border-radius: 5px; cursor: pointer; font-weight: 700; font-size: 12px; }
        .ra-mark-read { background: #35131f; color: white; padding: 13px; border: 0; border-radius: 5px; cursor: pointer; font-weight: 700; font-size: 12px; }
        @media (max-width: 1100px) {
          .ra-stats { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 900px) {
          .ra-sidebar { width: 205px; }
          .ra-main { margin-left: 205px; }
          .ra-content { padding: 28px 22px; }
          .ra-topbar { padding: 0 22px; }
        }
        @media (max-width: 650px) {
          .ra-sidebar { position: static; width: auto; padding: 16px; }
          .ra-nav { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .ra-sidebar-bottom { margin-top: 15px; }
          .ra-main { margin-left: 0; }
          .ra-topbar { height: auto; padding: 20px; gap: 15px; flex-wrap: wrap; }
          .ra-content { padding: 25px 15px; }
          .ra-stats { grid-template-columns: repeat(2, 1fr); gap: 8px; }
          .ra-stats article { padding: 13px; }
          .ra-stats span { font-size: 10px; }
          .ra-stats strong { font-size: 23px; }
          .ra-panel-heading { gap: 12px; flex-wrap: wrap; }
          .ra-position-form { flex-direction: column; padding: 16px; }
          .ra-position-list { padding: 0 16px 16px; }
          .ra-position-item { align-items: flex-start; }
          .ra-modal { padding: 25px 18px; }
          .ra-detail-list div { font-size: 11px; }
          .ra-actions { flex-wrap: wrap; }
        }
      `}</style>
    </div>
  );
}
