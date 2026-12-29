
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
    const previousPaddingRight = document.body.style.paddingRight;

    // Kunci scroll halaman belakang saat popup terbuka.
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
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
            tabIndex={-1}
          >
            <button
              type="button"
              className="news-modal-close"
              onClick={() => setOpen(false)}
              aria-label="Tutup berita"
            >
              ×
            </button>

            {item.cover_image && (
              <div className="news-modal-image">
                <img src={item.cover_image} alt={item.title} />
              </div>
            )}

            <div className="news-modal-content">
              <div className="news-modal-meta">
                <span>{item.category || "Berita"}</span>
                <span>
                  {formatDate(item.published_at || item.created_at)}
                </span>
              </div>

              <h2>{item.title}</h2>

              <div className="news-modal-author">
                Oleh {item.author || "Redaksi Aksara Bawana"}
              </div>

              <div className="news-modal-body">
                {item.body || item.excerpt || "Isi berita belum tersedia."}
              </div>
            </div>
          </article>
        </div>
      )}

      <style jsx>{`
        .news-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          box-sizing: border-box;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          background: rgba(20, 12, 13, 0.78);
          backdrop-filter: blur(7px);
          animation: newsFadeIn 0.2s ease;
        }

        .news-modal {
          position: relative;
          flex: 0 0 auto;
          width: min(100%, 850px);
          max-height: calc(100vh - 48px);
          max-height: calc(100dvh - 48px);
          margin: auto;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          touch-action: pan-y;
          border-radius: 16px;
          background: #fff;
          color: #241d1d;
          box-shadow: 0 25px 90px rgba(0, 0, 0, 0.35);
          scrollbar-width: thin;
          scrollbar-color: #a77b3d #f1ece5;
          animation: newsSlideIn 0.25s ease;
        }

        .news-modal::-webkit-scrollbar {
          width: 7px;
        }

        .news-modal::-webkit-scrollbar-track {
          background: #f1ece5;
        }

        .news-modal::-webkit-scrollbar-thumb {
          border-radius: 10px;
          background: #a77b3d;
        }

        .news-modal-close {
          position: sticky;
          top: 12px;
          z-index: 10;
          display: grid;
          place-items: center;
          float: right;
          width: 40px;
          height: 40px;
          margin: 12px 12px -52px 0;
          border: 1px solid rgba(255, 255, 255, 0.5);
          border-radius: 50%;
          background: #702631;
          color: white;
          font-size: 27px;
          line-height: 1;
          cursor: pointer;
          box-shadow: 0 3px 12px rgba(0, 0, 0, 0.2);
          transition: background 0.2s ease, transform 0.2s ease;
        }

        .news-modal-close:hover {
          background: #4d1821;
          transform: scale(1.06);
        }

        .news-modal-image {
          width: 100%;
          max-height: 420px;
          overflow: hidden;
          background: #f3eee8;
        }

        .news-modal-image img {
          display: block;
          width: 100%;
          max-height: 420px;
          object-fit: contain;
          object-position: center;
        }

        .news-modal-content {
          padding: 32px 42px 42px;
          overflow-wrap: anywhere;
        }

        .news-modal-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 17px;
          color: #8a7770;
          font-size: 12px;
        }

        .news-modal-meta span:first-child {
          padding: 6px 11px;
          border-radius: 4px;
          background: #702631;
          color: white;
          font-weight: 700;
        }

        .news-modal-content h2 {
          margin: 0 0 17px;
          color: #291d1e;
          font-size: clamp(25px, 4vw, 38px);
          font-weight: 800;
          line-height: 1.25;
          overflow-wrap: anywhere;
        }

        .news-modal-author {
          margin-bottom: 25px;
          padding-bottom: 18px;
          border-bottom: 1px solid #eee6de;
          color: #8a7770;
          font-size: 13px;
        }

        .news-modal-body {
          color: #453b38;
          font-size: 15px;
          line-height: 1.9;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          word-break: normal;
        }

        @keyframes newsFadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes newsSlideIn {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 650px) {
          .news-modal-overlay {
            align-items: flex-start;
            padding: 10px;
          }

          .news-modal {
            width: 100%;
            max-height: calc(100vh - 20px);
            max-height: calc(100dvh - 20px);
            margin: 0 auto;
            border-radius: 12px;
          }

          .news-modal-image,
          .news-modal-image img {
            max-height: 260px;
          }

          .news-modal-content {
            padding: 25px 20px 30px;
          }

          .news-modal-content h2 {
            font-size: 25px;
          }

          .news-modal-body {
            font-size: 14px;
            line-height: 1.8;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .news-modal,
          .news-modal-overlay {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}
