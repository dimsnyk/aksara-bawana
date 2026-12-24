
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const emptyForm = {
  title: "",
  excerpt: "",
  category: "Pendidikan",
  author: "Aksara Bawana",
  cover_image: "",
  body: "",
  status: "draft",
};

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function NewsManagement() {
  const router = useRouter();
  const [news, setNews] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function initialize() {
      const { data: auth } = await supabase.auth.getUser();

      if (!auth.user) {
        router.replace("/admin");
        return;
      }

      await loadNews();
    }

    initialize();
  }, [router]);

  async function loadNews() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("news")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setNews(data || []);
    }

    setLoading(false);
  }

  function openNewForm() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
    setShowForm(true);
  }

  function openEditForm(item) {
    setEditingId(item.id);
    setForm({
      title: item.title || "",
      excerpt: item.excerpt || "",
      category: item.category || "Pendidikan",
      author: item.author || "Aksara Bawana",
      cover_image: item.cover_image || "",
      body: item.body || "",
      status: item.status || "draft",
    });
    setMessage("");
    setError("");
    setShowForm(true);
  }

  function updateField(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      slug: makeSlug(form.title),
      published_at:
        form.status === "published"
          ? new Date().toISOString()
          : null,
    };

    const result = editingId
      ? await supabase.from("news").update(payload).eq("id", editingId)
      : await supabase.from("news").insert(payload);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setMessage(editingId ? "Berita berhasil diperbarui." : "Berita berhasil ditambahkan.");
    setSaving(false);
    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
    await loadNews();
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Yakin ingin menghapus berita ini?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("news")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Berita berhasil dihapus.");
    await loadNews();
  }

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link href="/" className="dashboard-brand">
          <span className="dashboard-brand-mark">A.</span>
          <span>
            <strong>AKSARA BAWANA</strong>
            <small>ADMIN MANAGEMENT</small>
          </span>
        </Link>

        <p className="dashboard-menu-label">MENU UTAMA</p>

        <nav className="dashboard-nav">
          <Link href="/admin/dashboard" className="dashboard-nav-link">
            <span>▦</span> Dashboard
          </Link>
          <Link href="/admin/news" className="dashboard-nav-link active">
            <span>✎</span> Kelola Berita
          </Link>
          <Link href="/admin/content" className="dashboard-nav-link">
            <span>▤</span> Konten Website
          </Link>
          <Link href="/admin/messages" className="dashboard-nav-link">
            <span>✉</span> Pesan Masuk
          </Link>
        </nav>

        <div className="dashboard-sidebar-bottom">
          <Link href="/" className="dashboard-nav-link">
            <span>↗</span> Lihat Website
          </Link>
          <button
            className="dashboard-logout"
            onClick={async () => {
              await supabase.auth.signOut();
              router.replace("/admin");
            }}
          >
            <span>⇥</span> Keluar
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="dashboard-breadcrumb">
              ADMINISTRATION / NEWS
            </p>
            <h1>Kelola Berita</h1>
          </div>

          <button
            className="news-add-button"
            onClick={openNewForm}
          >
            + Tulis Berita
          </button>
        </header>

        <section className="news-intro">
          <span className="dashboard-section-label">AB'S HOT NEWS</span>
          <h2>Ruang Redaksi Digital.</h2>
          <p>
            Kelola artikel, informasi, dan publikasi Aksara Bawana
            dari satu tempat.
          </p>
        </section>

        {message && <div className="news-success">{message}</div>}
        {error && <div className="news-error">{error}</div>}

        {showForm && (
          <section className="news-form-panel">
            <div className="dashboard-panel-heading">
              <div>
                <span className="dashboard-section-label">
                  EDITORIAL WORKSPACE
                </span>
                <h2>{editingId ? "Edit Berita" : "Tulis Berita Baru"}</h2>
              </div>
              <button
                className="news-close-button"
                onClick={() => setShowForm(false)}
                type="button"
              >
                ✕
              </button>
            </div>

            <form className="news-form" onSubmit={handleSave}>
              <label>Judul Berita</label>
              <input
                name="title"
                value={form.title}
                onChange={updateField}
                placeholder="Masukkan judul berita..."
                required
              />

              <label>Ringkasan Berita</label>
              <textarea
                name="excerpt"
                value={form.excerpt}
                onChange={updateField}
                placeholder="Tulis ringkasan singkat..."
                rows="3"
              />

              <div className="news-form-grid">
                <div>
                  <label>Kategori</label>
                  <input
                    name="category"
                    value={form.category}
                    onChange={updateField}
                    placeholder="Pendidikan"
                  />
                </div>
                <div>
                  <label>Penulis</label>
                  <input
                    name="author"
                    value={form.author}
                    onChange={updateField}
                    placeholder="Nama penulis"
                  />
                </div>
              </div>

              <label>URL Gambar Sampul</label>
              <input
                name="cover_image"
                value={form.cover_image}
                onChange={updateField}
                placeholder="https://..."
              />

              <label>Isi Berita</label>
              <textarea
                name="body"
                value={form.body}
                onChange={updateField}
                placeholder="Tuliskan isi berita lengkap di sini..."
                rows="10"
                required
              />

              <label>Status Publikasi</label>
              <select
                name="status"
                value={form.status}
                onChange={updateField}
              >
                <option value="draft">Draft</option>
                <option value="published">Publikasikan</option>
              </select>

              <div className="news-form-actions">
                <button
                  type="button"
                  className="news-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="news-save-button"
                  disabled={saving}
                >
                  {saving ? "Menyimpan..." : "Simpan Berita"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="news-list-panel">
          <div className="dashboard-panel-heading">
            <div>
              <span className="dashboard-section-label">
                CONTENT MANAGEMENT
              </span>
              <h2>Daftar Artikel</h2>
            </div>
            <span className="news-total">{news.length} Artikel</span>
          </div>

          {loading ? (
            <p className="news-empty">Memuat data berita...</p>
          ) : news.length === 0 ? (
            <div className="news-empty">
              <span>✎</span>
              <h3>Belum ada berita.</h3>
              <p>Mulai terbitkan artikel pertama Aksara Bawana.</p>
              <button onClick={openNewForm}>+ Tulis Berita</button>
            </div>
          ) : (
            <div className="news-table-wrap">
              <table className="news-table">
                <thead>
                  <tr>
                    <th>JUDUL ARTIKEL</th>
                    <th>KATEGORI</th>
                    <th>STATUS</th>
                    <th>TANGGAL</th>
                    <th>AKSI</th>
                  </tr>
                </thead>
                <tbody>
                  {news.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.title}</strong>
                        <small>{item.author || "Aksara Bawana"}</small>
                      </td>
                      <td>{item.category || "Umum"}</td>
                      <td>
                        <span className={`news-status ${item.status}`}>
                          {item.status === "published" ? "Terbit" : "Draft"}
                        </span>
                      </td>
                      <td>
                        {new Date(item.created_at).toLocaleDateString("id-ID")}
                      </td>
                      <td>
                        <div className="news-actions">
                          <button onClick={() => openEditForm(item)}>
                            Edit
                          </button>
                          <button onClick={() => handleDelete(item.id)}>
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

        <footer className="dashboard-footer">
          © {new Date().getFullYear()} Aksara Bawana Management System.
        </footer>
      </main>
    </div>
  );
}
