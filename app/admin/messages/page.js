
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function MessagesPage() {
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadMessages() {
      const { data: authData } = await supabase.auth.getUser();

      if (!authData.user) {
        router.replace("/admin");
        return;
      }

      const { data, error } = await supabase
        .from("inquiries")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setError("Pesan gagal dimuat: " + error.message);
      } else {
        setMessages(data || []);
      }

      setLoading(false);
    }

    loadMessages();
  }, [router]);

  const filteredMessages = messages.filter((item) =>
    [
      item.name,
      item.email,
      item.subject,
      item.organization,
      item.message,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function formatDate(value) {
    if (!value) return "-";

    return new Date(value).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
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
          <Link href="/admin/content">✳ Konten Website</Link>
          <Link href="/admin/messages" className="active">
            ✉ Pesan Masuk
          </Link>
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
            <span className="dashboard-breadcrumb">ADMIN / MESSAGES</span>
            <h1>Pesan Masuk</h1>
          </div>
          <span className="dashboard-admin-label">Administrator</span>
        </header>

        <div className="news-intro">
          <div>
            <h2>Komunikasi Pengunjung</h2>
            <p>
              Lihat pertanyaan, permintaan kerja sama, dan pesan yang
              dikirimkan melalui website Aksara Bawana.
            </p>
          </div>
          <button
            className="news-add-button"
            onClick={() => window.location.reload()}
          >
            ↻ Muat Ulang
          </button>
        </div>

        {error && <div className="news-error">{error}</div>}

        <div className="messages-toolbar">
          <input
            type="search"
            placeholder="Cari nama, email, atau subjek pesan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span>{filteredMessages.length} pesan ditemukan</span>
        </div>

        {loading ? (
          <div className="news-empty">Memuat pesan...</div>
        ) : filteredMessages.length === 0 ? (
          <div className="news-empty">
            <div className="messages-empty-icon">✉</div>
            <h3>Belum Ada Pesan</h3>
            <p>
              {search
                ? "Tidak ada pesan yang cocok dengan pencarian."
                : "Pesan dari pengunjung akan muncul di halaman ini."}
            </p>
          </div>
        ) : (
          <div className="news-table-wrap">
            <table className="news-table">
              <thead>
                <tr>
                  <th>Pengirim</th>
                  <th>Subjek</th>
                  <th>Jenis</th>
                  <th>Tanggal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredMessages.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name || "Tanpa nama"}</strong>
                      <small>{item.email || "-"}</small>
                    </td>
                    <td>{item.subject || "Tanpa subjek"}</td>
                    <td>
                      <span className="news-status">
                        {item.kind || "Umum"}
                      </span>
                    </td>
                    <td>{formatDate(item.created_at)}</td>
                    <td>
                      <button
                        className="messages-view-button"
                        onClick={() => setSelected(item)}
                      >
                        Lihat Pesan ↗
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected && (
        <div
          className="messages-modal-overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="messages-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="messages-modal-header">
              <div>
                <span className="dashboard-breadcrumb">
                  DETAIL PESAN MASUK
                </span>
                <h2>{selected.subject || "Tanpa subjek"}</h2>
              </div>
              <button
                className="news-close-button"
                onClick={() => setSelected(null)}
              >
                ✕
              </button>
            </div>

            <div className="messages-detail">
              <p><strong>Nama:</strong> {selected.name || "-"}</p>
              <p><strong>Email:</strong> {selected.email || "-"}</p>
              <p><strong>Telepon:</strong> {selected.phone || "-"}</p>
              <p>
                <strong>Organisasi:</strong>{" "}
                {selected.organization || "-"}
              </p>
              <p><strong>Jenis pesan:</strong> {selected.kind || "-"}</p>
              <p><strong>Diterima:</strong> {formatDate(selected.created_at)}</p>
              <div className="messages-message-body">
                <strong>Isi Pesan</strong>
                <p>{selected.message || "Tidak ada isi pesan."}</p>
              </div>
            </div>

            <div className="messages-modal-actions">
              {selected.email && (
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(
                    "Re: " + (selected.subject || "Pesan Aksara Bawana")
                  )}`}
                  className="news-save-button"
                >
                  Balas melalui Email ↗
                </a>
              )}
              <button
                className="news-cancel-button"
                onClick={() => setSelected(null)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
