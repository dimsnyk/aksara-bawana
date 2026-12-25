
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const initialForm = {
  title: "",
  excerpt: "",
  category: "Pendidikan",
  author: "Aksara Bawana",
  cover_image: "",
  body: "",
  status: "draft",
};

const STORAGE_BUCKET = "aksara-bawana-assets";
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function formatDate(value) {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function safeFileName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, "-")
    .replace(/-+/g, "-");
}

export default function AdminNews() {
  const router = useRouter();

  const [news, setNews] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function initialize() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/admin");
        return;
      }

      await loadNews();
    }

    initialize();
  }, [router]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  async function loadNews() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("news")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Gagal mengambil data berita: " + error.message);
      setLoading(false);
      return;
    }

    setNews(data || []);
    setLoading(false);
  }

  const filteredNews = useMemo(() => {
    return news.filter((item) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        (item.title || "").toLowerCase().includes(keyword) ||
        (item.category || "").toLowerCase().includes(keyword) ||
        (item.author || "").toLowerCase().includes(keyword);

      const matchesFilter =
        filter === "all" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [news, search, filter]);

  const publishedCount = news.filter(
    (item) => item.status === "published"
  ).length;

  const draftCount = news.filter(
    (item) => item.status === "draft"
  ).length;

  function openNewForm() {
    setForm({ ...initialForm });
    setSelectedFile(null);
    setEditingId(null);
    setError("");
    setNotice("");
    setShowForm(true);
  }

  function openEditForm(item) {
    setForm({
      title: item.title || "",
      excerpt: item.excerpt || "",
      category: item.category || "Pendidikan",
      author: item.author || "Aksara Bawana",
      cover_image: item.cover_image || "",
      body: item.body || "",
      status: item.status || "draft",
    });

    setSelectedFile(null);
    setEditingId(item.id);
    setError("");
    setNotice("");
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...initialForm });
    setSelectedFile(null);
    setError("");
  }

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Format foto harus JPG, PNG, atau WebP.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Ukuran foto maksimal 10 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setSelectedFile(file);
  }

  function removePhoto() {
    setSelectedFile(null);
    setForm((previous) => ({
      ...previous,
      cover_image: "",
    }));

    const input = document.getElementById("news-cover-upload");
    if (input) input.value = "";
  }

  async function uploadCoverImage(file) {
    const fileName = safeFileName(file.name);
    const uniqueName = `${Date.now()}-${crypto.randomUUID()}-${fileName}`;
    const filePath = `news/${uniqueName}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      throw new Error(
        "Gagal mengunggah foto: " + uploadError.message
      );
    }

    const { data } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);

    if (!data?.publicUrl) {
      throw new Error("URL foto tidak berhasil dibuat.");
    }

    return data.publicUrl;
  }

  async function handleSave(e) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    try {
      let imageUrl = form.cover_image;

      // Upload foto baru jika admin memilih foto.
      if (selectedFile) {
        imageUrl = await uploadCoverImage(selectedFile);
      }

      const existingArticle = editingId
        ? news.find((item) => item.id === editingId)
        : null;

      const payload = {
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        category: form.category.trim(),
        author: form.author.trim(),
        cover_image: imageUrl,
        body: form.body.trim(),
        status: form.status,
        slug: createSlug(form.title),
        published_at:
          form.status === "published"
            ? existingArticle?.published_at ||
              new Date().toISOString()
            : null,
      };

      const result = editingId
        ? await supabase
            .from("news")
            .update(payload)
            .eq("id", editingId)
        : await supabase
            .from("news")
            .insert([payload]);

      if (result.error) {
        throw new Error(
          "Gagal menyimpan berita: " + result.error.message
        );
      }

      await loadNews();

      setShowForm(false);
      setEditingId(null);
      setForm({ ...initialForm });
      setSelectedFile(null);

      setNotice(
        editingId
          ? "Berita berhasil diperbarui."
          : "Berita berhasil ditambahkan."
      );

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat menyimpan berita.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Yakin ingin menghapus berita ini? Tindakan ini tidak dapat dibatalkan."
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    const { error } = await supabase
      .from("news")
      .delete()
      .eq("id", id);

    if (error) {
      setError("Gagal menghapus berita: " + error.message);
      return;
    }

    setNews((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setNotice("Berita berhasil dihapus.");
  }

  const displayedImage = previewUrl || form.cover_image;

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link href="/" className="dashboard-brand">
          <span className="dashboard-brand-mark">A.</span>
          <span className="dashboard-brand-text">
            <strong>AKSARA BAWANA</strong>
            <small>CONTENT MANAGEMENT</small>
          </span>
        </Link>

        <div className="dashboard-sidebar-divider"></div>

        <p className="dashboard-menu-label">WORKSPACE</p>

        <nav className="dashboard-nav">
          <Link href="/admin/dashboard" className="dashboard-nav-link">
            <span className="dashboard-nav-icon">⌂</span>
            <span>Dashboard</span>
          </Link>

          <Link href="/admin/news" className="dashboard-nav-link active">
            <span className="dashboard-nav-icon">▤</span>
            <span>Kelola Berita</span>
            <span className="dashboard-active-indicator"></span>
          </Link>

          <Link href="/admin/content" className="dashboard-nav-link">
            <span className="dashboard-nav-icon">◫</span>
            <span>Konten Website</span>
          </Link>

          <Link href="/admin/messages" className="dashboard-nav-link">
            <span className="dashboard-nav-icon">✉</span>
            <span>Pesan Masuk</span>
          </Link>
        </nav>

        <div className="dashboard-sidebar-bottom">
          <p className="dashboard-menu-label">LAINNYA</p>

          <Link href="/" className="dashboard-nav-link">
            <span className="dashboard-nav-icon">↗</span>
            <span>Lihat Website</span>
          </Link>

          <button
            className="dashboard-logout"
            onClick={async () => {
              await supabase.auth.signOut();
              router.replace("/admin");
            }}
          >
            <span className="dashboard-nav-icon">⇥</span>
            <span>Keluar dari Admin</span>
          </button>

          <div className="dashboard-sidebar-version">
            <span className="dashboard-status-dot"></span>
            Sistem Admin Aktif
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="dashboard-breadcrumb">
              AKSARA BAWANA / CONTENT
            </span>
            <h1>Kelola Berita</h1>
          </div>

          <Link href="/" className="news-public-link">
            ↗ Lihat Website
          </Link>
        </header>

        <div className="dashboard-content news-management">
          <section className="news-page-heading">
            <div>
              <span className="dashboard-section-label">
                PUBLICATION CENTER
              </span>
              <h2>Ruang Redaksi</h2>
              <p>
                Kelola artikel, atur publikasi, dan perbarui informasi
                Aksara Bawana.
              </p>
            </div>

            <button
              className="news-add-button"
              onClick={openNewForm}
            >
              <span>＋</span> Tulis Berita
            </button>
          </section>

          {notice && (
            <div className="news-notice success">
              <span>✓</span> {notice}
              <button onClick={() => setNotice("")}>×</button>
            </div>
          )}

          {error && (
            <div className="news-notice error">
              <span>!</span> {error}
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          <section className="news-summary-grid">
            <article className="news-summary-card">
              <span className="news-summary-icon">▤</span>
              <div>
                <small>TOTAL ARTIKEL</small>
                <strong>{news.length}</strong>
              </div>
            </article>

            <article className="news-summary-card">
              <span className="news-summary-icon published">✓</span>
              <div>
                <small>SUDAH TERBIT</small>
                <strong>{publishedCount}</strong>
              </div>
            </article>

            <article className="news-summary-card">
              <span className="news-summary-icon draft">◷</span>
              <div>
                <small>MASIH DRAFT</small>
                <strong>{draftCount}</strong>
              </div>
            </article>
          </section>

          {showForm && (
            <section className="news-editor-card" id="news-editor">
              <div className="news-editor-heading">
                <div>
                  <span className="dashboard-section-label">
                    ARTICLE EDITOR
                  </span>
                  <h2>
                    {editingId ? "Edit Berita" : "Tulis Berita Baru"}
                  </h2>
                  <p>
                    Lengkapi informasi artikel sebelum menyimpannya.
                  </p>
                </div>

                <button
                  type="button"
                  className="news-close-button"
                  onClick={closeForm}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSave} className="news-editor-form">
                <div className="news-form-grid">
                  <div className="news-form-field full">
                    <label>Judul Berita *</label>
                    <input
                      value={form.title}
                      onChange={(e) =>
                        updateField("title", e.target.value)
                      }
                      placeholder="Masukkan judul berita"
                      required
                    />
                  </div>

                  <div className="news-form-field full">
                    <label>Ringkasan Berita</label>
                    <textarea
                      rows="3"
                      value={form.excerpt}
                      onChange={(e) =>
                        updateField("excerpt", e.target.value)
                      }
                      placeholder="Tuliskan ringkasan singkat berita..."
                    />
                  </div>

                  <div className="news-form-field">
                    <label>Kategori</label>
                    <input
                      value={form.category}
                      onChange={(e) =>
                        updateField("category", e.target.value)
                      }
                      placeholder="Contoh: Pendidikan"
                    />
                  </div>

                  <div className="news-form-field">
                    <label>Penulis</label>
                    <input
                      value={form.author}
                      onChange={(e) =>
                        updateField("author", e.target.value)
                      }
                      placeholder="Nama penulis"
                    />
                  </div>

                  <div className="news-form-field full">
                    <label>Foto Sampul Berita</label>

                    <div className="news-upload-box">
                      {displayedImage ? (
                        <div className="news-image-preview">
                          <img
                            src={displayedImage}
                            alt="Pratinjau foto sampul"
                          />
                        </div>
                      ) : (
                        <div className="news-upload-placeholder">
                          <span className="news-upload-icon">＋</span>
                          <strong>Belum ada foto dipilih</strong>
                          <small>
                            JPG, PNG, atau WebP · Maksimal 10 MB
                          </small>
                        </div>
                      )}

                      <div className="news-upload-actions">
                        <label
                          htmlFor="news-cover-upload"
                          className="news-upload-button"
                        >
                          {displayedImage ? "Ganti Foto" : "Pilih Foto"}
                        </label>

                        {displayedImage && (
                          <button
                            type="button"
                            className="news-remove-photo"
                            onClick={removePhoto}
                          >
                            Hapus Foto
                          </button>
                        )}
                      </div>

                      <input
                        id="news-cover-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        hidden
                      />

                      {selectedFile && (
                        <small className="news-selected-file">
                          Foto dipilih: {selectedFile.name}
                        </small>
                      )}
                    </div>
                  </div>

                  <div className="news-form-field full">
                    <label>Isi Berita *</label>
                    <textarea
                      rows="12"
                      value={form.body}
                      onChange={(e) =>
                        updateField("body", e.target.value)
                      }
                      placeholder="Tuliskan isi berita secara lengkap..."
                      required
                    />
                    <small>
                      Pisahkan paragraf menggunakan baris baru.
                    </small>
                  </div>

                  <div className="news-form-field full">
                    <label>Status Publikasi</label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        updateField("status", e.target.value)
                      }
                    >
                      <option value="draft">Simpan sebagai Draft</option>
                      <option value="published">Publikasikan Sekarang</option>
                    </select>
                  </div>
                </div>

                <div className="news-editor-actions">
                  <button
                    type="button"
                    className="news-cancel-button"
                    onClick={closeForm}
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="news-save-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Mengunggah dan Menyimpan..."
                      : editingId
                        ? "Simpan Perubahan"
                        : "Simpan Berita"}
                  </button>
                </div>
              </form>
            </section>
          )}

          <section className="news-list-card">
            <div className="news-list-heading">
              <div>
                <span className="dashboard-section-label">
                  CONTENT LIBRARY
                </span>
                <h2>Daftar Artikel</h2>
              </div>

              <span className="news-result-count">
                {filteredNews.length} artikel
              </span>
            </div>

            <div className="news-toolbar">
              <div className="news-search">
                <span>⌕</span>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari judul, kategori, atau penulis..."
                />
              </div>

              <select
                className="news-filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">Semua Status</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            {loading ? (
              <div className="news-empty-state">
                <span className="admin-loader"></span>
                <p>Memuat daftar berita...</p>
              </div>
            ) : filteredNews.length === 0 ? (
              <div className="news-empty-state">
                <span>▤</span>
                <strong>Belum ada artikel ditemukan</strong>
                <p>
                  Coba ubah kata pencarian atau tambahkan berita baru.
                </p>
              </div>
            ) : (
              <div className="news-table-wrap">
                <table className="news-table">
                  <thead>
                    <tr>
                      <th>ARTIKEL</th>
                      <th>KATEGORI</th>
                      <th>TANGGAL</th>
                      <th>STATUS</th>
                      <th className="news-action-heading">AKSI</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredNews.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="news-table-article">
                            {item.cover_image ? (
                              <img
                                src={item.cover_image}
                                alt=""
                              />
                            ) : (
                              <div className="news-no-image">A.</div>
                            )}

                            <div>
                              <strong>{item.title}</strong>
                              <small>
                                {item.author || "Aksara Bawana"}
                              </small>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="news-category">
                            {item.category || "Umum"}
                          </span>
                        </td>

                        <td className="news-date">
                          {formatDate(item.created_at)}
                        </td>

                        <td>
                          <span
                            className={`news-status ${
                              item.status === "published"
                                ? "is-published"
                                : "is-draft"
                            }`}
                          >
                            <i></i>
                            {item.status === "published"
                              ? "Published"
                              : "Draft"}
                          </span>
                        </td>

                        <td>
                          <div className="news-row-actions">
                            <button
                              onClick={() => openEditForm(item)}
                              className="news-edit-button"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => handleDelete(item.id)}
                              className="news-delete-button"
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

          <footer className="dashboard-footer">
            <span>© {new Date().getFullYear()} Aksara Bawana.</span>
            <span>Publication Management</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
