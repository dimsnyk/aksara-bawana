
"use client";

import { useEffect, useState } from "react";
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

function formatDate(value) {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

export default function PartnershipApplication() {
  const [form, setForm] = useState(initialForm);
  const [logoUrl, setLogoUrl] = useState("");
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLogo() {
      const { data } = await supabase
        .from("site_content")
        .select("content")
        .limit(1)
        .maybeSingle();

      if (data?.content?.logo_url) {
        setLogoUrl(data.content.logo_url);
      }
    }

    loadLogo();
  }, []);

  function updateField(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/partnership/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Pengajuan belum berhasil dikirim."
        );
      }

      setApplication({
        ...form,
        ...result.application,
      });
    } catch (err) {
      setError(err.message || "Terjadi kesalahan. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  function handleNewApplication() {
    setApplication(null);
    setForm(initialForm);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section className="partnership-application">
      {!application ? (
        <div className="pa-container">
          <div className="pa-heading">
            <span className="pa-eyebrow">04 / PARTNERSHIP DOCUMENT</span>
            <h2>Jalin Kerja Sama Bersama Kami</h2>
            <p>
              Sampaikan rencana kolaborasi Anda melalui formulir berikut.
              Setiap pengajuan akan tercatat dan memperoleh nomor surat resmi
              Aksara Bawana.
            </p>
          </div>

          <form className="pa-form" onSubmit={handleSubmit}>
            <div className="pa-section-title">
              <span>01</span>
              <div>
                <h3>Identitas Instansi</h3>
                <p>Informasi instansi atau perusahaan pengaju.</p>
              </div>
            </div>

            <div className="pa-grid">
              <label className="pa-field pa-full">
                Nama Instansi / Perusahaan *
                <input
                  name="institution_name"
                  value={form.institution_name}
                  onChange={updateField}
                  required
                  maxLength={200}
                  placeholder="Nama instansi atau perusahaan"
                />
              </label>

              <label className="pa-field pa-full">
                Alamat Instansi
                <textarea
                  name="institution_address"
                  value={form.institution_address}
                  onChange={updateField}
                  rows={2}
                  maxLength={1000}
                  placeholder="Alamat lengkap instansi"
                />
              </label>

              <label className="pa-field pa-full">
                Perihal Pengajuan *
                <input
                  name="subject"
                  value={form.subject}
                  onChange={updateField}
                  required
                  maxLength={250}
                  placeholder="Contoh: Permohonan Kerja Sama Publikasi"
                />
              </label>
            </div>

            <div className="pa-section-title">
              <span>02</span>
              <div>
                <h3>Rencana Kerja Sama</h3>
                <p>Jelaskan bentuk dan rencana kolaborasi yang diajukan.</p>
              </div>
            </div>

            <div className="pa-grid">
              <label className="pa-field pa-full">
                Bentuk Kerja Sama *
                <textarea
                  name="cooperation_type"
                  value={form.cooperation_type}
                  onChange={updateField}
                  required
                  rows={3}
                  maxLength={2000}
                  placeholder="Jelaskan bentuk kerja sama yang diinginkan."
                />
              </label>

              <label className="pa-field">
                Ruang Lingkup — Pihak Pertama *
                <textarea
                  name="scope_first_party"
                  value={form.scope_first_party}
                  onChange={updateField}
                  required
                  rows={4}
                  maxLength={2000}
                  placeholder="Kontribusi atau fasilitas dari pihak pertama."
                />
              </label>

              <label className="pa-field">
                Ruang Lingkup — Pihak Kedua *
                <textarea
                  name="scope_second_party"
                  value={form.scope_second_party}
                  onChange={updateField}
                  required
                  rows={4}
                  maxLength={2000}
                  placeholder="Kontribusi atau fasilitas dari pihak kedua."
                />
              </label>

              <label className="pa-field">
                Waktu Pelaksanaan *
                <input
                  name="implementation_period"
                  value={form.implementation_period}
                  onChange={updateField}
                  required
                  maxLength={200}
                  placeholder="Tanggal atau periode pelaksanaan"
                />
              </label>

              <label className="pa-field">
                Lokasi Pelaksanaan *
                <input
                  name="implementation_location"
                  value={form.implementation_location}
                  onChange={updateField}
                  required
                  maxLength={250}
                  placeholder="Lokasi kegiatan"
                />
              </label>

              <label className="pa-field pa-full">
                Tujuan dan Manfaat Kerja Sama *
                <textarea
                  name="purpose_benefit"
                  value={form.purpose_benefit}
                  onChange={updateField}
                  required
                  rows={4}
                  maxLength={3000}
                  placeholder="Jelaskan tujuan serta manfaat bagi kedua belah pihak."
                />
              </label>
            </div>

            <div className="pa-section-title">
              <span>03</span>
              <div>
                <h3>Narahubung</h3>
                <p>Kontak yang dapat dihubungi untuk koordinasi.</p>
              </div>
            </div>

            <div className="pa-grid">
              <label className="pa-field">
                Nama Narahubung *
                <input
                  name="contact_name"
                  value={form.contact_name}
                  onChange={updateField}
                  required
                  maxLength={150}
                  placeholder="Nama lengkap"
                />
              </label>

              <label className="pa-field">
                Jabatan *
                <input
                  name="contact_position"
                  value={form.contact_position}
                  onChange={updateField}
                  required
                  maxLength={150}
                  placeholder="Jabatan"
                />
              </label>

              <label className="pa-field">
                Nomor Telepon *
                <input
                  name="contact_phone"
                  value={form.contact_phone}
                  onChange={updateField}
                  required
                  maxLength={30}
                  placeholder="08xxxxxxxxxx"
                />
              </label>

              <label className="pa-field">
                Email *
                <input
                  type="email"
                  name="contact_email"
                  value={form.contact_email}
                  onChange={updateField}
                  required
                  maxLength={200}
                  placeholder="nama@email.com"
                />
              </label>
            </div>

            <div className="pa-section-title">
              <span>04</span>
              <div>
                <h3>Penanggung Jawab Pengajuan</h3>
                <p>Nama pimpinan yang akan dicantumkan pada dokumen.</p>
              </div>
            </div>

            <div className="pa-grid">
              <label className="pa-field">
                Nama Pimpinan *
                <input
                  name="signatory_name"
                  value={form.signatory_name}
                  onChange={updateField}
                  required
                  maxLength={150}
                  placeholder="Nama pimpinan instansi"
                />
              </label>

              <label className="pa-field">
                Jabatan Pimpinan *
                <input
                  name="signatory_position"
                  value={form.signatory_position}
                  onChange={updateField}
                  required
                  maxLength={150}
                  placeholder="Jabatan pimpinan"
                />
              </label>
            </div>

            {error && <div className="pa-error">{error}</div>}

            <div className="pa-submit-area">
              <p>
                Pastikan seluruh informasi telah benar sebelum mengirim
                pengajuan.
              </p>
              <button type="submit" disabled={loading}>
                {loading ? "Mengirim Pengajuan..." : "Kirim Pengajuan Kerja Sama"}
                {!loading && <span>↗</span>}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="pa-success">
          <div className="pa-success-message">
            <div className="pa-success-icon">✓</div>
            <h2>Pengajuan Berhasil Dikirim</h2>
            <p>
              Pengajuan Anda telah tercatat. Dokumen resmi dengan nomor surat
              berikut sudah dapat dicetak.
            </p>
            <strong>{application.letter_number}</strong>
            <div className="pa-success-actions">
              <button type="button" onClick={handlePrint}>
                Cetak / Simpan PDF
              </button>
              <button
                type="button"
                className="pa-secondary-button"
                onClick={handleNewApplication}
              >
                Buat Pengajuan Baru
              </button>
            </div>
          </div>

          <div id="partnership-print" className="pa-document">
            <header className="pa-letterhead">
              {logoUrl && (
                <img
                  className="pa-document-logo"
                  src={logoUrl}
                  alt="Logo Aksara Bawana"
                />
              )}

              <div className="pa-letterhead-text">
                <h1>AKSARA BAWANA</h1>
                <p>
                  Gg. PJKA, No. 148, Rt.005/Rw.004, Pakis Kembar,
                  Pakis, Malang – 65154
                </p>
                <p>
                  Telp: 0851-6284-0311 | Email: aksarabawana@gmail.com
                  | Web: aksarabawana.web.id
                </p>
              </div>
            </header>

            <div className="pa-letterhead-rule" />

            <div className="pa-document-date">
              Malang, {formatDate(application.created_at)}
            </div>

            <div className="pa-document-meta">
              <div>
                <span>Nomor</span>
                <span>: {application.letter_number}</span>
              </div>
              <div>
                <span>Perihal</span>
                <span>: {application.subject}</span>
              </div>
            </div>

            <div className="pa-document-address">
              Yth. Pimpinan Aksara Bawana
              <br />
              di Tempat
            </div>

            <p className="pa-document-paragraph">
              Dengan hormat,
            </p>

            <p className="pa-document-paragraph">
              Yang bertanda tangan di bawah ini, mewakili{" "}
              <strong>{application.institution_name}</strong>
              {application.institution_address
                ? ` yang beralamat di ${application.institution_address}`
                : ""}
              , bermaksud mengajukan permohonan kerja sama dengan Aksara
              Bawana. Adapun rincian rencana kerja sama yang kami ajukan
              adalah sebagai berikut:
            </p>

            <table className="pa-document-table">
              <tbody>
                <tr>
                  <th>1.</th>
                  <th>Bentuk Kerja Sama</th>
                  <td>{application.cooperation_type}</td>
                </tr>
                <tr>
                  <th>2.</th>
                  <th>Ruang Lingkup</th>
                  <td>
                    <p>
                      <strong>Pihak Pertama:</strong>
                      <br />
                      {application.scope_first_party}
                    </p>
                    <p>
                      <strong>Pihak Kedua:</strong>
                      <br />
                      {application.scope_second_party}
                    </p>
                  </td>
                </tr>
                <tr>
                  <th>3.</th>
                  <th>Waktu Pelaksanaan</th>
                  <td>{application.implementation_period}</td>
                </tr>
                <tr>
                  <th>4.</th>
                  <th>Lokasi Pelaksanaan</th>
                  <td>{application.implementation_location}</td>
                </tr>
                <tr>
                  <th>5.</th>
                  <th>Tujuan / Manfaat</th>
                  <td>{application.purpose_benefit}</td>
                </tr>
              </tbody>
            </table>

            <p className="pa-document-paragraph">
              Untuk koordinasi lebih lanjut, berikut narahubung yang dapat
              dihubungi:
            </p>

            <table className="pa-contact-table">
              <tbody>
                <tr>
                  <td>Nama</td>
                  <td>: {application.contact_name}</td>
                </tr>
                <tr>
                  <td>Jabatan</td>
                  <td>: {application.contact_position}</td>
                </tr>
                <tr>
                  <td>No. Telepon</td>
                  <td>: {application.contact_phone}</td>
                </tr>
                <tr>
                  <td>Email</td>
                  <td>: {application.contact_email}</td>
                </tr>
              </tbody>
            </table>

            <p className="pa-document-paragraph">
              Demikian permohonan kerja sama ini kami sampaikan. Besar
              harapan kami agar rencana kerja sama ini dapat ditindaklanjuti
              dan memberikan manfaat bagi kedua belah pihak. Atas perhatian
              dan kerja samanya, kami ucapkan terima kasih.
            </p>

            <div className="pa-signatures">
              <div>
                <p>Pimpinan Instansi / Perusahaan Pengaju,</p>
                <div className="pa-sign-space" />
                <strong>{application.signatory_name}</strong>
                <span>{application.signatory_position}</span>
              </div>

              <div>
                <p>Pimpinan / Direktur Aksara Bawana,</p>
                <div className="pa-sign-space" />
                <strong>M. Dimas Alhamdani., S.Pd., MOS</strong>
                <span>Pimpinan / Direktur</span>
              </div>
            </div>

            <footer className="pa-document-footer">
              AKSARA BAWANA — Setiap Gagasan Punya Ruang
            </footer>
          </div>
        </div>
      )}

      <style jsx>{`
        .partnership-application {
          padding: 70px 22px;
          background: #faf7f0;
          color: #33201f;
        }

        .pa-container {
          max-width: 1000px;
          margin: 0 auto;
        }

        .pa-heading {
          max-width: 720px;
          margin: 0 auto 45px;
          text-align: center;
        }

        .pa-eyebrow {
          color: #9b6c2d;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .pa-heading h2 {
          margin: 15px 0;
          color: #651f2a;
          font-size: clamp(30px, 5vw, 48px);
          line-height: 1.12;
        }

        .pa-heading p,
        .pa-section-title p {
          color: #786c65;
          line-height: 1.7;
        }

        .pa-form {
          padding: clamp(22px, 5vw, 48px);
          background: #fff;
          border: 1px solid #e9dfd0;
          border-radius: 18px;
          box-shadow: 0 18px 55px rgba(54, 29, 25, 0.07);
        }

        .pa-section-title {
          display: flex;
          align-items: flex-start;
          gap: 15px;
          margin: 34px 0 22px;
          padding-bottom: 15px;
          border-bottom: 1px solid #eee5da;
        }

        .pa-section-title:first-child {
          margin-top: 0;
        }

        .pa-section-title > span {
          display: grid;
          place-items: center;
          flex: 0 0 34px;
          height: 34px;
          color: #fff;
          background: #702631;
          border-radius: 50%;
          font-size: 12px;
          font-weight: 800;
        }

        .pa-section-title h3 {
          margin: 0 0 5px;
          color: #63232c;
          font-size: 19px;
        }

        .pa-section-title p {
          margin: 0;
          font-size: 13px;
        }

        .pa-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .pa-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
          color: #493c37;
          font-size: 13px;
          font-weight: 700;
        }

        .pa-full {
          grid-column: 1 / -1;
        }

        .pa-field input,
        .pa-field textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 13px 14px;
          border: 1px solid #e4d9cc;
          border-radius: 9px;
          background: #fffdfa;
          color: #302522;
          font: inherit;
          font-size: 14px;
          font-weight: 400;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .pa-field textarea {
          resize: vertical;
          min-height: 90px;
          line-height: 1.6;
        }

        .pa-field input:focus,
        .pa-field textarea:focus {
          border-color: #9a6737;
          box-shadow: 0 0 0 3px rgba(154, 103, 55, 0.1);
        }

        .pa-submit-area {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-top: 35px;
          padding-top: 25px;
          border-top: 1px solid #eee5da;
        }

        .pa-submit-area p {
          max-width: 420px;
          color: #82766e;
          font-size: 12px;
          line-height: 1.6;
        }

        .pa-submit-area button,
        .pa-success-actions button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          padding: 15px 22px;
          border: 0;
          border-radius: 8px;
          background: #702631;
          color: white;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          transition: 0.2s;
        }

        .pa-submit-area button:hover,
        .pa-success-actions button:hover {
          background: #4d1821;
          transform: translateY(-2px);
        }

        .pa-submit-area button:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .pa-error {
          margin-top: 20px;
          padding: 13px 15px;
          border-radius: 8px;
          background: #fff0ed;
          color: #a32d26;
          font-size: 13px;
        }

        .pa-success {
          max-width: 1000px;
          margin: 0 auto;
        }

        .pa-success-message {
          margin-bottom: 30px;
          padding: 30px;
          border: 1px solid #e6d9c7;
          border-radius: 14px;
          background: white;
          text-align: center;
        }

        .pa-success-icon {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          margin: 0 auto 15px;
          border-radius: 50%;
          background: #e7f4e8;
          color: #26733c;
          font-size: 25px;
          font-weight: 800;
        }

        .pa-success-message h2 {
          color: #63232c;
        }

        .pa-success-message p {
          color: #786c65;
          line-height: 1.7;
        }

        .pa-success-message > strong {
          display: block;
          margin: 18px 0;
          color: #8b642e;
          font-size: 20px;
          letter-spacing: 0.5px;
        }

        .pa-success-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 20px;
        }

        .pa-success-actions .pa-secondary-button {
          border: 1px solid #702631;
          background: white;
          color: #702631;
        }

        .pa-document {
          box-sizing: border-box;
          width: 210mm;
          min-height: 330mm;
          margin: 0 auto;
          padding: 15mm;
          background: white;
          color: #171717;
          font-family: "Times New Roman", serif;
          font-size: 11pt;
          line-height: 1.45;
          box-shadow: 0 5px 30px rgba(0, 0, 0, 0.12);
        }

        .pa-letterhead {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          text-align: center;
        }

        .pa-document-logo {
          width: 75px;
          height: 75px;
          object-fit: contain;
        }

        .pa-letterhead-text h1 {
          margin: 0 0 5px;
          color: #651f2a;
          font-size: 21pt;
          letter-spacing: 2px;
        }

        .pa-letterhead-text p {
          margin: 2px 0;
          font-size: 9pt;
        }

        .pa-letterhead-rule {
          height: 3px;
          margin: 12px 0 24px;
          border-top: 1px solid #171717;
          border-bottom: 1px solid #171717;
        }

        .pa-document-date {
          margin-bottom: 18px;
          text-align: right;
        }

        .pa-document-meta {
          margin-bottom: 20px;
        }

        .pa-document-meta div {
          display: grid;
          grid-template-columns: 75px 1fr;
          margin: 4px 0;
        }

        .pa-document-address {
          margin: 20px 0;
        }

        .pa-document-paragraph {
          margin: 12px 0;
          text-align: justify;
          text-indent: 35px;
        }

        .pa-document-table,
        .pa-contact-table {
          width: 100%;
          border-collapse: collapse;
          margin: 15px 0;
          font-size: 10.5pt;
        }

        .pa-document-table th,
        .pa-document-table td {
          padding: 8px;
          border: 1px solid #555;
          vertical-align: top;
          text-align: left;
        }

        .pa-document-table th:first-child {
          width: 28px;
          text-align: center;
        }

        .pa-document-table th:nth-child(2) {
          width: 145px;
        }

        .pa-document-table td p {
          margin: 0 0 9px;
        }

        .pa-document-table td p:last-child {
          margin-bottom: 0;
        }

        .pa-contact-table td {
          padding: 2px 5px;
          vertical-align: top;
        }

        .pa-contact-table td:first-child {
          width: 110px;
        }

        .pa-signatures {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
          margin-top: 35px;
          text-align: center;
        }

        .pa-signatures p {
          min-height: 40px;
          margin: 0;
        }

        .pa-sign-space {
          height: 75px;
        }

        .pa-signatures strong,
        .pa-signatures span {
          display: block;
        }

        .pa-signatures strong {
          text-decoration: underline;
        }

        .pa-document-footer {
          margin-top: 30px;
          padding-top: 8px;
          border-top: 1px solid #aaa;
          color: #6e2933;
          font-size: 9pt;
          text-align: center;
          letter-spacing: 1px;
        }

        @media (max-width: 700px) {
          .pa-grid {
            grid-template-columns: 1fr;
          }

          .pa-full {
            grid-column: auto;
          }

          .pa-submit-area {
            align-items: stretch;
            flex-direction: column;
          }

          .pa-submit-area button {
            width: 100%;
          }

          .pa-document {
            width: 100%;
            min-height: auto;
            padding: 20px;
            overflow-wrap: anywhere;
          }

          .pa-letterhead {
            flex-direction: column;
          }

          .pa-letterhead-text h1 {
            font-size: 17pt;
          }

          .pa-signatures {
            gap: 12px;
          }
        }

        @media print {
          @page {
            size: 210mm 330mm;
            margin: 0;
          }

          :global(body *) {
            visibility: hidden !important;
          }

          :global(body) {
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          #partnership-print,
          #partnership-print * {
            visibility: visible !important;
          }

          #partnership-print {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            min-height: 330mm !important;
            margin: 0 !important;
            padding: 15mm !important;
            box-shadow: none !important;
            background: white !important;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
    </section>
  );
}
