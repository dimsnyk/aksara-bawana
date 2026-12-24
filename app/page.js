
export default function Home() {
  return (
    <main>
      <header className="navbar">
        <a href="/" className="logo">AKSARA BAWANA</a>
        <nav>
          <a href="#beranda">Beranda</a>
          <a href="#tentang">Tentang</a>
          <a href="#layanan">Layanan</a>
          <a href="#kontak">Kontak</a>
        </nav>
      </header>

      <section className="hero" id="beranda">
        <p className="eyebrow">KEMITRAAN KREATIF DAN PROFESIONAL</p>
        <h1>Merangkai Gagasan,<br />Membangun Perubahan.</h1>
        <p>
          Aksara Bawana hadir sebagai ruang kolaborasi
          untuk media, pendidikan, dan pengembangan
          kreativitas.
        </p>
        <a className="cta" href="#tentang">Jelajahi Aksara Bawana</a>
      </section>

      <section className="section" id="tentang">
        <p className="eyebrow">TENTANG KAMI</p>
        <h2>Berawal dari gagasan,<br />bertumbuh melalui kolaborasi.</h2>
        <p>
          Aksara Bawana merupakan kemitraan yang menaungi
          berbagai unit usaha dalam bidang media,
          pendidikan, dan layanan kreatif. Kami percaya
          bahwa setiap gagasan memiliki potensi untuk
          memberikan dampak yang lebih luas.
        </p>
      </section>

      <section className="section services" id="layanan">
        <p className="eyebrow">UNIT USAHA</p>
        <h2>Ruang untuk bertumbuh.</h2>

        <div className="service-grid">
          <article>
            <span>01</span>
            <h3>Aksara Bawana Media</h3>
            <p>Ruang publikasi, jurnalistik, pemberitaan,
              dan dokumentasi kegiatan.</p>
          </article>

          <article>
            <span>02</span>
            <h3>Aksara Bawana Edu</h3>
            <p>Layanan dan pengembangan di bidang
              pendidikan serta literasi.</p>
          </article>

          <article>
            <span>03</span>
            <h3>Aksara Bawana Kreatif</h3>
            <p>Kolaborasi dan layanan kreatif untuk
              mendukung kebutuhan komunikasi.</p>
          </article>
        </div>
      </section>

      <section className="contact" id="kontak">
        <p className="eyebrow">MARI BERKOLABORASI</p>
        <h2>Setiap gagasan layak mendapatkan ruang.</h2>
        <p>Hubungi kami dan mulai kolaborasi bersama Aksara Bawana.</p>
        <a className="cta" href="mailto:aksarabawana@gmail.com">
          Hubungi Kami
        </a>
      </section>

      <footer>
        © {new Date().getFullYear()} Aksara Bawana. All rights reserved.
      </footer>
    </main>
  );
}
