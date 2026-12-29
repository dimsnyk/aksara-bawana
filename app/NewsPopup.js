
"use client";

import { useEffect, useState } from "react";

function formatDate(value) {
  if (!value) return "";

  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function NewsPopup({ item, variant = "default" }) {
  const [open, setOpen] = useState(false);
  const featured = variant === "featured";

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <article
        className={`hot-news-card ${
          featured ? "hot-news-card-featured" : "hot-news-card-compact"
        }`}
      >
        <div className="hot-news-image">
          {item.cover_image ? (
            <img src={item.cover_image} alt={item.title} loading="lazy" />
          ) : (
            <div className="hot-news-placeholder">
              <span>AB</span>
              <small>AKSARA BAWANA MEDIA</small>
            </div>
          )}

          <span
            className="hot-news-image-category"
            title={item.category || "Berita"}
          >
            {item.category || "Berita"}
          </span>
        </div>

        <div className="hot-news-card-content">
          <div className="hot-news-meta">
            <span>{formatDate(item.published_at || item.created_at)}</span>
          </div>

          <h3>{item.title}</h3>

          <p>
            {item.excerpt ||
              "Baca informasi dan cerita terbaru dari Aksara Bawana."}
          </p>

          <div className="hot-news-card-footer">
            <span className="hot-news-author">
              {item.author || "Redaksi Aksara Bawana"}
            </span>

            <button
              type="button"
              className="hot-news-read-more"
              onClick={() => setOpen(true)}
            >
              Baca berita <span>↗</span>
            </button>
          </div>
        </div>
      </article>

      {open && (
        <div
          className="news-fullscreen-overlay"
          onClick={() => setOpen(false)}
        >
          <article
            className="news-fullscreen-modal"
            role="dialog"
            aria-modal="true"
            aria-label={item.title}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="news-fullscreen-close"
              onClick={() => setOpen(false)}
              aria-label="Tutup berita"
            >
              ×
            </button>

            <div className="news-fullscreen-scroll">
              {item.cover_image && (
                <div className="news-fullscreen-image">
                  <img src={item.cover_image} alt={item.title} />
                </div>
              )}

              <div className="news-fullscreen-content">
                <div className="news-fullscreen-meta">
                  <span>{item.category || "Berita"}</span>
                  <span>
                    {formatDate(item.published_at || item.created_at)}
                  </span>
                </div>

                <h2>{item.title}</h2>

                <div className="news-fullscreen-author">
                  Oleh {item.author || "Redaksi Aksara Bawana"}
                </div>

                <div className="news-fullscreen-body">
                  {item.body ||
                    item.excerpt ||
                    "Isi berita belum tersedia."}
                </div>

                <div className="news-fullscreen-footer">
                  AKSARA BAWANA — Setiap Gagasan Punya Ruang
                </div>
              </div>
            </div>
          </article>
        </div>
      )}

      <style jsx>{`
        .news-fullscreen-overlay {
          position: fixed !important;
          inset: 0 !important;
          z-index: 999999 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 20px !important;
          box-sizing: border-box !important;
          background: rgba(15, 10, 11, 0.82) !important;
          backdrop-filter: blur(8px);
          cursor: pointer;
          animation: newsOverlayIn 0.2s ease;
        }

        .news-fullscreen-modal {
          position: relative !important;
          display: flex !important;
          flex-direction: column !important;
          width: min(100%, 1050px) !important;
          height: calc(100vh - 40px) !important;
          height: calc(100dvh - 40px) !important;
          max-height: 950px !important;
          min-height: 0 !important;
          overflow: hidden !important;
          border-radius: 16px !important;
          background: #fff !important;
          color: #241d1d;
          box-shadow: 0 25px 90px rgba(0, 0, 0, 0.4);
          cursor: default;
          animation: newsModalIn 0.25s ease;
        }

        .news-fullscreen-close {
          position: absolute !important;
          top: 16px !important;
          right: 16px !important;
          z-index: 20 !important;
          display: grid !important;
          place-items: center !important;
          width: 43px !important;
          height: 43px !important;
          padding: 0 !important;
          border: 1px solid rgba(255, 255, 255, 0.5) !important;
          border-radius: 50% !important;
          background: #702631 !important;
          color: white !important;
          font-size: 29px !important;
          line-height: 1 !important;
          cursor: pointer !important;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
          transition: 0.2s ease;
        }

        .news-fullscreen-close:hover {
          background: #4d1821 !important;
          transform: scale(1.08);
        }

        .news-fullscreen-scroll {
          flex: 1 1 auto !important;
          min-height: 0 !important;
          width: 100% !important;
          overflow-x: hidden !important;
          overflow-y: auto !important;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          scrollbar-color: #a77b3d #f1ece5;
        }

        .news-fullscreen-scroll::-webkit-scrollbar {
          width: 7px;
        }

        .news-fullscreen-scroll::-webkit-scrollbar-thumb {
          border-radius: 10px;
          background: #a77b3d;
        }

        .news-fullscreen-image {
          width: 100%;
          max-height: 430px;
          overflow: hidden;
          background: #f5f0e9;
        }

        .news-fullscreen-image img {
          display: block;
          width: 100%;
          max-height: 430px;
          object-fit: contain;
          object-position: center;
        }

        .news-fullscreen-content {
          max-width: 850px;
          margin: 0 auto;
          padding: 38px 45px 45px;
          overflow-wrap: anywhere;
        }

        .news-fullscreen-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 20px;
          color: #8a7770;
          font-size: 12px;
        }

        .news-fullscreen-meta span:first-child {
          padding: 7px 12px;
          border-radius: 4px;
          background: #702631;
          color: white;
          font-weight: 800;
          text-transform: uppercase;
        }

        .news-fullscreen-content h2 {
          margin: 0 0 18px;
          color: #291d1e;
          font-size: clamp(27px, 4vw, 42px);
          font-weight: 800;
          line-height: 1.25;
        }

        .news-fullscreen-author {
          margin-bottom: 25px;
          padding-bottom: 18px;
          border-bottom: 1px solid #eee6de;
          color: #8a7770;
          font-size: 13px;
        }

        .news-fullscreen-body {
          color: #453b38;
          font-size: 15px;
          line-height: 1.95;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .news-fullscreen-footer {
          margin-top: 40px;
          padding-top: 15px;
          border-top: 1px solid #e8ded4;
          color: #702631;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
          text-align: center;
        }

        @keyframes newsOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes newsModalIn {
          from {
            opacity: 0;
            transform: translateY(15px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (max-width: 650px) {
          .news-fullscreen-overlay {
            padding: 8px !important;
          }

          .news-fullscreen-modal {
            width: 100% !important;
            height: calc(100vh - 16px) !important;
            height: calc(100dvh - 16px) !important;
            border-radius: 12px !important;
          }

          .news-fullscreen-close {
            top: 10px !important;
            right: 10px !important;
            width: 39px !important;
            height: 39px !important;
          }

          .news-fullscreen-image {
            max-height: 280px;
          }

          .news-fullscreen-image img {
            max-height: 280px;
          }

          .news-fullscreen-content {
            padding: 25px 20px 35px;
          }

          .news-fullscreen-content h2 {
            font-size: 27px;
          }

          .news-fullscreen-body {
            font-size: 14px;
            line-height: 1.85;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .news-fullscreen-overlay,
          .news-fullscreen-modal {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}
