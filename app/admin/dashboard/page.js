
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const menus = [
  { icon: "▦", title: "Dashboard", desc: "Ringkasan website", active: true },
  { icon: "▤", title: "Berita", desc: "Kelola publikasi" },
  { icon: "◈", title: "Profil Website", desc: "Informasi Aksara Bawana" },
  { icon: "✳", title: "Unit Usaha", desc: "Kelola layanan" },
  { icon: "✉", title: "Pesan Masuk", desc: "Pesan pengunjung" },
];

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin");
        return;
      }

      setUser(user);
      setChecking(false);
    }

    checkUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_OUT" || !session) {
          router.replace("/admin");
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin");
  }

  if (checking) {
    return <div className="dashboard-loading">Memeriksa akses administrator...</div>;
  }

  return (
    <main className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <a href="/" className="dashboard-brand">
          <span>A.</span>
          <div>AKSARA <b>BAWANA</b><small>ADMINISTRATION</small></div>
        </a>

        <div className="sidebar-label">MENU UTAMA</div>

        {menus.map((menu) => (
          <a
            key={menu.title}
            href={menu.title === "Dashboard" ? "/admin/dashboard" : "#"}
            className={`dashboard-menu ${menu.active ? "active" : ""}`}
          >
            <span className="menu-icon">{menu.icon}</span>
            <span>{menu.title}<small>{menu.desc}</small></span>
          </a>
        ))}

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>Administrator<small>{user?.email}</small></div>
          </div>
          <button onClick={logout} className="logout-button">
            ↗ Keluar dari Dashboard
          </button>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="dashboard-breadcrumb">AKSARA BAWANA / ADMIN</span>
            <h1>Dashboard Overview</h1>
          </div>
          <a href="/" className="view-website">Lihat Website ↗</a>
        </header>

        <div className="dashboard-welcome">
          <div>
            <span>ADMINISTRATOR PANEL</span>
            <h2>Selamat datang kembali.</h2>
            <p>Kelola seluruh informasi dan aktivitas Aksara Bawana dari satu tempat.</p>
          </div>
          <div className="welcome-symbol">✳</div>
        </div>

        <div className="dashboard-section-heading">
          <div>
            <span>OVERVIEW</span>
            <h2>Ringkasan Website</h2>
          </div>
          <span className="system-status">● Sistem aktif</span>
        </div>

        <div className="dashboard-stats">
          <article>
            <span>▤</span>
            <p>Total Berita</p>
            <h3>0</h3>
            <small>Publikasi website</small>
          </article>
          <article>
            <span>✉</span>
            <p>Pesan Masuk</p>
            <h3>0</h3>
            <small>Pesan pengunjung</small>
          </article>
          <article>
            <span>◈</span>
            <p>Unit Usaha</p>
            <h3>3</h3>
            <small>Unit terdaftar</small>
          </article>
        </div>

        <div className="dashboard-section-heading quick-heading">
          <div>
            <span>QUICK ACCESS</span>
            <h2>Akses Cepat</h2>
          </div>
        </div>

        <div className="quick-access">
          <a href="#" className="quick-card">
            <span>▤</span>
            <h3>Kelola Berita</h3>
            <p>Tambah dan perbarui publikasi.</p>
            <b>↗</b>
          </a>
          <a href="#" className="quick-card">
            <span>◈</span>
            <h3>Edit Profil</h3>
            <p>Perbarui informasi website.</p>
            <b>↗</b>
          </a>
          <a href="#" className="quick-card">
            <span>✉</span>
            <h3>Pesan Masuk</h3>
            <p>Lihat pesan dari pengunjung.</p>
            <b>↗</b>
          </a>
        </div>

        <footer className="dashboard-footer">
          © {new Date().getFullYear()} Aksara Bawana Administration.
        </footer>
      </section>
    </main>
  );
}
