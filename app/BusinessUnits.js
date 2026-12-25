
"use client";

import { useEffect, useState } from "react";

const defaultUnits = [
  {
    id: "media",
    number: "01",
    title: "Aksara Bawana Media",
    description:
      "Publikasi berita, jurnalistik, dokumentasi, dan ruang informasi untuk setiap gagasan.",
    detail: "",
    cover: "",
    gallery: [],
  },
  {
    id: "edu",
    number: "02",
    title: "Aksara Bawana Edu",
    description:
      "Mengembangkan pendidikan, literasi, kreativitas, dan ruang belajar yang inspiratif.",
    detail: "",
    cover: "",
    gallery: [],
  },
  {
    id: "kreatif",
    number: "03",
    title: "Aksara Bawana Kreatif",
    description:
      "Menghadirkan layanan kreatif dan kolaborasi untuk kebutuhan komunikasi.",
    detail: "",
    cover: "",
    gallery: [],
  },
];

const symbols = ["✳", "✦", "◈"];

function normalizeUnit(unit, index) {
  const gallery = Array.isArray(unit.gallery)
    ? unit.gallery
        .map((photo) => {
          if (typeof photo === "string") {
            return { url: photo, caption: "" };
          }

          return {
            url: photo?.url || "",
            caption: photo?.caption || "",
          };
        })
        .filter((photo) => photo.url)
    : [];

  return {
    ...unit,
    id: unit.id || `unit-${index}`,
    number: unit.number || String(index + 1).padStart(2, "0"),
    name: unit.title || unit.name || "Unit Usaha",
    summary: unit.description || unit.summary || "",
    description: unit.detail || unit.long_description || "",
    cover_image: unit.cover || unit.cover_image || "",
    gallery,
  };
}

export default function BusinessUnits({ units }) {
  const [selected, setSelected] = useState(null);
  const [activePhoto, setActivePhoto] = useState("");

  const sourceUnits =
    Array.isArray(units) && units.length > 0
      ? units
      : defaultUnits;

  const businessUnits = sourceUnits.map(normalizeUnit);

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
    setActivePhoto(
      unit.cover_image || unit.gallery?.[0]?.url || ""
    );
  }

  return (
    <>
      <div className="service-grid">
        {businessUnits.map((unit, index) => (
          <button
            type="button"
            className="service-card business-service-card reveal"
            key={unit.id}
            onClick={() => openDetail(unit)}
          >
            <div className="card-top">
              <span>{unit.number}</span>
              <span className="service-symbol">
                {symbols[index] || "✳"}
              </span>
            </div>

            {unit.cover_image && (
              <div className="business-card-image">
                <img
                  src={unit.cover_image}
                  alt={unit.name}
                />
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

              {selected.summary && (
                <p className="business-modal-summary">
                  {selected.summary}
                </p>
              )}

              {activePhoto && (
                <div className="business-modal-main-image">
                  <img
                    src={activePhoto}
                    alt={selected.name}
                  />
                </div>
              )}

              {selected.description && (
                <div className="business-modal-description">
                  <span className="section-tag">
                    ABOUT THIS UNIT
                  </span>
                  <p>{selected.description}</p>
                </div>
              )}

              {selected.gallery.length > 0 && (
                <div className="business-modal-gallery">
                  <div className="section-tag">
                    ACTIVITIES / PHOTO GALLERY
                  </div>

                  <div className="business-gallery-grid">
                    {selected.gallery.map((photo, index) => (
                      <button
                        type="button"
                        key={`${photo.url}-${index}`}
                        className={`business-gallery-photo ${
                          activePhoto === photo.url ? "active" : ""
                        }`}
                        onClick={() => setActivePhoto(photo.url)}
                        aria-label={`Lihat foto kegiatan ${index + 1}`}
                      >
                        <img
                          src={photo.url}
                          alt={
                            photo.caption ||
                            `${selected.name} kegiatan ${index + 1}`
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!selected.description &&
                !selected.cover_image &&
                selected.gallery.length === 0 && (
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
