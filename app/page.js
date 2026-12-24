
import { createClient } from "@supabase/supabase-js";
import ScrollReveal from "./ScrollReveal";

export const dynamic = "force-dynamic";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const services = [
  {
    number: "01",
    title: "Aksara Bawana Media",
    description:
      "Publikasi berita, jurnalistik, dokumentasi, dan ruang informasi untuk setiap gagasan.",
    symbol: "✳",
  },
  {
    number: "02",
    title: "Aksara Bawana Edu",
    description:
      "Mengembangkan pendidikan, literasi, kreativitas, dan ruang belajar yang inspiratif.",
    symbol: "✦",
  },
  {
    number: "03",
    title: "Aksara Bawana Kreatif",
    description:
      "Menghadirkan layanan kreatif dan kolaborasi untuk kebutuhan komunikasi.",
    symbol: "◈",
  },
];

function formatDate(value) {
  if (!value) return "";

  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function Home() {
  const [{ data: contentData }, { data: newsData }] = await Promise.all([
    supabase
      .from("site_content")
      .select("content")
      .limit(1)
      .maybeSingle(),

    supabase
      .from("news")
      .select(
        "id, title, slug, excerpt, category, cover_image, author, published_at, created_at"
      )
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(6),
  ]);

  const content = contentData?.content || {};
  const news = newsData || [];

  const slogan = content.slogan || "Setiap Gagasan Punya Ruang.";
  const description =
    content.description ||
    "Kami merangkai ide, menghadirkan cerita, dan membangun kolaborasi melalui media, pendidikan, serta kreativitas.";

  const about =
    content.about ||
    "Aksara Bawana merupakan kemitraan yang menaungi unit usaha di bidang media, pendidikan, dan layanan kreatif. Kami membuka ruang bagi kolaborasi untuk tumbuh menjadi karya dan memberikan dampak yang lebih luas.";

  const email = content.contact_email || "aksarabawana@gmail.com";

  const logo = content.logo_url || "";
  const directorName = content.director_name || "";
  const directorTitle = content.director_title || "Direktur Utama";
  const directorPhoto = content.director_photo || "";
  const heroBackground = content.hero_background || "";

  const ecosystemTitle =
    content.ecosystem_title || "Satu Ekosistem, Banyak Kemungkinan.";

  const ecosystemDescription =
    content.ecosystem_description ||
    "Tiga ruang yang bergerak bersama untuk menghadirkan nilai, karya, dan perubahan.";

  return (
    <ScrollReveal>
      <main>
        <header className="navbar">
          <a className="brand" href="/">
            {logo ? (
              <img
                src={logo}
                alt="Logo Aksara Bawana"
                className="navbar-logo"
              />
            ) : (
              <span className="brand-mark">A.</span>
            )}
            <span>AKSARA <b>BAWANA</b></span>
          </a>

          <nav>
            <a href="#beranda">Beranda</a>
            <a href="#tentang">Tentang</a>
            <a href="#layanan">Unit Usaha</a>
            <a href="#berita">Berita</a>
            <a href="#kolaborasi">Kolaborasi</a>
          </nav>

          <a href="/admin" className="login-button">
            Login Admin <span>↗</span>
          </a>
        </header>

        <section
          className="hero reveal"
          id="beranda"
          style={
            heroBackground
              ? {
                  backgroundImage: `linear-gradient(90deg, rgba(35, 8, 12, 0.94) 0%, rgba(75, 13, 22, 0.82) 55%, rgba(35, 8, 12, 0.58) 100%), url("${heroBackground}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }
              : undefined
          }
        >
          <div className="hero-content">
            <div className="hero-label">
              <span className="live-dot" />
              CREATIVE PARTNERSHIP & COLLABORATION
            </div>

            <h1>{slogan}</h1>

            <p>{description}</p>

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

          <div className="hero-director">
            {directorPhoto ? (
              <img
                src={directorPhoto}
                alt={directorName || "Direktur Utama Aksara Bawana"}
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
              <h2>{directorName || "Aksara Bawana"}</h2>
              <p>{directorTitle}</p>
            </div>
          </div>

          <div className="hero-side-text">
            AKSARA BAWANA — CREATIVE NETWORK
          </div>
        </section>

        <section className="intro reveal" id="tentang">
          <div className="section-tag">01 / WHO WE ARE</div>
          <div>
            <h2>
              Bukan sekadar kemitraan.
              <br />
              Kami adalah <span>ruang kemungkinan.</span>
            </h2>

            <p>{about}</p>

            <a href="#kolaborasi" className="text-link">
              Mari berkolaborasi <span>↗</span>
            </a>
          </div>
        </section>

        {(content.vision || content.mission) && (
          <section className="content-values reveal">
            {content.vision && (
              <article className="reveal">
                <span className="section-tag">OUR VISION</span>
                <h2>Visi Kami</h2>
                <p>{content.vision}</p>
              </article>
            )}

            {content.mission && (
              <article className="reveal">
                <span className="section-tag">OUR MISSION</span>
                <h2>Misi Kami</h2>
                <p>{content.mission}</p>
              </article>
            )}
          </section>
        )}

        <section className="services reveal" id="layanan">
          <div className="services-heading">
            <div>
              <div className="section-tag">02 / WHAT WE DO</div>
              <h2>{ecosystemTitle}</h2>
            </div>

            <p>{ecosystemDescription}</p>
          </div>

          <div className="service-grid">
            {services.map((service) => (
              <article
                className="service-card reveal"
                key={service.number}
              >
                <div className="card-top">
                  <span>{service.number}</span>
                  <span className="service-symbol">{service.symbol}</span>
                </div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <a
                  href="#kolaborasi"
                  aria-label={`Informasi ${service.title}`}
                >
                  ↗
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="hot-news reveal" id="berita">
          <div className="hot-news-heading">
            <div>
              <div className="section-tag">03 / LATEST STORIES</div>
              <h2>
                AB'S <span>HOT NEWS.</span>
              </h2>
              <p>
                Cerita, informasi, dan berbagai gagasan terbaru
                dari ruang publikasi Aksara Bawana.
              </p>
            </div>
            <span className="hot-news-label">THE NEWSROOM</span>
          </div>

          {news.length > 0 ? (
            <div className="hot-news-grid">
              {news.map((item) => (
                <article
                  className="hot-news-card reveal"
                  key={item.id}
                >
                  {item.cover_image ? (
                    <div className="hot-news-image">
                      <img src={item.cover_image} alt={item.title} />
                    </div>
                  ) : (
                    <div className="hot-news-placeholder">
                      <span>A.</span>
                      <small>AKSARA BAWANA MEDIA</small>
                    </div>
                  )}

                  <div className="hot-news-card-content">
                    <div className="hot-news-meta">
                      <span>{item.category || "Berita"}</span>
                      <span>
                        {formatDate(item.published_at || item.created_at)}
                      </span>
                    </div>

                    <h3>{item.title}</h3>

                    <p>
                      {item.excerpt ||
                        "Baca informasi dan cerita terbaru dari Aksara Bawana."}
                    </p>

                    <div className="hot-news-author">
                      {item.author || "Redaksi Aksara Bawana"}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="hot-news-empty">
              <span>✳</span>
              <h3>Stories are coming.</h3>
              <p>
                Berita terbaru akan segera hadir di ruang publikasi
                Aksara Bawana.
              </p>
            </div>
          )}
        </section>

        {content.partnership_file && (
          <section className="partnership-document reveal">
            <div className="section-tag">04 / PARTNERSHIP DOCUMENT</div>
            <h2>
              {content.partnership_title || "Jalin Kerja Sama Bersama Kami"}
            </h2>
            <p>
              {content.partnership_description ||
                "Unduh dokumen resmi permohonan kerja sama Aksara Bawana."}
            </p>
            <a
              href={content.partnership_file}
              target="_blank"
              rel="noreferrer"
              className="primary-button"
            >
              Unduh Surat Kerja Sama ↗
            </a>
          </section>
        )}

        <section className="statement reveal">
          <div className="statement-shape">✳</div>
          <div className="section-tag">05 / OUR BELIEF</div>
          <h2>
            Gagasan tidak seharusnya berhenti
            <span> hanya menjadi gagasan.</span>
          </h2>
          <p>
            Kami percaya bahwa kolaborasi adalah awal
            dari sesuatu yang lebih besar.
          </p>
        </section>

        <section className="contact reveal" id="kolaborasi">
          <div className="section-tag">06 / LET'S WORK TOGETHER</div>
          <h2>
            Punya ide?
            <br />
            <span>Mari wujudkan bersama.</span>
          </h2>
          <p>
            Setiap kolaborasi dimulai dari sebuah percakapan.
            Kami siap mendengar gagasanmu.
          </p>

          <a href={`mailto:${email}`} className="primary-button">
            Hubungi Aksara Bawana <span>↗</span>
          </a>

          <div className="contact-details">
            <p>Email: {email}</p>
            {content.contact_phone && (
              <p>WhatsApp: {content.contact_phone}</p>
            )}
            {content.instagram && (
              <p>Instagram: {content.instagram}</p>
            )}
            {content.tiktok && (
              <p>TikTok: {content.tiktok}</p>
            )}
          </div>
        </section>

        <footer className="footer reveal">
          <a className="brand footer-brand" href="/">
            {logo ? (
              <img
                src={logo}
                alt="Logo Aksara Bawana"
                className="navbar-logo"
              />
            ) : (
              <span className="brand-mark">A.</span>
            )}
            <span>AKSARA <b>BAWANA</b></span>
          </a>

          <p>
            Ideas into impact. © {new Date().getFullYear()} Aksara Bawana.
          </p>

          <a href="#beranda">Kembali ke atas ↑</a>
        </footer>
      </main>
    </ScrollReveal>
  );
}
