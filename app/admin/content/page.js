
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
  slogan: "",
  description: "",
  about: "",
  vision: "",
  mission: "",
  contact_email: "aksarabawana@gmail.com",
  contact_phone: "",
  instagram: "",
  tiktok: "",
};

export default function ContentManagement() {
  const router = useRouter();
  const [content, setContent] = useState(initialContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
        setError("Gagal memuat konten website: " + error.message);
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
            <h2>Kelola Informasi Aksara Bawana</h2>
            <p>
              Perbarui informasi utama yang digunakan untuk memperkenalkan
              Aksara Bawana kepada pengunjung.
            </p>
          </div>
        </div>

        {message && <div className="news-success">{message}</div>}
        {error && <div className="news-error">{error}</div>}

        <form className="news-form-panel" onSubmit={handleSave}>
          <div className="content-section-heading">
            <span>01</span>
            <div>
              <h2>Identitas Website</h2>
              <p>Slogan dan deskripsi singkat organisasi.</p>
            </div>
          </div>

          <div className="news-form">
            <label>
              Slogan Utama
              <input
                value={content.slogan}
                onChange={(e) => updateField("slogan", e.target.value)}
                placeholder="Contoh: Setiap Gagasan Punya Ruang."
              />
            </label>

            <label>
              Deskripsi Singkat
              <textarea
                rows={3}
                value={content.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Tuliskan deskripsi singkat Aksara Bawana..."
              />
            </label>
          </div>

          <div className="content-section-heading">
            <span>02</span>
            <div>
              <h2>Tentang Kami</h2>
              <p>Informasi profil, visi, dan misi.</p>
            </div>
          </div>

          <div className="news-form">
            <label>
              Profil Aksara Bawana
              <textarea
                rows={5}
                value={content.about}
                onChange={(e) => updateField("about", e.target.value)}
                placeholder="Ceritakan profil Aksara Bawana..."
              />
            </label>

            <label>
              Visi
              <textarea
                rows={3}
                value={content.vision}
                onChange={(e) => updateField("vision", e.target.value)}
                placeholder="Tuliskan visi Aksara Bawana..."
              />
            </label>

            <label>
              Misi
              <textarea
                rows={5}
                value={content.mission}
                onChange={(e) => updateField("mission", e.target.value)}
                placeholder="Tuliskan misi Aksara Bawana..."
              />
            </label>
          </div>

          <div className="content-section-heading">
            <span>03</span>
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
                placeholder="Contoh: 08xxxxxxxxxx"
              />
            </label>

            <label>
              Instagram
              <input
                value={content.instagram}
                onChange={(e) => updateField("instagram", e.target.value)}
                placeholder="@aksarabawana"
              />
            </label>

            <label>
              TikTok
              <input
                value={content.tiktok}
                onChange={(e) => updateField("tiktok", e.target.value)}
                placeholder="@aksarabawana"
              />
            </label>
          </div>

          <div className="news-form-actions">
            <button
              type="submit"
              className="news-save-button"
              disabled={saving}
            >
              {saving ? "Menyimpan..." : "Simpan Perubahan ↗"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
