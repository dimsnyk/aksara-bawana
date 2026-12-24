
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const menus = [
  { icon: "▦", label: "Dashboard", href: "/admin/dashboard" },
  { icon: "✎", label: "Kelola Berita", href: "/admin/news" },
  { icon: "▤", label: "Konten Website", href: "/admin/content" },
  { icon: "✉", label: "Pesan Masuk", href: "/admin/messages" },
];

export default function AdminDashboard() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkUser() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/admin");
        return;
      }

      setEmail(data.user.email || "Administrator");
      setLoading(false);
    }

    checkUser();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin");
  }

  if (loading) {
    return <div className="dashboard-loading">Memuat dashboard...</div>;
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
          {menus.map((menu, index) => (
            <Link
              href={menu.href}
              key={menu.href}
              className={`dashboard-nav-link ${index === 0 ? "active" : ""}`}
            >
              <span>{menu.icon}</span>
              {menu.label}
              {index === 0 && <small>●</small>}
            </Link>
          ))}
        </nav>

        <div className="dashboard-sidebar-bottom">
          <Link href="/" className="dashboard-nav-link">
            <span>↗</span>
            Lihat Website
          </Link>
          <button onClick={handleLogout} className="dashboard-logout">
            <span>⇥</span>
            Keluar
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="dashboard-breadcrumb">ADMINISTRATION / OVERVIEW</p>
            <h1>Dashboard</h1>
          </div>
          <div className="dashboard-user">
            <span className="dashboard-avatar">A</span>
            <span>
              <strong>Administrator</strong>
              <small>{email}</small>
            </span>
          </div>
        </header>

        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-welcome-label">AKSARA BAWANA CMS</span>
            <h2>Selamat datang kembali.</h2>
            <p>
              Kelola informasi, berita, dan seluruh konten website
              Aksara Bawana melalui satu ruang kerja.
            </p>
          </div>
          <span className="dashboard-welcome-decoration">A.</span>
        </section>

        <section className="dashboard-stat-grid">
          <article className="dashboard-stat-card">
            <span>Total Berita</span>
            <strong>—</strong>
            <small>Artikel dalam sistem</small>
          </article>
          <article className="dashboard-stat-card">
            <span>Pesan Masuk</span>
            <strong>—</strong>
            <small>Pesan dari pengunjung</small>
          </article>
          <article className="dashboard-stat-card">
            <span>Unit Usaha</span>
            <strong>3</strong>
            <small>Unit Aksara Bawana</small>
          </article>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <span className="dashboard-section-label">WORKSPACE</span>
              <h2>Akses Pengelolaan</h2>
            </div>
            <span className="dashboard-panel-mark">✳</span>
          </div>

          <div className="dashboard-quick-links">
            <Link href="/admin/news" className="dashboard-quick-link">
              <span>✎</span>
              <strong>Kelola Berita</strong>
              <small>Tambah, edit, dan publikasikan berita.</small>
              <b>↗</b>
            </Link>

            <Link href="/admin/content" className="dashboard-quick-link">
              <span>▤</span>
              <strong>Edit Konten Website</strong>
              <small>Ubah profil, visi misi, dan informasi.</small>
              <b>↗</b>
            </Link>

            <Link href="/admin/messages" className="dashboard-quick-link">
              <span>✉</span>
              <strong>Pesan Pengunjung</strong>
              <small>Lihat pesan dan pertanyaan masuk.</small>
              <b>↗</b>
            </Link>
          </div>
        </section>

        <footer className="dashboard-footer">
          © {new Date().getFullYear()} Aksara Bawana Management System.
        </footer>
      </main>
    </div>
  );
}
