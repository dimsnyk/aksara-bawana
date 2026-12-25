
"use client";

import { useEffect, useState } from "react";

const defaultUnits = [
  {
    id: "media",
    name: "Aksara Bawana Media",
    summary:
      "Publikasi berita, jurnalistik, dokumentasi, dan ruang informasi untuk setiap gagasan.",
    description: "",
    cover_image: "",
    gallery: [],
  },
  {
    id: "edu",
    name: "Aksara Bawana Edu",
    summary:
      "Mengembangkan pendidikan, literasi, kreativitas, dan ruang belajar yang inspiratif.",
    description: "",
    cover_image: "",
    gallery: [],
  },
  {
    id: "kreatif",
    name: "Aksara Bawana Kreatif",
    summary:
      "Menghadirkan layanan kreatif dan kolaborasi untuk kebutuhan komunikasi.",
    description: "",
    cover_image: "",
    gallery: [],
  },
];

const symbols = ["✳", "✦", "◈"];

export default function BusinessUnits({ units }) {
  const [selected, setSelected] = useState(null);
  const [activePhoto, setActivePhoto] = useState("");

  const businessUnits =
    Array.isArray(units) && units.length > 0
      ? units
      : defaultUnits;

  function closeDetail() {
    setSelected(null);
    setActivePhoto("");
  }

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeDetail();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function openDetail(unit) {
    setSelected(unit);
    setActivePhoto(unit.cover_image || unit.gallery?.[0] || "");
  }

  return (
    <>
      <div className="service-grid">
        {businessUnits.map((unit, index) => (
          <button
            type="button"
            className="service-card business-service-card reveal"
            key={unit.id || index}
            onClick={() => openDetail(unit)}
          >
            <div className="card-top">
              <span>{String(index + 1).padStart(2, "0")}</span>
              <span className="service-symbol">
                {symbols[index] || "✳"}
              </span>
            </div>

            {unit.cover_image && (
              <div className="business-card-image">
                <img src={unit.cover_image} alt={unit.name} />
              </div>
            )}

            <h3>{unit.name}</h3>
            <p>{unit.summary}</p>

            <span className="business-card-link">
              Jelajahi unit <span>↗</span>
            </span>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="business-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetail();
            }
          }}
        >
          <section
            className="business-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Detail ${selected.name}`}
          >
            <button
              type="button"
              className="business-modal-close"
              onClick={closeDetail}
              aria-label="Tutup detail"
            >
              ×
            </button>

            <div className="business-modal-content">
              <div className="business-modal-label">
                AKSARA BAWANA / BUSINESS UNIT
              </div>

              <h2>{selected.name}</h2>
              <p className="business-modal-summary">
                {selected.summary}
              </p>

              {(activePhoto || selected.cover_image) && (
                <div className="business-modal-main-image">
                  <img
                    src={activePhoto || selected.cover_image}
                    alt={selected.name}
                  />
                </div>
              )}

              {selected.description && (
                <div className="business-modal-description">
                  <span className="section-tag">ABOUT THIS UNIT</span>
                  <p>{selected.description}</p>
                </div>
              )}

              {Array.isArray(selected.gallery) &&
                selected.gallery.length > 0 && (
                  <div className="business-modal-gallery">
                    <div className="section-tag">
                      ACTIVITIES / PHOTO GALLERY
                    </div>

                    <div className="business-gallery-grid">
                      {selected.gallery.map((photo, index) => (
                        <button
                          type="button"
                          key={`${photo}-${index}`}
                          className={`business-gallery-photo ${
                            activePhoto === photo ? "active" : ""
                          }`}
                          onClick={() => setActivePhoto(photo)}
                          aria-label={`Lihat foto kegiatan ${index + 1}`}
                        >
                          <img
                            src={photo}
                            alt={`${selected.name} kegiatan ${index + 1}`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              {!selected.description &&
                !selected.cover_image &&
                (!selected.gallery || selected.gallery.length === 0) && (
                  <p className="business-modal-empty">
                    Informasi dan dokumentasi unit ini sedang dipersiapkan.
                  </p>
                )}

              <div className="business-modal-footer">
                <span>IDEAS INTO IMPACT.</span>
                <button type="button" onClick={closeDetail}>
                  Tutup informasi ↗
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
