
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
          className="news-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
        >
          <article
            className="news-modal"
            role="dialog"
            aria-modal="true"
            aria-label={item.title}
          >
            <button
              type="button"
              className="news-modal-close"
              onClick={() => setOpen(false)}
              aria-label="Tutup berita"
            >
              ×
            </button>

            <div className="news-modal-scroll">
              <div className="news-modal-heading">
                {item.cover_image ? (
                  <div className="news-modal-cover">
                    <img src={item.cover_image} alt={item.title} />
                  </div>
                ) : (
                  <div className="news-modal-cover news-modal-placeholder">
                    <span>AB</span>
                    <small>AKSARA BAWANA MEDIA</small>
                  </div>
                )}

                <div className="news-modal-heading-text">
                  <span className="news-modal-eyebrow">
                    {item.category || "BERITA AKSARA BAWANA"}
                  </span>

                  <h2>{item.title}</h2>

                  <div className="news-modal-date">
                    {formatDate(item.published_at || item.created_at)}
                  </div>

                  <div className="news-modal-author">
                    Oleh {item.author || "Redaksi Aksara Bawana"}
                  </div>
                </div>
              </div>

              <div className="news-modal-divider" />

              <div className="news-modal-article">
                <span className="news-modal-eyebrow">
                  LATEST UPDATE
                </span>

                <h3>Berita Aksara Bawana</h3>

                <div className="news-modal-body">
                  {item.body ||
                    item.excerpt ||
                    "Isi berita belum tersedia."}
                </div>
              </div>

              <footer className="news-modal-footer">
                AKSARA BAWANA — Setiap Gagasan Punya Ruang
              </footer>
            </div>
          </article>
        </div>
      )}

      <style jsx>{`
        .news-modal-overlay {
          position: fixed !important;
          inset: 0 !important;
          z-index: 999999 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 24px !important;
          box-sizing: border-box !important;
          background: rgba(25, 10, 13, 0.82) !important;
          backdrop-filter: blur(9px);
          -webkit-backdrop-filter: blur(9px);
          animation: newsFadeIn 0.2s ease;
        }

        .news-modal {
          position: relative !important;
          width: min(100%, 1065px) !important;
          height: min(78vh, 760px) !important;
          height: min(78dvh, 760px) !important;
          min-height: 0 !important;
          overflow: hidden !important;
          border-radius: 25px !important;
          background: #fffdf9 !important;
          color: #352426;
          box-shadow: 0 25px 90px rgba(0, 0, 0, 0.3);
          animation: newsRise 0.25s ease;
        }

        .news-modal-scroll {
          width: 100%;
          height: 100%;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          scrollbar-color: #b49a80 #f5eee7;
        }

        .news-modal-scroll::-webkit-scrollbar {
          width: 7px;
        }

        .news-modal-scroll::-webkit-scrollbar-thumb {
          background: #b49a80;
          border-radius: 10px;
        }

        .news-modal-close {
          position: absolute !important;
          top: 22px !important;
          right: 24px !important;
          z-index: 10 !important;
          display: grid !important;
          place-items: center !important;
          width: 46px !important;
          height: 46px !important;
          padding: 0 !important;
          border: none !important;
          border-radius: 50% !important;
          background: #f1e7e8 !important;
          color: #702631 !important;
          font-size: 29px !important;
          font-weight: 700 !important;
          line-height: 1 !important;
          cursor: pointer !important;
          transition: 0.2s ease;
        }

        .news-modal-close:hover {
          background: #702631 !important;
          color: white !important;
          transform: rotate(90deg);
        }

        .news-modal-heading {
          display: grid;
          grid-template-columns: 185px minmax(0, 1fr);
          align-items: center;
          gap: 32px;
          padding: 55px 50px 35px;
        }

        .news-modal-cover {
          width: 185px;
          height: 185px;
          overflow: hidden;
          border-radius: 16px;
          background: #f0e8e7;
        }

        .news-modal-cover img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .news-modal-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #702631;
        }

        .news-modal-placeholder span {
          font-size: 50px;
          font-weight: 900;
        }

        .news-modal-placeholder small {
          font-size: 9px;
          letter-spacing: 1px;
        }

        .news-modal-heading-text {
          min-width: 0;
          padding-right: 25px;
        }

        .news-modal-eyebrow {
          display: block;
          margin-bottom: 13px;
          color: #8c3449;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 3px;
          text-transform: uppercase;
        }

        .news-modal-heading-text h2 {
          margin: 0 0 14px;
          color: #702631;
          font-size: clamp(25px, 3.2vw, 39px);
          font-weight: 800;
          line-height: 1.2;
          overflow-wrap: anywhere;
        }

        .news-modal-date {
          margin-bottom: 8px;
          color: #9a806f;
          font-size: 13px;
          font-weight: 700;
        }

        .news-modal-author {
          color: #81716d;
          font-size: 13px;
        }

        .news-modal-divider {
          height: 1px;
          margin: 0 50px;
          background: #e8ded7;
        }

        .news-modal-article {
          padding: 38px 50px 20px;
        }

        .news-modal-article .news-modal-eyebrow {
          margin-bottom: 12px;
        }

        .news-modal-article h3 {
          margin: 0 0 20px;
          color: #702631;
          font-size: 25px;
          font-weight: 800;
        }

        .news-modal-body {
          color: #625653;
          font-size: 15px;
          line-height: 2;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .news-modal-footer {
          margin: 30px 50px 0;
          padding: 18px 0 25px;
          border-top: 1px solid #e8ded7;
          color: #702631;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
          text-align: center;
        }

        @keyframes newsFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes newsRise {
          from {
            opacity: 0;
            transform: translateY(15px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (max-width: 700px) {
          .news-modal-overlay {
            padding: 12px !important;
          }

          .news-modal {
            width: 100% !important;
            height: 88vh !important;
            height: 88dvh !important;
            border-radius: 18px !important;
          }

          .news-modal-close {
            top: 12px !important;
            right: 12px !important;
            width: 40px !important;
            height: 40px !important;
          }

          .news-modal-heading {
            grid-template-columns: 1fr;
            gap: 22px;
            padding: 65px 22px 25px;
          }

          .news-modal-cover {
            width: 100%;
            height: 220px;
          }

          .news-modal-heading-text {
            padding-right: 0;
          }

          .news-modal-heading-text h2 {
            font-size: 27px;
          }

          .news-modal-divider {
            margin: 0 22px;
          }

          .news-modal-article {
            padding: 28px 22px 15px;
          }

          .news-modal-article h3 {
            font-size: 22px;
          }

          .news-modal-body {
            font-size: 14px;
            line-height: 1.85;
          }

          .news-modal-footer {
            margin-right: 22px;
            margin-left: 22px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .news-modal-overlay,
          .news-modal {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}
