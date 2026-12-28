
"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const initialForm = {
  institution_name: "",
  institution_address: "",
  subject: "",
  cooperation_type: "",
  scope_first_party: "",
  scope_second_party: "",
  implementation_period: "",
  implementation_location: "",
  purpose_benefit: "",
  contact_name: "",
  contact_position: "",
  contact_phone: "",
  contact_email: "",
  signatory_name: "",
  signatory_position: "",
};

export default function PartnershipApplication() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  function updateField(e) {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([key, value]) => [
          key,
          typeof value === "string" ? value.trim() : value,
        ])
      );

      const { error: submitError } = await supabase
        .from("partnership_applications")
        .insert({
          ...payload,
          status: "waiting",
          admin_notes: null,
        });

      if (submitError) throw submitError;

      setForm(initialForm);
      setSuccess(true);
    } catch (err) {
      console.error("Partnership submission error:", err);
      setError(
        err.message ||
          "Pengajuan belum berhasil dikirim. Silakan coba kembali."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="partnership-form-section" id="pengajuan-kerja-sama">
      <div className="partnership-form-container">
        <div className="partnership-form-heading">
          <span className="partnership-eyebrow">PARTNERSHIP APPLICATION</span>
          <h2>Jalin Kerja Sama Bersama Kami</h2>
          <p>
            Sampaikan rencana kolaborasi instansi atau perusahaan Anda bersama
            Aksara Bawana. Lengkapi formulir berikut agar tim kami dapat
            mempelajari pengajuan secara menyeluruh.
          </p>
        </div>

        {success && (
          <div className="partnership-success">
            <strong>Pengajuan berhasil dikirim!</strong>
            <p>
              Terima kasih telah mengajukan kerja sama kepada Aksara Bawana.
              Pengajuan Anda telah masuk ke sistem dan akan ditinjau oleh tim
              kami. Informasi tindak lanjut akan disampaikan melalui narahubung
              yang dicantumkan.
            </p>
            <button type="button" onClick={() => setSuccess(false)}>
              Tutup
            </button>
          </div>
        )}

        {error && <div className="partnership-error">{error}</div>}

        <form className="partnership-form" onSubmit={handleSubmit}>
          <div className="partnership-form-block">
            <div className="partnership-block-heading">
              <span>01</span>
              <div>
                <h3>Identitas Instansi</h3>
                <p>Informasi pihak yang mengajukan kerja sama.</p>
              </div>
            </div>

            <div className="partnership-field">
              <label>Asal Instansi / Perusahaan *</label>
              <input
                name="institution_name"
                value={form.institution_name}
                onChange={updateField}
                placeholder="Nama resmi instansi atau perusahaan"
                maxLength={200}
                required
              />
            </div>

            <div className="partnership-field">
              <label>Alamat Instansi</label>
              <textarea
                name="institution_address"
                value={form.institution_address}
                onChange={updateField}
                placeholder="Alamat lengkap instansi"
                rows={3}
                maxLength={1000}
              />
            </div>

            <div className="partnership-field">
              <label>Perihal Pengajuan *</label>
              <input
                name="subject"
                value={form.subject}
                onChange={updateField}
                placeholder="Contoh: Permohonan Kerja Sama Publikasi"
                maxLength={250}
                required
              />
            </div>
          </div>

          <div className="partnership-form-block">
            <div className="partnership-block-heading">
              <span>02</span>
              <div>
                <h3>Rencana Kerja Sama</h3>
                <p>Jelaskan bentuk, ruang lingkup, dan tujuan kolaborasi.</p>
              </div>
            </div>

            <div className="partnership-field">
              <label>Bentuk Kerja Sama *</label>
              <textarea
                name="cooperation_type"
                value={form.cooperation_type}
                onChange={updateField}
                placeholder="Jelaskan bentuk kerja sama yang diajukan."
                rows={3}
                maxLength={2000}
                required
              />
            </div>

            <div className="partnership-field">
              <label>Ruang Lingkup - Pihak Pertama *</label>
              <textarea
                name="scope_first_party"
                value={form.scope_first_party}
                onChange={updateField}
                placeholder="Kontribusi atau fasilitas yang disediakan pihak pengaju."
                rows={3}
                maxLength={2000}
                required
              />
            </div>

            <div className="partnership-field">
              <label>Ruang Lingkup - Pihak Kedua (Aksara Bawana) *</label>
              <textarea
                name="scope_second_party"
                value={form.scope_second_party}
                onChange={updateField}
                placeholder="Kontribusi atau fasilitas yang diharapkan dari Aksara Bawana."
                rows={3}
                maxLength={2000}
                required
              />
            </div>

            <div className="partnership-field-grid">
              <div className="partnership-field">
                <label>Waktu Pelaksanaan *</label>
                <input
                  name="implementation_period"
                  value={form.implementation_period}
                  onChange={updateField}
                  placeholder="Contoh: Januari - Maret 2027"
                  maxLength={200}
                  required
                />
              </div>

              <div className="partnership-field">
                <label>Lokasi Pelaksanaan *</label>
                <input
                  name="implementation_location"
                  value={form.implementation_location}
                  onChange={updateField}
                  placeholder="Lokasi kegiatan"
                  maxLength={250}
                  required
                />
              </div>
            </div>

            <div className="partnership-field">
              <label>Tujuan dan Manfaat Kerja Sama *</label>
              <textarea
                name="purpose_benefit"
                value={form.purpose_benefit}
                onChange={updateField}
                placeholder="Jelaskan tujuan, manfaat, dan hasil yang diharapkan bagi kedua pihak."
                rows={4}
                maxLength={3000}
                required
              />
            </div>
          </div>

          <div className="partnership-form-block">
            <div className="partnership-block-heading">
              <span>03</span>
              <div>
                <h3>Narahubung</h3>
                <p>Kontak yang dapat dihubungi untuk koordinasi.</p>
              </div>
            </div>

            <div className="partnership-field-grid">
              <div className="partnership-field">
                <label>Nama Narahubung *</label>
                <input
                  name="contact_name"
                  value={form.contact_name}
                  onChange={updateField}
                  maxLength={150}
                  required
                />
              </div>

              <div className="partnership-field">
                <label>Jabatan *</label>
                <input
                  name="contact_position"
                  value={form.contact_position}
                  onChange={updateField}
                  maxLength={150}
                  required
                />
              </div>

              <div className="partnership-field">
                <label>Nomor Telepon / WhatsApp *</label>
                <input
                  name="contact_phone"
                  type="tel"
                  value={form.contact_phone}
                  onChange={updateField}
                  maxLength={30}
                  required
                />
              </div>

              <div className="partnership-field">
                <label>Email *</label>
                <input
                  name="contact_email"
                  type="email"
                  value={form.contact_email}
                  onChange={updateField}
                  maxLength={200}
                  required
                />
              </div>
            </div>
          </div>

          <div className="partnership-form-block">
            <div className="partnership-block-heading">
              <span>04</span>
              <div>
                <h3>Identitas Penandatangan</h3>
                <p>
                  Pimpinan instansi atau perusahaan yang akan menandatangani
                  dokumen pengajuan.
                </p>
              </div>
            </div>

            <div className="partnership-field-grid">
              <div className="partnership-field">
                <label>Nama Pimpinan *</label>
                <input
                  name="signatory_name"
                  value={form.signatory_name}
                  onChange={updateField}
                  maxLength={150}
                  required
                />
              </div>

              <div className="partnership-field">
                <label>Jabatan Pimpinan *</label>
                <input
                  name="signatory_position"
                  value={form.signatory_position}
                  onChange={updateField}
                  maxLength={150}
                  required
                />
              </div>
            </div>
          </div>

          <div className="partnership-form-footer">
            <p>
              Dengan mengirimkan formulir ini, pihak pengaju menyatakan bahwa
              informasi yang disampaikan benar dan dapat dipertanggungjawabkan.
            </p>
            <button type="submit" disabled={loading}>
              {loading ? "Mengirim Pengajuan..." : "Kirim Pengajuan Kerja Sama"}
              {!loading && <span>↗</span>}
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        .partnership-form-section {
          padding: 90px 24px;
          background: #f8f4ef;
          color: #34232a;
        }
        .partnership-form-container {
          max-width: 1000px;
          margin: 0 auto;
        }
        .partnership-form-heading {
          max-width: 700px;
          margin: 0 auto 42px;
          text-align: center;
        }
        .partnership-eyebrow {
          color: #9b7040;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 3px;
        }
        .partnership-form-heading h2 {
          margin: 14px 0;
          color: #451b2b;
          font-size: clamp(30px, 5vw, 46px);
          line-height: 1.15;
        }
        .partnership-form-heading p {
          color: #786c6c;
          font-size: 14px;
          line-height: 1.8;
        }
        .partnership-form {
          display: grid;
          gap: 20px;
        }
        .partnership-form-block {
          padding: 30px;
          border: 1px solid #eadfd8;
          border-radius: 12px;
          background: white;
          box-shadow: 0 8px 30px #44202b08;
        }
        .partnership-block-heading {
          display: flex;
          align-items: flex-start;
          gap: 15px;
          padding-bottom: 22px;
          margin-bottom: 24px;
          border-bottom: 1px solid #f0e9e5;
        }
        .partnership-block-heading > span {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          flex: 0 0 38px;
          border-radius: 8px;
          background: #4b1d2d;
          color: #f0c979;
          font-size: 12px;
          font-weight: 800;
        }
        .partnership-block-heading h3 {
          margin: 0 0 6px;
          color: #4b1d2d;
          font-size: 19px;
        }
        .partnership-block-heading p {
          margin: 0;
          color: #8b7e7c;
          font-size: 12px;
          line-height: 1.6;
        }
        .partnership-field-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }
        .partnership-field {
          display: grid;
          gap: 8px;
          margin-bottom: 18px;
        }
        .partnership-field:last-child {
          margin-bottom: 0;
        }
        .partnership-field label {
          color: #49343a;
          font-size: 12px;
          font-weight: 700;
        }
        .partnership-field input,
        .partnership-field textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 13px 14px;
          border: 1px solid #e6dcd7;
          border-radius: 6px;
          outline: none;
          background: #fffdfb;
          color: #38282d;
          font: inherit;
          font-size: 13px;
          transition: border-color .2s, box-shadow .2s;
        }
        .partnership-field textarea {
          resize: vertical;
          min-height: 85px;
          line-height: 1.6;
        }
        .partnership-field input:focus,
        .partnership-field textarea:focus {
          border-color: #9a6a43;
          box-shadow: 0 0 0 3px #c49a5420;
        }
        .partnership-form-footer {
          padding: 25px 28px;
          border-radius: 10px;
          background: #351522;
          color: white;
        }
        .partnership-form-footer p {
          margin: 0 0 18px;
          color: #ddcbd0;
          font-size: 12px;
          line-height: 1.7;
        }
        .partnership-form-footer button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          width: 100%;
          padding: 15px 20px;
          border: 0;
          border-radius: 6px;
          background: #e7bd70;
          color: #351522;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
        }
        .partnership-form-footer button:disabled {
          opacity: .65;
          cursor: wait;
        }
        .partnership-form-footer button span {
          font-size: 18px;
        }
        .partnership-success,
        .partnership-error {
          padding: 18px 20px;
          margin-bottom: 22px;
          border-radius: 8px;
          font-size: 13px;
          line-height: 1.7;
        }
        .partnership-success {
          border: 1px solid #b8dfc2;
          background: #effaf1;
          color: #245b34;
        }
        .partnership-success strong {
          font-size: 15px;
        }
        .partnership-success p {
          margin: 7px 0 12px;
        }
        .partnership-success button {
          padding: 8px 15px;
          border: 0;
          border-radius: 5px;
          background: #245b34;
          color: white;
          cursor: pointer;
        }
        .partnership-error {
          border: 1px solid #efcaca;
          background: #fff1f1;
          color: #a32d38;
          overflow-wrap: anywhere;
        }
        @media (max-width: 650px) {
          .partnership-form-section {
            padding: 65px 15px;
          }
          .partnership-form-block {
            padding: 21px 17px;
          }
          .partnership-field-grid {
            grid-template-columns: 1fr;
            gap: 0;
          }
          .partnership-form-footer {
            padding: 21px 17px;
          }
        }
      `}</style>
    </section>
  );
}
