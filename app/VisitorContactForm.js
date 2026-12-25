
"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function VisitorContactForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    kind: "Pertanyaan Umum",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setStatus("");

    const { error } = await supabase.from("inquiries").insert([
      {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        organization: form.organization.trim(),
        kind: form.kind,
        subject: form.subject.trim(),
        message: form.message.trim(),
      },
    ]);

    setLoading(false);

    if (error) {
      console.error("Gagal mengirim pesan:", error);
      setStatus("Pesan belum berhasil dikirim. Silakan coba kembali.");
      return;
    }

    setStatus("Pesan berhasil dikirim! Terima kasih telah menghubungi Aksara Bawana.");

    setForm({
      name: "",
      email: "",
      phone: "",
      organization: "",
      kind: "Pertanyaan Umum",
      subject: "",
      message: "",
    });
  }

  return (
    <section className="visitor-communication reveal" id="komunikasi">
      <div className="visitor-heading">
        <div className="section-tag">07 / VISITOR COMMUNICATION</div>
        <h2>
          Ada yang ingin
          <br />
          <span>disampaikan?</span>
        </h2>
        <p>
          Kami terbuka untuk pertanyaan, masukan, penawaran,
          maupun peluang kolaborasi. Kirimkan pesanmu kepada tim kami.
        </p>
      </div>

      <form className="visitor-form" onSubmit={handleSubmit}>
        <div className="visitor-form-grid">
          <label>
            Nama Lengkap *
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Nama kamu"
              required
              maxLength={120}
            />
          </label>

          <label>
            Email *
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="nama@email.com"
              required
              maxLength={255}
            />
          </label>

          <label>
            Nomor WhatsApp
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="08xxxxxxxxxx"
              maxLength={30}
            />
          </label>

          <label>
            Instansi / Organisasi
            <input
              type="text"
              name="organization"
              value={form.organization}
              onChange={handleChange}
              placeholder="Nama instansi (opsional)"
              maxLength={150}
            />
          </label>
        </div>

        <label>
          Keperluan Komunikasi *
          <select
            name="kind"
            value={form.kind}
            onChange={handleChange}
            required
          >
            <option value="Pertanyaan Umum">Pertanyaan Umum</option>
            <option value="Kerja Sama">Kerja Sama</option>
            <option value="Publikasi">Publikasi</option>
            <option value="Pendidikan">Pendidikan</option>
            <option value="Penawaran">Penawaran</option>
            <option value="Kritik dan Saran">Kritik dan Saran</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </label>

        <label>
          Subjek Pesan *
          <input
            type="text"
            name="subject"
            value={form.subject}
            onChange={handleChange}
            placeholder="Tuliskan subjek pesan"
            required
            maxLength={200}
          />
        </label>

        <label>
          Isi Pesan *
          <textarea
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="Ceritakan hal yang ingin kamu sampaikan..."
            rows={6}
            required
            maxLength={5000}
          />
        </label>

        <div className="visitor-submit">
          <button type="submit" disabled={loading}>
            {loading ? "Mengirim Pesan..." : "Kirim Pesan ↗"}
          </button>
          <span>Pesanmu akan diteruskan kepada tim Aksara Bawana.</span>
        </div>

        {status && (
          <div
            className={`visitor-status ${
              status.startsWith("Pesan berhasil") ? "success" : "error"
            }`}
            role="status"
          >
            {status}
          </div>
        )}
      </form>
    </section>
  );
}
