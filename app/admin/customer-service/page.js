
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f5f6",
    color: "#252525",
    fontFamily: "Arial, sans-serif",
    display: "flex",
  },
  sidebar: {
    width: 250,
    minWidth: 250,
    background: "#24151a",
    color: "#fff",
    padding: 24,
    display: "flex",
    flexDirection: "column",
  },
  brand: {
    color: "#fff",
    textDecoration: "none",
    fontWeight: 800,
    letterSpacing: 1,
    fontSize: 15,
    marginBottom: 36,
  },
  menu: {
    display: "block",
    color: "#d4c9cc",
    textDecoration: "none",
    padding: "13px 14px",
    borderRadius: 8,
    marginBottom: 7,
    fontSize: 14,
  },
  active: {
    background: "#a33c50",
    color: "#fff",
  },
  main: {
    flex: 1,
    minWidth: 0,
    padding: 30,
  },
  heading: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    marginBottom: 24,
    flexWrap: "wrap",
  },
  panel: {
    background: "#fff",
    border: "1px solid #e9e6e7",
    borderRadius: 12,
    overflow: "hidden",
  },
  chatLayout: {
    display: "grid",
    gridTemplateColumns: "320px minmax(0, 1fr)",
    minHeight: 620,
  },
  conversationList: {
    borderRight: "1px solid #eee",
    minWidth: 0,
  },
  listHeader: {
    padding: 18,
    borderBottom: "1px solid #eee",
  },
  conversation: {
    width: "100%",
    display: "block",
    textAlign: "left",
    padding: 17,
    border: 0,
    borderBottom: "1px solid #f0eeee",
    background: "#fff",
    cursor: "pointer",
    color: "#252525",
  },
  selected: {
    background: "#fbf0f2",
    borderLeft: "3px solid #a33c50",
  },
  chatArea: {
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    minHeight: 620,
  },
  chatHeader: {
    padding: 18,
    borderBottom: "1px solid #eee",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  messages: {
    flex: 1,
    padding: 22,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    background: "#faf9f9",
    minHeight: 380,
    maxHeight: 540,
  },
  bubble: {
    maxWidth: "75%",
    padding: "12px 15px",
    borderRadius: 12,
    lineHeight: 1.5,
    fontSize: 14,
    overflowWrap: "anywhere",
    whiteSpace: "pre-wrap",
  },
  inputArea: {
    display: "flex",
    gap: 10,
    padding: 16,
    borderTop: "1px solid #eee",
  },
  input: {
    flex: 1,
    minWidth: 0,
    padding: 13,
    border: "1px solid #ddd",
    borderRadius: 8,
    fontSize: 14,
  },
  button: {
    border: 0,
    borderRadius: 8,
    padding: "11px 16px",
    background: "#9e394e",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
  secondary: {
    border: "1px solid #ddd",
    borderRadius: 8,
    padding: "9px 12px",
    background: "#fff",
    color: "#444",
    cursor: "pointer",
    fontSize: 12,
  },
};

function formatTime(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusLabel(status) {
  const labels = {
    ai: "Dilayani AI",
    waiting: "Menunggu CS",
    human: "Dilayani Admin",
    closed: "Ditutup",
  };

  return labels[status] || status;
}

export default function CustomerServicePage() {
  const router = useRouter();
  const bottomRef = useRef(null);

  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const selectedConversation =
    conversations.find((item) => item.id === selectedId) || null;

  const loadConversations = useCallback(async () => {
    const { data, error } = await supabase
      .from("cs_conversations")
      .select("*")
      .order("last_activity_at", { ascending: false });

    if (error) {
      setError("Gagal memuat percakapan: " + error.message);
      return;
    }

    setConversations(data || []);
  }, []);

  const loadMessages = useCallback(async (conversationId) => {
    if (!conversationId) {
      setMessages([]);
      return;
    }

    setMessagesLoading(true);

    const { data, error } = await supabase
      .from("cs_messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    if (error) {
      setError("Gagal memuat pesan: " + error.message);
    } else {
      setMessages(data || []);
    }

    setMessagesLoading(false);
  }, []);

  useEffect(() => {
    async function initialize() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/admin");
        return;
      }

      setUser(data.user);

      await loadConversations();
      setLoading(false);
    }

    initialize();
  }, [router, loadConversations]);

  useEffect(() => {
    const channel = supabase
      .channel("admin-cs-conversations")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "cs_conversations",
        },
        () => {
          loadConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadConversations]);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }

    loadMessages(selectedId);

    const channel = supabase
      .channel("admin-cs-messages-" + selectedId)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "cs_messages",
          filter: "conversation_id=eq." + selectedId,
        },
        (payload) => {
          setMessages((current) => {
            if (current.some((item) => item.id === payload.new.id)) {
              return current;
            }

            return [...current, payload.new];
          });

          loadConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedId, loadMessages, loadConversations]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(e) {
    e.preventDefault();

    const text = message.trim();

    if (!text || !selectedConversation || sending) return;

    if (selectedConversation.status === "closed") {
      setError("Percakapan ini sudah ditutup.");
      return;
    }

    setSending(true);
    setError("");

    const { error: insertError } = await supabase
      .from("cs_messages")
      .insert({
        conversation_id: selectedConversation.id,
        sender: "admin",
        message: text,
      });

    if (insertError) {
      setError("Pesan gagal dikirim: " + insertError.message);
      setSending(false);
      return;
    }

    const { error: updateError } = await supabase
      .from("cs_conversations")
      .update({
        status: "human",
        assigned_to: user.id,
      })
      .eq("id", selectedConversation.id);

    if (updateError) {
      setError("Pesan terkirim, tetapi status percakapan gagal diperbarui.");
    }

    setMessage("");
    await loadMessages(selectedConversation.id);
    await loadConversations();
    setSending(false);
  }

  async function updateStatus(status) {
    if (!selectedConversation) return;

    setError("");

    const updates = {
      status,
      assigned_to: status === "human" ? user.id : null,
    };

    const { error } = await supabase
      .from("cs_conversations")
      .update(updates)
      .eq("id", selectedConversation.id);

    if (error) {
      setError("Gagal mengubah status: " + error.message);
      return;
    }

    await loadConversations();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin");
  }

  if (loading) {
    return (
      <div style={{ padding: 40, fontFamily: "Arial" }}>
        Memuat Customer Service...
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <Link href="/" style={styles.brand}>
          <span style={{ fontSize: 25 }}>A.</span>
          <br />
          AKSARA BAWANA
          <div style={{ fontSize: 10, color: "#c8aeb5", marginTop: 5 }}>
            CONTENT MANAGEMENT
          </div>
        </Link>

        <p style={{ color: "#b9a8ad", fontSize: 11, letterSpacing: 2 }}>
          WORKSPACE
        </p>

        {[
          ["⌂", "Dashboard", "/admin/dashboard"],
          ["▤", "Kelola Berita", "/admin/news"],
          ["◫", "Konten Website", "/admin/content"],
          ["✉", "Pesan Masuk", "/admin/messages"],
          ["◉", "Customer Service", "/admin/customer-service"],
        ].map(([icon, label, href]) => (
          <Link
            key={href}
            href={href}
            style={{
              ...styles.menu,
              ...(href === "/admin/customer-service" ? styles.active : {}),
            }}
          >
            <span style={{ marginRight: 12 }}>{icon}</span>
            {label}
          </Link>
        ))}

        <div style={{ marginTop: "auto" }}>
          <Link href="/" style={styles.menu}>
            ↗ Lihat Website
          </Link>

          <button
            onClick={handleLogout}
            style={{
              ...styles.menu,
              background: "transparent",
              border: 0,
              cursor: "pointer",
              width: "100%",
              textAlign: "left",
            }}
          >
            ⇥ Keluar dari Admin
          </button>
        </div>
      </aside>

      <main style={styles.main}>
        <div style={styles.heading}>
          <div>
            <div style={{ color: "#9e394e", fontSize: 11, letterSpacing: 2 }}>
              AKSARA BAWANA / COMMUNICATION
            </div>
            <h1 style={{ margin: "9px 0", fontSize: 28 }}>
              Customer Service
            </h1>
            <p style={{ color: "#777", margin: 0, fontSize: 14 }}>
              Kelola percakapan pengunjung dan tangani permintaan bantuan.
            </p>
          </div>

          <button style={styles.secondary} onClick={loadConversations}>
            ↻ Perbarui
          </button>
        </div>

        {error && (
          <div
            style={{
              background: "#fff0f0",
              color: "#a12d35",
              padding: 13,
              borderRadius: 8,
              marginBottom: 16,
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        <section style={styles.panel}>
          <div className="cs-admin-layout" style={styles.chatLayout}>
            <div style={styles.conversationList}>
              <div style={styles.listHeader}>
                <strong>Daftar Percakapan</strong>
                <div style={{ color: "#888", fontSize: 12, marginTop: 6 }}>
                  {conversations.length} percakapan aktif
                </div>
              </div>

              {conversations.length === 0 && (
                <p style={{ padding: 18, color: "#888", fontSize: 13 }}>
                  Belum ada percakapan masuk.
                </p>
              )}

              {conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  onClick={() => {
                    setSelectedId(conversation.id);
                    setError("");
                  }}
                  style={{
                    ...styles.conversation,
                    ...(selectedId === conversation.id ? styles.selected : {}),
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <strong style={{ fontSize: 14 }}>
                      {conversation.visitor_name || "Pengunjung"}
                    </strong>
                    <span style={{ fontSize: 10, color: "#999" }}>
                      {formatTime(conversation.last_activity_at)}
                    </span>
                  </div>

                  <div
                    style={{
                      marginTop: 8,
                      fontSize: 11,
                      color:
                        conversation.status === "waiting"
                          ? "#b46b16"
                          : conversation.status === "closed"
                            ? "#888"
                            : "#39845b",
                    }}
                  >
                    ● {statusLabel(conversation.status)}
                  </div>
                </button>
              ))}
            </div>

            <div style={styles.chatArea}>
              {!selectedConversation ? (
                <div
                  style={{
                    flex: 1,
                    display: "grid",
                    placeItems: "center",
                    padding: 30,
                    textAlign: "center",
                    color: "#888",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 42, marginBottom: 12 }}>✉</div>
                    <strong style={{ color: "#444" }}>
                      Pilih percakapan
                    </strong>
                    <p style={{ fontSize: 13 }}>
                      Pilih pengunjung di sebelah kiri untuk melihat pesan.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div style={styles.chatHeader}>
                    <div>
                      <strong>
                        {selectedConversation.visitor_name || "Pengunjung"}
                      </strong>
                      <div style={{ fontSize: 12, color: "#888", marginTop: 5 }}>
                        {statusLabel(selectedConversation.status)}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                      {selectedConversation.status !== "human" &&
                        selectedConversation.status !== "closed" && (
                          <button
                            style={styles.secondary}
                            onClick={() => updateStatus("human")}
                          >
                            Ambil Alih
                          </button>
                        )}

                      {selectedConversation.status !== "closed" && (
                        <button
                          style={styles.secondary}
                          onClick={() => updateStatus("closed")}
                        >
                          Tutup Chat
                        </button>
                      )}
                    </div>
                  </div>

                  <div style={styles.messages}>
                    {messagesLoading && (
                      <p style={{ color: "#888", fontSize: 13 }}>
                        Memuat pesan...
                      </p>
                    )}

                    {!messagesLoading && messages.length === 0 && (
                      <p style={{ color: "#888", fontSize: 13 }}>
                        Belum ada pesan.
                      </p>
                    )}

                    {messages.map((item) => {
                      const isAdmin = item.sender === "admin";
                      const isAI = item.sender === "ai";

                      return (
                        <div
                          key={item.id}
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: isAdmin ? "flex-end" : "flex-start",
                          }}
                        >
                          <span
                            style={{
                              fontSize: 11,
                              color: "#888",
                              marginBottom: 5,
                            }}
                          >
                            {isAdmin ? "Admin" : isAI ? "AI Assistant" : "Pengunjung"}
                            {" · "}
                            {formatTime(item.created_at)}
                          </span>

                          <div
                            style={{
                              ...styles.bubble,
                              background: isAdmin
                                ? "#9e394e"
                                : isAI
                                  ? "#eee9eb"
                                  : "#fff",
                              color: isAdmin ? "#fff" : "#333",
                              border: isAdmin ? "none" : "1px solid #eee",
                            }}
                          >
                            {item.message}
                          </div>
                        </div>
                      );
                    })}

                    <div ref={bottomRef} />
                  </div>

                  {selectedConversation.status === "closed" ? (
                    <div style={{ padding: 18, textAlign: "center" }}>
                      <p style={{ color: "#888", fontSize: 13 }}>
                        Percakapan ini sudah ditutup.
                      </p>
                      <button
                        style={styles.button}
                        onClick={() => updateStatus("human")}
                      >
                        Buka Kembali
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={sendMessage} style={styles.inputArea}>
                      <input
                        style={styles.input}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tulis balasan untuk pengunjung..."
                        maxLength={5000}
                      />
                      <button
                        type="submit"
                        style={{
                          ...styles.button,
                          opacity: sending || !message.trim() ? 0.6 : 1,
                        }}
                        disabled={sending || !message.trim()}
                      >
                        {sending ? "Mengirim..." : "Kirim"}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        <p style={{ color: "#999", fontSize: 12, marginTop: 15 }}>
          Percakapan akan terhapus otomatis 2 jam setelah aktivitas terakhir.
        </p>
      </main>

      <style jsx>{`
        @media (max-width: 850px) {
          div[style*="min-height: 100vh"] {
            flex-direction: column;
          }

          aside {
            width: auto !important;
            min-width: 0 !important;
          }

          main {
            padding: 16px !important;
          }

          .cs-admin-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
