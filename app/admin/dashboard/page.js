
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const menus = [
  { icon: "⌂", label: "Dashboard", href: "/admin/dashboard" },
  { icon: "▤", label: "Kelola Berita", href: "/admin/news" },
  { icon: "◫", label: "Konten Website", href: "/admin/content" },
  { icon: "✉", label: "Pesan Masuk", href: "/admin/messages" },
  { icon: "♙", label: "Recruitment", href: "/admin/recruitment" },
  { icon: "▧", label: "Pengajuan Kerja Sama", href: "/admin/partnership" },
  { icon: "◉", label: "Customer Service", href: "/admin/customer-service" },
];

export default function AdminDashboard() {
  const router = useRouter();
  const pathname = usePathname();

  const [email, setEmail] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [logoError, setLogoError] = useState(false);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    news: 0,
    messages: 0,
    partnerships: 0,
  });

  useEffect(() => {
    async function loadDashboard() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/admin");
        return;
      }

      setEmail(data.user.email || "Administrator");

      const [
        newsResult,
        messagesResult,
        partnershipResult,
        siteResult,
      ] = await Promise.all([
        supabase.from("news").select("id", {
          count: "exact",
          head: true,
        }),
        supabase.from("inquiries").select("id", {
          count: "exact",
          head: true,
        }),
        supabase.from("partnership_applications").select("id", {
          count: "exact",
          head: true,
        }),
        supabase
          .from("site_content")
          .select("content")
          .limit(1)
          .maybeSingle(),
      ]);

      setStats({
        news: newsResult.count ?? 0,
        messages: messagesResult.count ?? 0,
        partnerships: partnershipResult.count ?? 0,
      });

      if (partnershipResult.error) {
        console.error(
          "Gagal mengambil statistik pengajuan kerja sama:",
          partnershipResult.error
        );
      }

      if (siteResult.error) {
        console.error("Gagal mengambil logo website:", siteResult.error);
      } else {
        setLogoUrl(siteResult.data?.content?.logo_url || "");
      }

      setLoading(false);
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin");
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <span className="admin-loader"></span>
        <p>Menyiapkan ruang kerja...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link href="/" className="dashboard-brand">
          {logoUrl && !logoError ? (
            <img
              src={logoUrl}
              alt="Logo Aksara Bawana"
              className="dashboard-brand-logo"
              onError={() => setLogoError(true)}
            />
          ) : (
            <span className="dashboard-brand-fallback">A</span>
          )}

          <span className="dashboard-brand-text">
            <strong>AKSARA BAWANA</strong>
            <small>CONTENT MANAGEMENT</small>
          </span>
        </Link>

        <div className="dashboard-sidebar-divider"></div>

        <p className="dashboard-menu-label">WORKSPACE</p>

        <nav className="dashboard-nav">
          {menus.map((menu) => {
            const isActive =
              pathname === menu.href ||
              (menu.href !== "/admin/dashboard" &&
                pathname.startsWith(menu.href + "/"));

            return (
              <Link
                href={menu.href}
                key={menu.href}
                className={`dashboard-nav-link ${
                  isActive ? "active" : ""
                }`}
              >
                <span className="dashboard-nav-icon">
                  {menu.icon}
                </span>
                <span>{menu.label}</span>

                {isActive && (
                  <span className="dashboard-active-indicator"></span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="dashboard-sidebar-bottom">
          <p className="dashboard-menu-label">LAINNYA</p>

          <Link href="/" className="dashboard-nav-link">
            <span className="dashboard-nav-icon">↗</span>
            <span>Lihat Website</span>
          </Link>

          <button
            onClick={handleLogout}
            className="dashboard-logout"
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
          <div className="dashboard-topbar-heading">
            <span className="dashboard-breadcrumb">
              AKSARA BAWANA / MANAGEMENT
            </span>
            <h1>Dashboard</h1>
          </div>

          <div className="dashboard-user">
            <span className="dashboard-avatar">
              {(email.charAt(0) || "A").toUpperCase()}
            </span>
            <span className="dashboard-user-info">
              <strong>Administrator</strong>
              <small>{email}</small>
            </span>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="dashboard-welcome">
            <div className="dashboard-welcome-content">
              <span className="dashboard-welcome-label">
                AKSARA BAWANA CMS
              </span>

              <h2>Selamat datang kembali.</h2>

              <p>
                Semua yang kamu butuhkan untuk mengelola Aksara Bawana,
                tersedia dalam satu ruang kerja.
              </p>

              <Link
                href="/admin/content"
                className="dashboard-welcome-button"
              >
                Kelola Website <span>↗</span>
              </Link>
            </div>

            <div className="dashboard-welcome-art">
              <span>A.</span>
              <i></i>
              <i></i>
              <i></i>
            </div>
          </section>

          <section className="dashboard-overview">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-section-label">
                  OVERVIEW
                </span>
                <h2>Ringkasan Website</h2>
              </div>
              <span className="dashboard-overview-note">
                Data sistem
              </span>
            </div>

            <div className="dashboard-stat-grid">
              <article className="dashboard-stat-card">
                <div className="dashboard-stat-top">
                  <span className="dashboard-stat-icon red">▤</span>
                  <span className="dashboard-stat-caption">
                    PUBLIKASI
                  </span>
                </div>
                <strong>{stats.news}</strong>
                <span className="dashboard-stat-title">
                  Total Berita
                </span>
                <small>Artikel dalam sistem</small>
                <Link href="/admin/news" className="dashboard-stat-link">
                  Kelola berita <span>↗</span>
                </Link>
              </article>

              <article className="dashboard-stat-card">
                <div className="dashboard-stat-top">
                  <span className="dashboard-stat-icon orange">✉</span>
                  <span className="dashboard-stat-caption">
                    KOMUNIKASI
                  </span>
                </div>
                <strong>{stats.messages}</strong>
                <span className="dashboard-stat-title">
                  Pesan Masuk
                </span>
                <small>Pesan dari pengunjung</small>
                <Link
                  href="/admin/messages"
                  className="dashboard-stat-link"
                >
                  Lihat pesan <span>↗</span>
                </Link>
              </article>

              <article className="dashboard-stat-card">
                <div className="dashboard-stat-top">
                  <span className="dashboard-stat-icon dark">▧</span>
                  <span className="dashboard-stat-caption">
                    KEMITRAAN
                  </span>
                </div>
                <strong>{stats.partnerships}</strong>
                <span className="dashboard-stat-title">
                  Pengajuan Kerja Sama
                </span>
                <small>Total permohonan yang masuk</small>
                <Link
                  href="/admin/partnership"
                  className="dashboard-stat-link"
                >
                  Kelola pengajuan <span>↗</span>
                </Link>
              </article>

              <article className="dashboard-stat-card">
                <div className="dashboard-stat-top">
                  <span className="dashboard-stat-icon dark">✳</span>
                  <span className="dashboard-stat-caption">
                    EKOSISTEM
                  </span>
                </div>
                <strong>03</strong>
                <span className="dashboard-stat-title">
                  Unit Usaha
                </span>
                <small>Unit Aksara Bawana</small>
                <Link
                  href="/admin/content"
                  className="dashboard-stat-link"
                >
                  Atur unit usaha <span>↗</span>
                </Link>
              </article>
            </div>
          </section>

          <section className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <span className="dashboard-section-label">
                  MANAGEMENT CENTER
                </span>
                <h2>Apa yang ingin kamu kelola?</h2>
                <p>
                  Pilih area pengelolaan untuk mulai bekerja.
                </p>
              </div>
            </div>

            <div className="dashboard-quick-links">
              <Link
                href="/admin/news"
                className="dashboard-quick-link"
              >
                <span className="dashboard-quick-icon red">✎</span>
                <strong>Kelola Berita</strong>
                <small>
                  Buat, edit, dan publikasikan artikel berita.
                </small>
                <b>↗</b>
              </Link>

              <Link
                href="/admin/content"
                className="dashboard-quick-link"
              >
                <span className="dashboard-quick-icon orange">◫</span>
                <strong>Konten Website</strong>
                <small>
                  Atur profil, identitas, unit usaha, dan informasi.
                </small>
                <b>↗</b>
              </Link>

              <Link
                href="/admin/messages"
                className="dashboard-quick-link"
              >
                <span className="dashboard-quick-icon dark">✉</span>
                <strong>Pesan Pengunjung</strong>
                <small>
                  Periksa pesan, pertanyaan, dan komunikasi masuk.
                </small>
                <b>↗</b>
              </Link>

              <Link
                href="/admin/recruitment"
                className="dashboard-quick-link"
              >
                <span className="dashboard-quick-icon red">♙</span>
                <strong>Recruitment</strong>
                <small>
                  Kelola pendaftaran dan berkas calon anggota Aksara Bawana.
                </small>
                <b>↗</b>
              </Link>

              <Link
                href="/admin/partnership"
                className="dashboard-quick-link"
              >
                <span className="dashboard-quick-icon orange">▧</span>
                <strong>Pengajuan Kerja Sama</strong>
                <small>
                  Periksa permohonan, ubah status, dan cetak dokumen
                  pengajuan kerja sama.
                </small>
                <b>↗</b>
              </Link>

              <Link
                href="/admin/customer-service"
                className="dashboard-quick-link"
              >
                <span className="dashboard-quick-icon dark">◉</span>
                <strong>Customer Service</strong>
                <small>
                  Layani percakapan pengunjung melalui Live Chat.
                </small>
                <b>↗</b>
              </Link>
            </div>
          </section>

          <footer className="dashboard-footer">
            <span>© {new Date().getFullYear()} Aksara Bawana.</span>
            <span>Content Management System</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
