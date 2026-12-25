
"use client";

import { useState } from "react";

const defaultStructure = [
  {
    role: "Wakil",
    children: [
      {
        role: "Sekretaris dan/atau Administrator",
        children: [
          { role: "Penanggung Jawab Media" },
          { role: "Penanggung Jawab Publikasi" },
          { role: "Penanggung Jawab Akademi" },
        ],
      },
    ],
  },
];

function StructureNode({ item }) {
  return (
    <div className="org-node-group">
      <div className="org-node">{item.role}</div>

      {item.children && (
        <div className="org-children">
          {item.children.map((child, index) => (
            <StructureNode key={index} item={child} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DirectorProfile({
  name,
  title,
  photo,
  bio,
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="director-profile-trigger"
        onClick={() => setOpen(true)}
        aria-label="Lihat profil pimpinan dan struktur organisasi"
      >
        {photo ? (
          <img
            src={photo}
            alt={name || "Direktur Aksara Bawana"}
            className="director-photo"
          />
        ) : (
          <div className="director-photo-placeholder">
            <span>A.</span>
            <small>LEADERSHIP</small>
          </div>
        )}

        <div className="director-caption">
          <span className="director-caption-label">
            LEADERSHIP PROFILE
          </span>
          <h2>{name || "Aksara Bawana"}</h2>
          <p>{title || "Direktur Utama"}</p>
          <span className="director-profile-hint">
            Lihat profil lengkap ↗
          </span>
        </div>
      </button>

      {open && (
        <div
          className="director-modal-overlay"
          onClick={() => setOpen(false)}
        >
          <section
            className="director-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="director-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="director-modal-close"
              onClick={() => setOpen(false)}
              aria-label="Tutup profil"
            >
              ×
            </button>

            <div className="director-modal-header">
              {photo ? (
                <img
                  src={photo}
                  alt={name || "Direktur Aksara Bawana"}
                  className="director-modal-photo"
                />
              ) : (
                <div className="director-modal-photo director-modal-photo-placeholder">
                  A.
                </div>
              )}

              <div>
                <span className="section-tag">LEADERSHIP PROFILE</span>
                <h2 id="director-modal-title">
                  {name || "Aksara Bawana"}
                </h2>
                <p>{title || "Direktur Utama"}</p>
              </div>
            </div>

            <div className="director-modal-body">
              <div className="director-bio">
                <span className="section-tag">ABOUT THE LEADER</span>
                <h3>Profil Pimpinan</h3>
                <p>
                  {bio ||
                    "Biografi pimpinan belum ditambahkan. Informasi profil dapat dilengkapi melalui menu Konten Website pada halaman Admin."}
                </p>
              </div>

              <div className="director-organization">
                <span className="section-tag">OUR ORGANIZATION</span>
                <h3>Struktur Organisasi</h3>

                <div className="org-chart">
                  <div className="org-node org-node-director">
                    <strong>{name || "Pimpinan"}</strong>
                    <span>Direktur</span>
                  </div>

                  <div className="org-connector" />

                  {defaultStructure.map((item, index) => (
                    <StructureNode key={index} item={item} />
                  ))}

                  <div className="org-members">
                    <div className="org-node org-node-members">
                      Anggota
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="director-modal-footer">
              AKSARA BAWANA — CREATIVE NETWORK
            </div>
          </section>
        </div>
      )}
    </>
  );
}
