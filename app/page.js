
const services = [
  {
    number: "01",
    title: "Aksara Bawana Media",
    description: "Publikasi berita, jurnalistik, dokumentasi, dan ruang informasi untuk setiap gagasan.",
    symbol: "✳",
  },
  {
    number: "02",
    title: "Aksara Bawana Edu",
    description: "Mengembangkan pendidikan, literasi, kreativitas, dan ruang belajar yang inspiratif.",
    symbol: "✦",
  },
  {
    number: "03",
    title: "Aksara Bawana Kreatif",
    description: "Menghadirkan layanan kreatif dan kolaborasi untuk kebutuhan komunikasi.",
    symbol: "◈",
  },
];

export default function Home() {
  return (
    <main>
      <header className="navbar">
        <a className="brand" href="/">
          <span className="brand-mark">A.</span>
          <span>AKSARA <b>BAWANA</b></span>
        </a>

        <nav>
          <a href="#beranda">Beranda</a>
          <a href="#tentang">Tentang</a>
          <a href="#layanan">Unit Usaha</a>
          <a href="#kolaborasi">Kolaborasi</a>
        </nav>

        <a href="/admin" className="login-button">
          Login Admin <span>↗</span>
        </a>
      </header>

      <section className="hero" id="beranda">
        <div className="hero-content">
          <div className="hero-label">
            <span className="live-dot" />
            CREATIVE PARTNERSHIP & COLLABORATION
          </div>

          <h1>
            Setiap Gagasan
            <br />
            Punya <span>Ruang.</span>
          </h1>

          <p>
            Kami merangkai ide, menghadirkan cerita, dan
            membangun kolaborasi melalui media, pendidikan,
            serta kreativitas.
          </p>

          <div className="hero-actions">
            <a href="#layanan" className="primary-button">
              Jelajahi Kami <span>↗</span>
            </a>
            <a href="#tentang" className="secondary-button">
              Kenali Aksara Bawana
            </a>
          </div>

          <div className="hero-footnote">
            <span>IDEAS INTO IMPACT.</span>
            <span>EST. AKSARA BAWANA</span>
          </div>
        </div>

        <div className="hero-art">
          <div className="art-circle circle-one" />
          <div className="art-circle circle-two" />
          <div className="art-square">
            <span>A</span>
          </div>
          <div className="art-sticker">CREATE<br />CONNECT<br />GROW.</div>
          <div className="art-caption">RUANG KOLABORASI<br />TANPA BATAS</div>
          <div className="art-star">✳</div>
        </div>

        <div className="hero-side-text">AKSARA BAWANA — CREATIVE NETWORK</div>
      </section>

      <section className="intro" id="tentang">
        <div className="section-tag">01 / WHO WE ARE</div>
        <div>
          <h2>
            Bukan sekadar kemitraan.
            <br />
            Kami adalah <span>ruang kemungkinan.</span>
          </h2>
          <p>
            Aksara Bawana merupakan kemitraan yang menaungi
            unit usaha di bidang media, pendidikan, dan
            layanan kreatif. Kami membuka ruang bagi
            kolaborasi untuk tumbuh menjadi karya dan
            memberikan dampak yang lebih luas.
          </p>
          <a href="#kolaborasi" className="text-link">
            Mari berkolaborasi <span>↗</span>
          </a>
        </div>
      </section>

      <section className="services" id="layanan">
        <div className="services-heading">
          <div>
            <div className="section-tag">02 / WHAT WE DO</div>
            <h2>Satu ekosistem.<br /><span>Banyak kemungkinan.</span></h2>
          </div>
          <p>
            Tiga ruang yang bergerak bersama untuk
            menghadirkan nilai, karya, dan perubahan.
          </p>
        </div>

        <div className="service-grid">
          {services.map((service) => (
            <article className="service-card" key={service.number}>
              <div className="card-top">
                <span>{service.number}</span>
                <span className="service-symbol">{service.symbol}</span>
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <a href="#kolaborasi" aria-label={`Informasi ${service.title}`}>
                ↗
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="statement">
        <div className="statement-shape">✳</div>
        <div className="section-tag">03 / OUR BELIEF</div>
        <h2>
          Gagasan tidak seharusnya berhenti
          <span> hanya menjadi gagasan.</span>
        </h2>
        <p>
          Kami percaya bahwa kolaborasi adalah awal
          dari sesuatu yang lebih besar.
        </p>
      </section>

      <section className="contact" id="kolaborasi">
        <div className="section-tag">04 / LET'S WORK TOGETHER</div>
        <h2>
          Punya ide?
          <br />
          <span>Mari wujudkan bersama.</span>
        </h2>
        <p>
          Setiap kolaborasi dimulai dari sebuah percakapan.
          Kami siap mendengar gagasanmu.
        </p>
        <a
          href="mailto:aksarabawana@gmail.com"
          className="primary-button"
        >
          Hubungi Aksara Bawana <span>↗</span>
        </a>
      </section>

      <footer className="footer">
        <a className="brand footer-brand" href="/">
          <span className="brand-mark">A.</span>
          <span>AKSARA <b>BAWANA</b></span>
        </a>
        <p>Ideas into impact. © {new Date().getFullYear()} Aksara Bawana.</p>
        <a href="#beranda">Kembali ke atas ↑</a>
      </footer>
    </main>
  );
}
