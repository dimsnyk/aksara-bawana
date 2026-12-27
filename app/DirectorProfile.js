
"use client";

import { useEffect, useState } from "react";

export default function DirectorProfile({
  name,
  title,
  photo,
  bio,
  organization,
}) {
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

  const members = Array.isArray(organization) ? organization : [];

  const getMember = (role) =>
    members.find((person) => person.role === role)?.name || "";

  const getNames = (value) =>
    (value || "")
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

  const roles = [
    "Sekretaris / Administrator",
    "Penanggung Jawab Media",
    "Penanggung Jawab Publikasi",
    "Penanggung Jawab Akademi",
  ];

  return (
    <>
      <div className="hero-director director-profile-wide">
        <button
          type="button"
          className="director-profile-trigger"
          onClick={() => setOpen(true)}
          aria-label="Lihat profil Pimpinan / Direktur"
        >
          {photo ? (
            <img
              src={photo}
              alt={name || "Pimpinan / Direktur Aksara Bawana"}
              className="director-photo"
            />
          ) : (
            <div className="director-photo-placeholder">
              <span>A.</span>
              <small>LEADERSHIP</small>
            </div>
          )}
        </button>

        <button
          type="button"
          className="director-caption director-caption-trigger"
          onClick={() => setOpen(true)}
        >
          <span className="director-caption-label">
            LEADERSHIP PROFILE
          </span>
          <h2>{name || "Aksara Bawana"}</h2>
          <p>{title}</p>
          <span className="director-profile-hint">
            Lihat profil lengkap ↗
          </span>
        </button>
      </div>

      {open && (
        <div
          className="director-modal-overlay"
          style={{
            position: "fixed",
            top: "100px",
            right: 0,
            bottom: 0,
            left: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            overflowY: "auto",
            padding: "20px",
            boxSizing: "border-box",
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section
            className="director-modal"
            style={{
              maxHeight: "calc(100dvh - 140px)",
              overflowY: "auto",
              margin: "0 auto",
              flexShrink: 0,
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Profil Pimpinan dan struktur organisasi"
          >
            <button
              type="button"
              className="director-modal-close"
              onClick={() => setOpen(false)}
              aria-label="Tutup"
            >
              ×
            </button>

            <div className="director-modal-header">
              {photo ? (
                <img
                  src={photo}
                  alt={name || "Pimpinan / Direktur"}
                  className="director-modal-photo"
                />
              ) : (
                <div className="director-modal-photo-placeholder">
                  A.
                </div>
              )}

              <div>
                <span className="section-tag">LEADERSHIP PROFILE</span>
                <h2>{name || "Pimpinan / Direktur Aksara Bawana"}</h2>
                <p>{title || "Pimpinan / Direktur"}</p>
              </div>
            </div>

            <div className="director-modal-body">
              <div className="director-bio-section">
                <span className="section-tag">ABOUT THE LEADER</span>
                <h3>Profil Pimpinan</h3>
                <p className="director-bio-text">
                  {bio?.trim() ||
                    "Biografi Pimpinan / Direktur belum ditambahkan."}
                </p>
              </div>

              <div className="director-organization-section">
                <span className="section-tag">ORGANIZATION</span>
                <h3>Struktur Organisasi</h3>

                <div className="organization-chart">
                  <div className="organization-level">
                    <div className="organization-node organization-director">
                      <strong>
                        M. Dimas Alhamdani., S.Pd., MOS
                      </strong>
                      <span>Pimpinan / Direktur</span>
                    </div>
                  </div>

                  <div className="organization-connector" />

                  <div className="organization-level">
                    <div className="organization-node organization-deputy">
                      <strong>{getMember("Wakil") || "Belum diisi"}</strong>
                      <span>Wakil</span>
                    </div>
                  </div>

                  <div className="organization-connector" />

                  <div className="organization-grid">
                    {roles.map((role) => (
                      <div className="organization-node" key={role}>
                        <strong>{getMember(role) || "Belum diisi"}</strong>
                        <span>{role}</span>
                      </div>
                    ))}
                  </div>

                  <div className="organization-connector" />

                  <div className="organization-level">
                    <div className="organization-node organization-members">
                      <strong>Anggota</strong>
                      <div className="organization-member-list">
                        {getNames(getMember("Anggota")).length > 0 ? (
                          getNames(getMember("Anggota")).map(
                            (person, index) => (
                              <span key={`${person}-${index}`}>
                                {person}
                              </span>
                            )
                          )
                        ) : (
                          <span>Belum diisi</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="director-modal-footer">
              AKSARA BAWANA — IDEAS INTO IMPACT.
            </div>
          </section>
        </div>
      )}

      <style jsx>{`
        .director-profile-wide {
          width: min(680px, calc(100% - 40px));
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: flex-start;
          gap: 22px;
          transform: translateY(-55px);
        }

        .director-profile-wide .director-profile-trigger {
          flex: 0 0 120px;
          width: 120px;
          height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .director-profile-wide .director-photo,
        .director-profile-wide .director-photo-placeholder {
          width: 120px;
          height: 120px;
          object-fit: cover;
          flex-shrink: 0;
        }

        .director-profile-wide .director-caption {
          flex: 1;
          min-width: 0;
          width: auto;
          text-align: left;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          padding: 16px 0;
        }

        .director-profile-wide .director-caption h2 {
          width: 100%;
          font-size: clamp(19px, 2vw, 27px);
          line-height: 1.2;
          margin: 7px 0;
          white-space: normal;
          overflow-wrap: break-word;
          word-break: normal;
        }

        .director-profile-wide .director-caption p {
          margin: 0;
          line-height: 1.4;
        }

        @media (max-width: 700px) {
          .director-profile-wide {
            width: calc(100% - 36px);
            gap: 13px;
            transform: translateY(-30px);
          }

          .director-profile-wide .director-profile-trigger {
            flex-basis: 86px;
            width: 86px;
            height: 86px;
          }

          .director-profile-wide .director-photo,
          .director-profile-wide .director-photo-placeholder {
            width: 86px;
            height: 86px;
          }

          .director-profile-wide .director-caption {
            padding: 8px 0;
          }

          .director-profile-wide .director-caption h2 {
            font-size: clamp(16px, 4.5vw, 21px);
            line-height: 1.2;
          }

          .director-profile-wide .director-caption-label {
            font-size: 9px;
          }

          .director-profile-wide .director-profile-hint {
            font-size: 10px;
          }
        }
      `}</style>
    </>
  );
}
