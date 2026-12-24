
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const initialContent = {
  slogan: "Setiap Gagasan Punya Ruang.",
  description: "",
  about: "",
  vision: "",
  mission: "",
  contact_email: "aksarabawana@gmail.com",
  contact_phone: "",
  instagram: "",
  tiktok: "",
  director_name: "",
  director_title: "Direktur Utama",
  director_photo: "",
  logo_url: "",
  hero_background: "",
  ecosystem_title: "Satu Ekosistem, Banyak Kemungkinan",
  ecosystem_description: "",
  partnership_title: "Jalin Kerja Sama Bersama Kami",
  partnership_description: "",
  partnership_file: "",
};

const BUCKET = "aksara-bawana-assets";

export default function ContentManagement() {
  const router = useRouter();
  const [content, setContent] = useState(initialContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadContent() {
      const { data: authData } = await supabase.auth.getUser();

      if (!authData.user) {
        router.replace("/admin");
        return;
      }

      const { data, error } = await supabase
        .from("site_content")
        .select("id, content")
        .limit(1)
        .maybeSingle();

      if (error) {
        setError("Gagal memuat konten: " + error.message);
      } else if (data?.content) {
        setContent({ ...initialContent, ...data.content });
      }

      setLoading(false);
    }

    loadContent();
  }, [router]);

  function updateField(field, value) {
    setContent((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function uploadFile(field, file) {
    if (!file) return;

    const isDocument = field === "partnership_file";
    const allowedTypes = isDocument
      ? ["application/pdf"]
      : ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError(
        isDocument
          ? "File surat harus berformat PDF."
          : "Gambar harus berformat JPG, PNG, atau WEBP."
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Ukuran file maksimal 10 MB.");
      return;
    }

    setUploading(field);
    setError("");
    setMessage("");

    const extension = file.name.split(".").pop().toLowerCase();
    const path = `${field}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      setError("Upload gagal: " + uploadError.message);
      setUploading("");
      return;
    }

    const { data } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(path);

    updateField(field, data.publicUrl);
    setMessage("File berhasil diunggah. Klik Simpan Perubahan untuk menyimpan.");
    setUploading("");
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    const { data: existing, error: readError } = await supabase
      .from("site_content")
      .select("id")
      .limit(1)
      .maybeSingle();

    if (readError) {
      setError("Gagal memeriksa data: " + readError.message);
      setSaving(false);
      return;
    }

    const result = existing
      ? await supabase
          .from("site_content")
          .update({
            content,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existing.id)
      : await supabase.from("site_content").insert({
          id: 1,
          content,
          updated_at: new Date().toISOString(),
        });

    if (result.error) {
      setError("Konten gagal disimpan: " + result.error.message);
    } else {
      setMessage("Konten website berhasil disimpan.");
    }

    setSaving(false);
  }

  function UploadField({ field, label, accept, description }) {
    return (
      <div className="content-upload-field">
        <label>{label}</label>
        <p>{description}</p>
        <input
          type="file"
          accept={accept}
          onChange={(e) => uploadFile(field, e.target.files?.[0])}
        />
        {uploading === field && <small>Mengunggah file...</small>}
        {content[field] && (
          <div className="content-upload-preview">
            {field === "partnership_file" ? (
              <a href={content[field]} target="_blank" rel="noreferrer">
                Lihat dokumen yang diunggah ↗
              </a>
            ) : (
              <img src={content[field]} alt={label} />
            )}
          </div>
        )}
      </div>
    );
  }

  if (loading) {
    return <div className="admin-loading">Memuat konten website...</div>;
  }

  return (
    <main className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link href="/admin/dashboard" className="dashboard-brand">
          <span className="dashboard-brand-mark">A.</span>
          <span>
            <strong>AKSARA BAWANA</strong>
            <small>ADMINISTRATION</small>
          </span>
        </Link>

        <div className="dashboard-nav-label">MENU UTAMA</div>
        <nav className="dashboard-nav">
          <Link href="/admin/dashboard">◈ Dashboard</Link>
          <Link href="/admin/news">▤ Kelola Berita</Link>
          <Link href="/admin/content" className="active">✳ Konten Website</Link>
          <Link href="/admin/messages">✉ Pesan Masuk</Link>
        </nav>

        <button
          className="dashboard-logout"
          onClick={async () => {
            await supabase.auth.signOut();
            router.push("/admin");
          }}
        >
          ↗ Keluar Admin
        </button>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="dashboard-breadcrumb">ADMIN / CONTENT</span>
            <h1>Konten Website</h1>
          </div>
          <span className="dashboard-admin-label">Administrator</span>
        </header>

        <div className="news-intro">
          <div>
            <h2>Kelola Identitas Aksara Bawana</h2>
            <p>
              Atur tampilan, profil, informasi, dan dokumen resmi website
              melalui satu halaman.
            </p>
          </div>
        </div>

        {message && <div className="news-success">{message}</div>}
        {error && <div className="news-error">{error}</div>}

        <form className="news-form-panel" onSubmit={handleSave}>
          <div className="content-section-heading">
            <span>01</span>
            <div>
              <h2>Identitas Visual</h2>
              <p>Logo dan tampilan utama website.</p>
            </div>
          </div>

          <div className="news-form">
            <UploadField
              field="logo_url"
              label="Logo Aksara Bawana"
              accept="image/png,image/jpeg,image/webp"
              description="Unggah logo resmi. Format PNG, JPG, atau WEBP."
            />
            <UploadField
              field="hero_background"
              label="Background Halaman Utama"
              accept="image/png,image/jpeg,image/webp"
              description="Gambar latar untuk area utama halaman depan."
            />
            <label>
              Slogan Utama
              <input
                value={content.slogan}
                onChange={(e) => updateField("slogan", e.target.value)}
                placeholder="Setiap Gagasan Punya Ruang."
              />
            </label>
            <label>
              Deskripsi Singkat
              <textarea
                rows={3}
                value={content.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Deskripsi singkat Aksara Bawana..."
              />
            </label>
          </div>

          <div className="content-section-heading">
            <span>02</span>
            <div>
              <h2>Profil Direktur Utama</h2>
              <p>Informasi tokoh utama yang tampil di halaman depan.</p>
            </div>
          </div>

          <div className="news-form">
            <label>
              Nama Direktur Utama
              <input
                value={content.director_name}
                onChange={(e) => updateField("director_name", e.target.value)}
                placeholder="Masukkan nama lengkap"
              />
            </label>
            <label>
              Jabatan
              <input
                value={content.director_title}
                onChange={(e) => updateField("director_title", e.target.value)}
                placeholder="Direktur Utama"
              />
            </label>
            <UploadField
              field="director_photo"
              label="Foto Direktur Utama"
              accept="image/png,image/jpeg,image/webp"
              description="Gunakan foto formal atau profesional."
            />
          </div>

          <div className="content-section-heading">
            <span>03</span>
            <div>
              <h2>Tentang Aksara Bawana</h2>
              <p>Profil organisasi, visi, dan misi.</p>
            </div>
          </div>

          <div className="news-form">
            <label>
              Profil Aksara Bawana
              <textarea
                rows={5}
                value={content.about}
                onChange={(e) => updateField("about", e.target.value)}
              />
            </label>
            <label>
              Visi
              <textarea
                rows={3}
                value={content.vision}
                onChange={(e) => updateField("vision", e.target.value)}
              />
            </label>
            <label>
              Misi
              <textarea
                rows={5}
                value={content.mission}
                onChange={(e) => updateField("mission", e.target.value)}
              />
            </label>
          </div>

          <div className="content-section-heading">
            <span>04</span>
            <div>
              <h2>Satu Ekosistem, Banyak Kemungkinan</h2>
              <p>Atur judul dan pengantar bagian ekosistem layanan.</p>
            </div>
          </div>

          <div className="news-form">
            <label>
              Judul Bagian
              <input
                value={content.ecosystem_title}
                onChange={(e) => updateField("ecosystem_title", e.target.value)}
              />
            </label>
            <label>
              Deskripsi Ekosistem
              <textarea
                rows={4}
                value={content.ecosystem_description}
                onChange={(e) =>
                  updateField("ecosystem_description", e.target.value)
                }
                placeholder="Jelaskan hubungan unit-unit Aksara Bawana..."
              />
            </label>
          </div>

          <div className="content-section-heading">
            <span>05</span>
            <div>
              <h2>Surat Permohonan Kerja Sama</h2>
              <p>Unggah dokumen resmi agar dapat diakses pengunjung.</p>
            </div>
          </div>

          <div className="news-form">
            <label>
              Judul Bagian
              <input
                value={content.partnership_title}
                onChange={(e) =>
                  updateField("partnership_title", e.target.value)
                }
              />
            </label>
            <label>
              Deskripsi
              <textarea
                rows={3}
                value={content.partnership_description}
                onChange={(e) =>
                  updateField("partnership_description", e.target.value)
                }
                placeholder="Informasi mengenai pengajuan kerja sama..."
              />
            </label>
            <UploadField
              field="partnership_file"
              label="File Surat Kerja Sama"
              accept="application/pdf"
              description="Unggah surat dalam format PDF. Maksimal 10 MB."
            />
          </div>

          <div className="content-section-heading">
            <span>06</span>
            <div>
              <h2>Informasi Kontak</h2>
              <p>Saluran komunikasi resmi Aksara Bawana.</p>
            </div>
          </div>

          <div className="news-form-grid">
            <label>
              Email
              <input
                type="email"
                value={content.contact_email}
                onChange={(e) =>
                  updateField("contact_email", e.target.value)
                }
              />
            </label>
            <label>
              Nomor WhatsApp
              <input
                value={content.contact_phone}
                onChange={(e) =>
                  updateField("contact_phone", e.target.value)
                }
              />
            </label>
            <label>
              Instagram
              <input
                value={content.instagram}
                onChange={(e) => updateField("instagram", e.target.value)}
              />
            </label>
            <label>
              TikTok
              <input
                value={content.tiktok}
                onChange={(e) => updateField("tiktok", e.target.value)}
              />
            </label>
          </div>

          <div className="news-form-actions">
            <button
              type="submit"
              className="news-save-button"
              disabled={saving || Boolean(uploading)}
            >
              {saving ? "Menyimpan..." : "Simpan Semua Perubahan ↗"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
