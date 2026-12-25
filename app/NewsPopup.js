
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

export default function NewsPopup({ item }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    function handleEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <article className="hot-news-card reveal">
        {item.cover_image ? (
          <div className="hot-news-image">
            <img src={item.cover_image} alt={item.title} />
          </div>
        ) : (
          <div className="hot-news-placeholder">
            <span>A.</span>
            <small>AKSARA BAWANA MEDIA</small>
          </div>
        )}

        <div className="hot-news-card-content">
          <div className="hot-news-meta">
            <span>{item.category || "Berita"}</span>
            <span>
              {formatDate(item.published_at || item.created_at)}
            </span>
          </div>

          <h3>{item.title}</h3>

          <p>
            {item.excerpt ||
              "Baca informasi dan cerita terbaru dari Aksara Bawana."}
          </p>

          <div className="hot-news-author">
            {item.author || "Redaksi Aksara Bawana"}
          </div>

          <button
            type="button"
            className="hot-news-read-more"
            onClick={() => setOpen(true)}
          >
            Baca selengkapnya <span>↗</span>
          </button>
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
    </>
  );
}
