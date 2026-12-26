
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function RecruitmentSection() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [positions, setPositions] = useState([]);
  const [positionsLoading, setPositionsLoading] = useState(true);

  const [form, setForm] = useState({
    full_name: "",
    nik: "",
    phone: "",
    education: "",
    major: "",
    domicile: "",
    division: "",
    file: null,
  });

  useEffect(() => {
    async function loadPositions() {
      setPositionsLoading(true);

      const { data, error } = await supabase
        .from("recruitment_positions")
        .select("id, name")
        .eq("is_active", true)
        .order("name", { ascending: true });

      if (error) {
        console.error("Recruitment positions:", error);
        setPositions([]);
      } else {
        setPositions(data || []);
      }

      setPositionsLoading(false);
    }

    loadPositions();
  }, []);

  function updateField(e) {
    const { name, value, files } = e.target;

    if (name === "file") {
      const file = files?.[0];

      if (file && file.size > 10 * 1024 * 1024) {
        setMessage("Ukuran file melebihi batas 10 MB.");
        e.target.value = "";
        return;
      }

      if (file && file.type !== "application/pdf") {
        setMessage("Berkas harus berformat PDF.");
        e.target.value = "";
        return;
      }

      setMessage("");
      setForm((prev) => ({ ...prev, file }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    if (!form.file) {
      setMessage("Silakan lampirkan berkas PDF terlebih dahulu.");
      return;
    }

    if (!/^\d{16}$/.test(form.nik)) {
      setMessage("NIK harus terdiri dari 16 angka.");
      return;
    }

    if (!/^\+?[\d\s-]{8,18}$/.test(form.phone)) {
      setMessage("Silakan masukkan nomor HP yang valid.");
      return;
    }

    if (!form.division) {
      setMessage("Silakan pilih divisi yang ingin dilamar.");
      return;
    }

    setLoading(true);

    try {
      // Tahap 1: Meminta URL unggah yang aman.
      const uploadResponse = await fetch(
        "/api/recruitment/upload-url",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: form.full_name,
            nik: form.nik,
            education: form.education,
            domicile: form.domicile,
          }),
        }
      );

      const uploadResult = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(
          uploadResult.error || "Gagal menyiapkan unggahan."
        );
      }

      // Tahap 2: Mengunggah PDF ke Storage privat.
      const { error: storageError } = await supabase.storage
        .from("recruitment-private")
        .uploadToSignedUrl(
          uploadResult.path,
          uploadResult.token,
          form.file,
          {
            contentType: "application/pdf",
            upsert: false,
          }
        );

      if (storageError) {
        throw new Error("Gagal mengunggah berkas PDF.");
      }

      // Tahap 3: Menyimpan data pelamar ke database.
      const response = await fetch("/api/recruitment/apply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: form.full_name,
          nik: form.nik,
          phone: form.phone,
          education: form.education,
          major: form.major,
          domicile: form.domicile,
          division: form.division,
          file_path: uploadResult.path,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Lamaran gagal dikirim."
        );
      }

      setMessage(
        "Lamaran berhasil dikirim. Terima kasih telah bergabung!"
      );

      setForm({
        full_name: "",
        nik: "",
        phone: "",
        education: "",
        major: "",
        domicile: "",
        division: "",
        file: null,
      });

      e.target.reset();
    } catch (error) {
      setMessage(
        error.message || "Terjadi kesalahan. Silakan coba lagi."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="recruitment-section">
        <div className="recruitment-inner">
          <span className="recruitment-tag">
            CAREER & OPPORTUNITY
          </span>

          <h2>
            Bertumbuh dan berkarya
            <br />
            <span>bersama Aksara Bawana.</span>
          </h2>

          <p>
            Kami percaya setiap individu memiliki potensi dan gagasan
            yang dapat membawa perubahan. Mari menjadi bagian dari
            perjalanan dan ekosistem kreatif Aksara Bawana.
          </p>

          <button
            type="button"
            className="recruitment-button"
            onClick={() => {
              setMessage("");
              setOpen(true);
            }}
          >
            Bergabung Bersama Kami <span>↗</span>
          </button>
        </div>
      </section>

      {open && (
        <div
          className="recruitment-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !loading) {
              setOpen(false);
            }
          }}
        >
          <div
            className="recruitment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="recruitment-title"
          >
            <button
              type="button"
              className="recruitment-close"
              onClick={() => setOpen(false)}
              disabled={loading}
              aria-label="Tutup formulir"
            >
              ×
            </button>

            <span className="recruitment-tag">
              JOIN OUR TEAM
            </span>

            <h2 id="recruitment-title">
              Formulir Pendaftaran
            </h2>

            <p className="recruitment-subtitle">
              Lengkapi informasi berikut untuk mengajukan diri
              bergabung bersama Aksara Bawana.
            </p>

            <form onSubmit={handleSubmit}>
              <label>
                Nama Lengkap *
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={updateField}
                  required
                  placeholder="Masukkan nama lengkap"
                />
              </label>

              <label>
                NIK *
                <input
                  name="nik"
                  value={form.nik}
                  onChange={updateField}
                  required
                  inputMode="numeric"
                  maxLength={16}
                  placeholder="16 digit NIK"
                />
              </label>

              <label>
                Nomor HP *
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={updateField}
                  required
                  inputMode="tel"
                  placeholder="Contoh: 081234567890"
                />
              </label>

              <label>
                Divisi yang Ingin Dilamar *
                <select
                  name="division"
                  value={form.division}
                  onChange={updateField}
                  required
                  disabled={positionsLoading || positions.length === 0}
                >
                  <option value="">
                    {positionsLoading
                      ? "Memuat daftar divisi..."
                      : positions.length === 0
                      ? "Belum ada divisi tersedia"
                      : "Pilih divisi yang ingin dilamar"}
                  </option>

                  {positions.map((position) => (
                    <option key={position.id} value={position.name}>
                      {position.name}
                    </option>
                  ))}
                </select>

                {!positionsLoading && positions.length === 0 && (
                  <span className="recruitment-file-hint">
                    Silakan hubungi admin untuk informasi lowongan.
                  </span>
                )}
              </label>

              <label>
                Pendidikan Terakhir *
                <select
                  name="education"
                  value={form.education}
                  onChange={updateField}
                  required
                >
                  <option value="">
                    Pilih pendidikan terakhir
                  </option>
                  <option value="SMA/SMK/MA">SMA / SMK / MA</option>
                  <option value="D1">D1</option>
                  <option value="D2">D2</option>
                  <option value="D3">D3</option>
                  <option value="D4/S1">D4 / S1</option>
                  <option value="S2">S2</option>
                  <option value="S3">S3</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </label>

              <label>
                Jurusan <span className="optional">(Opsional)</span>
                <input
                  name="major"
                  value={form.major}
                  onChange={updateField}
                  placeholder="Masukkan jurusan"
                />
              </label>

              <label>
                Domisili *
                <input
                  name="domicile"
                  value={form.domicile}
                  onChange={updateField}
                  required
                  placeholder="Kota atau kabupaten tempat tinggal"
                />
              </label>

              <div className="recruitment-note">
                Lampirkan CV, KTP, Ijazah Terakhir dalam Satu File PDF.
                Maksimal 10 MB.
              </div>

              <label>
                Unggah Berkas PDF *
                <input
                  type="file"
                  name="file"
                  accept="application/pdf,.pdf"
                  onChange={updateField}
                  required
                />
                <span className="recruitment-file-hint">
                  {form.file
                    ? form.file.name
                    : "Format PDF · Maksimal 10 MB"}
                </span>
              </label>

              {message && (
                <p className="recruitment-message" role="status">
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="recruitment-submit"
                disabled={
                  loading ||
                  positionsLoading ||
                  positions.length === 0
                }
              >
                {loading ? "Mengirim..." : "Kirim Lamaran ↗"}
              </button>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .recruitment-section {
          padding: 100px 24px;
          background: #310d15;
          color: white;
        }

        .recruitment-inner {
          max-width: 900px;
          margin: auto;
          text-align: center;
        }

        .recruitment-tag {
          color: #d7a7a0;
          font-size: 11px;
          letter-spacing: 3px;
          font-weight: 700;
        }

        .recruitment-inner h2 {
          font-size: clamp(34px, 5vw, 58px);
          line-height: 1.12;
          margin: 22px 0;
        }

        .recruitment-inner h2 span {
          color: #e4b7a8;
        }

        .recruitment-inner p {
          max-width: 650px;
          margin: 0 auto 30px;
          color: #e2d2d2;
          line-height: 1.8;
        }

        .recruitment-button,
        .recruitment-submit {
          border: 0;
          padding: 16px 25px;
          background: #e5b9a8;
          color: #310d15;
          font-weight: 700;
          cursor: pointer;
          border-radius: 4px;
        }

        .recruitment-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(15, 8, 10, 0.78);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          overflow-y: auto;
        }

        .recruitment-modal {
          position: relative;
          background: white;
          color: #292124;
          width: 100%;
          max-width: 540px;
          max-height: 92vh;
          overflow-y: auto;
          padding: 35px;
          border-radius: 10px;
        }

        .recruitment-close {
          position: absolute;
          right: 20px;
          top: 12px;
          border: 0;
          background: transparent;
          font-size: 30px;
          cursor: pointer;
        }

        .recruitment-modal h2 {
          margin: 12px 0 8px;
          font-size: 27px;
        }

        .recruitment-subtitle {
          color: #71676a;
          line-height: 1.6;
          margin-bottom: 24px;
          font-size: 14px;
        }

        .recruitment-modal form {
          display: grid;
          gap: 17px;
        }

        .recruitment-modal label {
          display: grid;
          gap: 8px;
          font-size: 13px;
          font-weight: 650;
        }

        .recruitment-modal input,
        .recruitment-modal select {
          width: 100%;
          box-sizing: border-box;
          padding: 13px;
          border: 1px solid #ddd5d7;
          border-radius: 5px;
          background: white;
          color: #292124;
          font: inherit;
          font-weight: 400;
        }

        .optional,
        .recruitment-file-hint {
          color: #82777a;
          font-weight: 400;
        }

        .recruitment-note {
          background: #e7f7e9;
          color: #17652b;
          border-left: 4px solid #2c9b49;
          padding: 14px;
          border-radius: 4px;
          font-size: 13px;
          line-height: 1.6;
        }

        .recruitment-message {
          margin: 0;
          color: #8a2637;
          font-size: 13px;
        }

        .recruitment-submit {
          width: 100%;
          margin-top: 5px;
        }

        .recruitment-submit:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        @media (max-width: 600px) {
          .recruitment-modal {
            padding: 28px 20px;
          }

          .recruitment-section {
            padding: 75px 20px;
          }
        }
      `}</style>
    </>
  );
}
