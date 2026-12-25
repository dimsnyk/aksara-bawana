
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function CustomerServiceWidget() {
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [token, setToken] = useState("");
  const [name, setName] = useState("");
  const [messages, setMessages] = useState([]);
  const [noticeMessages, setNoticeMessages] = useState([]);
  const [status, setStatus] = useState("ai");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  const getToken = useCallback(() => {
    let savedToken = localStorage.getItem("aksara_cs_token");

    if (!savedToken) {
      savedToken =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : "aksara-" + Date.now() + "-" + Math.random().toString(36).slice(2);

      localStorage.setItem("aksara_cs_token", savedToken);
    }

    return savedToken;
  }, []);

  const loadHistory = useCallback(async (currentToken, silent = false) => {
    if (!currentToken) return;
    if (!silent) setLoading(true);

    try {
      const response = await fetch(
        `/api/customer-service/history?token=${encodeURIComponent(currentToken)}`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Gagal memuat percakapan.");
      }

      if (result.conversation) {
        setMessages(result.messages || []);
        setStatus(result.conversation.status || "ai");
      } else {
        setMessages([]);
        setStatus("ai");
      }

      setError("");
    } catch (err) {
      if (!silent) setError(err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;

    const savedToken = getToken();
    setToken(savedToken);
    loadHistory(savedToken);
  }, [pathname, getToken, loadHistory]);

  useEffect(() => {
    if (pathname.startsWith("/admin") || !token) return;

    const interval = setInterval(() => {
      loadHistory(token, true);
    }, 3000);

    return () => clearInterval(interval);
  }, [pathname, token, loadHistory]);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, noticeMessages, open]);

  async function sendMessage(e) {
    e.preventDefault();

    const text = message.trim();
    if (!text || !token || sending) return;

    if (status === "closed") {
      setError(
        "Percakapan sudah ditutup. Mulai percakapan baru untuk mengirim pesan."
      );
      return;
    }

    setSending(true);
    setError("");
    setMessage("");
    setNoticeMessages([]);

    try {
      const response = await fetch("/api/customer-service/message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          name: name.trim() || "Pengunjung",
          message: text,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 503 && result.error) {
          await loadHistory(token, true);

          setNoticeMessages([
            {
              id: `notice-${Date.now()}`,
              sender: "ai",
              message: result.error,
              created_at: new Date().toISOString(),
            },
          ]);

          return;
        }

        throw new Error(result.error || "Pesan gagal dikirim.");
      }

      if (result.status) {
        setStatus(result.status);
      }

      await loadHistory(token, true);
    } catch (err) {
      setMessage(text);
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  function startNewConversation() {
    const newToken =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : "aksara-" + Date.now() + "-" + Math.random().toString(36).slice(2);

    localStorage.setItem("aksara_cs_token", newToken);

    setToken(newToken);
    setMessages([]);
    setNoticeMessages([]);
    setStatus("ai");
    setMessage("");
    setError("");
    setName("");
  }

  const statusText = {
    ai: "AI Assistant siap membantu",
    waiting: "Menunggu Customer Service",
    human: "Sedang dilayani Customer Service",
    closed: "Percakapan telah ditutup",
  };

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <button
        type="button"
        className="cs-launcher"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Tutup Customer Service" : "Buka Customer Service"}
      >
        {open ? (
          <span className="cs-launcher-close">×</span>
        ) : (
          <svg
            className="cs-phone-icon"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M7.2 3.5H4.8C4.08 3.5 3.5 4.08 3.5 4.8C3.5 13.46 10.54 20.5 19.2 20.5C19.92 20.5 20.5 19.92 20.5 19.2V16.8C20.5 16.08 19.92 15.5 19.2 15.5L15.8 15.1C15.25 15.03 14.7 15.22 14.31 15.61L12.1 17.82C9.48 16.49 7.51 14.52 6.18 11.9L8.39 9.69C8.78 9.3 8.97 8.75 8.9 8.2L8.5 4.8C8.5 4.08 7.92 3.5 7.2 3.5Z"
              fill="currentColor"
            />
          </svg>
        )}
        {!open && <span className="cs-launcher-label">Butuh bantuan?</span>}
      </button>

      {open && (
        <section className="cs-widget">
          <header className="cs-widget-header">
            <div className="cs-widget-brand">
              <div className="cs-widget-avatar">A.</div>
              <div>
                <strong>AKSARA BAWANA</strong>
                <small>{statusText[status] || statusText.ai}</small>
              </div>
            </div>

            <button
              type="button"
              className="cs-close"
              onClick={() => setOpen(false)}
              aria-label="Tutup chat"
            >
              ×
            </button>
          </header>

          <div className="cs-widget-messages">
            <div className="cs-welcome">
              <strong>Halo! Selamat datang di Aksara Bawana.</strong>
              <p>
                Ada yang ingin kamu tanyakan tentang layanan, publikasi,
                atau informasi Aksara Bawana?
              </p>
            </div>

            {loading && messages.length === 0 && (
              <div className="cs-loading">Memuat percakapan...</div>
            )}

            {messages.map((item) => (
              <div
                key={item.id}
                className={`cs-message-row ${
                  item.sender === "visitor" ? "visitor" : "support"
                }`}
              >
                <div className={`cs-message-bubble ${item.sender}`}>
                  {item.message}
                  <small>
                    {new Date(item.created_at).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </small>
                </div>
              </div>
            ))}

            {noticeMessages.map((item) => (
              <div className="cs-message-row support" key={item.id}>
                <div className="cs-message-bubble ai">
                  {item.message}
                  <small>
                    {new Date(item.created_at).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </small>
                </div>
              </div>
            ))}

            {status === "waiting" && (
              <div className="cs-system-note">
                Pesanmu sudah diteruskan. Customer Service kami akan
                membantu melalui percakapan ini.
              </div>
            )}

            {status === "human" && (
              <div className="cs-system-note">
                Kamu sedang terhubung dengan Customer Service Aksara Bawana.
              </div>
            )}

            {status === "closed" && (
              <div className="cs-system-note">
                Percakapan ini telah ditutup.
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {error && <div className="cs-error">{error}</div>}

          {status === "closed" ? (
            <div className="cs-new-chat">
              <button type="button" onClick={startNewConversation}>
                Mulai Percakapan Baru
              </button>
            </div>
          ) : (
            <form className="cs-widget-form" onSubmit={sendMessage}>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama (opsional)"
                maxLength={100}
                className="cs-name-input"
              />

              <div className="cs-message-input-row">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tulis pesan..."
                  maxLength={5000}
                  disabled={sending}
                />

                <button
                  type="submit"
                  disabled={sending || !message.trim()}
                  aria-label="Kirim pesan"
                >
                  {sending ? "..." : "➤"}
                </button>
              </div>

              <small className="cs-widget-footer">
                Customer Service Aksara Bawana
              </small>
            </form>
          )}
        </section>
      )}

      <style jsx>{`
        .cs-launcher {
          position: fixed;
          right: 24px;
          bottom: 24px;
          z-index: 9998;
          width: 58px;
          height: 58px;
          border: none;
          border-radius: 50%;
          background: #96394d;
          color: white;
          cursor: pointer;
          box-shadow: 0 6px 25px rgba(0, 0, 0, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cs-phone-icon {
          width: 27px;
          height: 27px;
          display: block;
        }

        .cs-launcher-close {
          font-size: 30px;
          line-height: 1;
        }

        .cs-launcher-label {
          position: absolute;
          right: 68px;
          white-space: nowrap;
          background: #fff;
          color: #333;
          font-size: 12px;
          font-weight: 700;
          padding: 10px 13px;
          border-radius: 20px;
          box-shadow: 0 3px 15px rgba(0, 0, 0, 0.1);
        }

        .cs-widget {
          position: fixed;
          right: 24px;
          bottom: 94px;
          z-index: 9999;
          width: 370px;
          max-width: calc(100vw - 30px);
          height: 540px;
          max-height: calc(100vh - 125px);
          background: #fff;
          border-radius: 15px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 10px 45px rgba(0, 0, 0, 0.2);
          border: 1px solid #eee;
          font-family: Arial, sans-serif;
        }

        .cs-widget-header {
          padding: 17px;
          background: #28171d;
          color: #fff;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .cs-widget-brand {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .cs-widget-brand strong {
          display: block;
          font-size: 12px;
          letter-spacing: 1px;
        }

        .cs-widget-brand small {
          display: block;
          margin-top: 5px;
          color: #d7bfc5;
          font-size: 11px;
        }

        .cs-widget-avatar {
          width: 39px;
          height: 39px;
          border-radius: 50%;
          background: #96394d;
          display: grid;
          place-items: center;
          font-weight: 800;
        }

        .cs-close {
          border: none;
          background: transparent;
          color: white;
          font-size: 25px;
          cursor: pointer;
        }

        .cs-widget-messages {
          flex: 1;
          overflow-y: auto;
          padding: 17px;
          background: #faf8f8;
          display: flex;
          flex-direction: column;
          gap: 13px;
        }

        .cs-welcome {
          background: #fff;
          border: 1px solid #eee;
          padding: 14px;
          border-radius: 11px;
          font-size: 13px;
          line-height: 1.5;
        }

        .cs-welcome strong {
          color: #8f3449;
        }

        .cs-welcome p {
          margin: 7px 0 0;
          color: #666;
        }

        .cs-message-row {
          display: flex;
        }

        .cs-message-row.visitor {
          justify-content: flex-end;
        }

        .cs-message-bubble {
          max-width: 85%;
          padding: 11px 13px;
          border-radius: 12px;
          font-size: 13px;
          line-height: 1.5;
          overflow-wrap: anywhere;
          white-space: pre-wrap;
        }

        .cs-message-bubble.visitor {
          background: #96394d;
          color: #fff;
          border-bottom-right-radius: 3px;
        }

        .cs-message-bubble.ai,
        .cs-message-bubble.admin {
          background: #fff;
          color: #333;
          border: 1px solid #eee;
          border-bottom-left-radius: 3px;
        }

        .cs-message-bubble small {
          display: block;
          font-size: 9px;
          opacity: 0.65;
          text-align: right;
          margin-top: 5px;
        }

        .cs-system-note {
          background: #f2e9eb;
          color: #743344;
          padding: 11px;
          border-radius: 8px;
          font-size: 11px;
          line-height: 1.5;
        }

        .cs-loading {
          color: #888;
          font-size: 12px;
          text-align: center;
        }

        .cs-error {
          padding: 9px 14px;
          color: #a12d35;
          background: #fff0f0;
          font-size: 11px;
        }

        .cs-widget-form {
          padding: 12px;
          border-top: 1px solid #eee;
          background: #fff;
        }

        .cs-name-input,
        .cs-message-input-row input {
          box-sizing: border-box;
          width: 100%;
          border: 1px solid #e5e1e2;
          border-radius: 8px;
          padding: 11px;
          outline: none;
          font-size: 12px;
        }

        .cs-name-input {
          margin-bottom: 8px;
        }

        .cs-message-input-row {
          display: flex;
          gap: 7px;
        }

        .cs-message-input-row button,
        .cs-new-chat button {
          border: none;
          border-radius: 8px;
          background: #96394d;
          color: white;
          padding: 0 16px;
          cursor: pointer;
          font-weight: 700;
        }

        .cs-message-input-row button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .cs-widget-footer {
          display: block;
          text-align: center;
          margin-top: 9px;
          color: #aaa;
          font-size: 10px;
        }

        .cs-new-chat {
          padding: 15px;
          text-align: center;
        }

        .cs-new-chat button {
          padding: 12px 18px;
        }

        @media (max-width: 480px) {
          .cs-launcher {
            right: 16px;
            bottom: 16px;
          }

          .cs-widget {
            right: 10px;
            bottom: 84px;
            width: calc(100vw - 20px);
            height: min(540px, calc(100vh - 105px));
          }
        }
      `}</style>
    </>
  );
}
