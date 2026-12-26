
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import NewsPopup from "../NewsPopup";

export const dynamic = "force-dynamic";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

function formatDate(value) {
  if (!value) return "Publikasi terbaru";

  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function BrandLogo({ logoUrl, className = "" }) {
  if (!logoUrl) return null;

  return (
    <img
      src={logoUrl}
      alt="Logo Aksara Bawana"
      className={className}
    />
  );
}

export default async function BeritaPage() {
  const [{ data: newsData, error }, { data: settingsData }] =
    await Promise.all([
      supabase
        .from("news")
        .select(
          "id, title, slug, excerpt, body, category, cover_image, author, published_at, created_at"
        )
        .eq("status", "published")
        .order("published_at", { ascending: false }),

      supabase
        .from("site_content")
        .select("content")
        .limit(1)
        .maybeSingle(),
    ]);

  const news = error ? [] : newsData || [];
  const logoUrl = settingsData?.content?.logo_url || "";
  const featured = news[0];
  const remainingNews = news.slice(1);

  const heroStyle = logoUrl
    ? {
        backgroundImage: `linear-gradient(90deg, rgba(25, 8, 12, 0.96) 0%, rgba(25, 8, 12, 0.82) 55%, rgba(25, 8, 12, 0.58) 100%), url("${logoUrl}")`,
        backgroundSize: "cover, min(75vw, 950px) auto",
        backgroundPosition: "center, right top",
        backgroundRepeat: "no-repeat",
      }
    : {};

  return (
    <main className="ab-news-page">
      <header className="ab-news-nav">
        <Link href="/" className="ab-news-brand">
          <BrandLogo
            logoUrl={logoUrl}
            className="ab-news-brand-logo"
          />
          <span>
            AKSARA <b>BAWANA</b>
            <small>CREATIVE PARTNERSHIP</small>
          </span>
        </Link>

        <nav className="ab-news-nav-links">
          <Link href="/">Beranda</Link>
          <a href="#publikasi">Publikasi</a>
          <a href="#tentang-news">Tentang Newsroom</a>
        </nav>

        <Link href="/" className="ab-news-nav-button">
          Kembali <span>↗</span>
        </Link>
      </header>

      <section
        className="ab-news-hero"
        style={heroStyle}
      >
        <div className="ab-news-hero-content">
          <div className="ab-news-overline">
            <span className="ab-news-live-dot" />
            AKSARA BAWANA DIGITAL PUBLICATION
          </div>

          <h1>
            Stories that
            <br />
            <span>move ideas.</span>
          </h1>

          <p>
            Menyajikan informasi, perspektif, dan cerita
            yang layak untuk diketahui. Selamat datang
            di ruang publikasi Aksara Bawana.
          </p>

          <a href="#publikasi" className="ab-news-hero-link">
            Jelajahi publikasi <span>↓</span>
          </a>
        </div>

        <div className="ab-news-hero-art" aria-hidden="true">
          <div className="ab-news-art-circle">
            {logoUrl ? (
              <BrandLogo
                logoUrl={logoUrl}
                className="ab-news-art-logo"
              />
            ) : (
              <span>AB</span>
            )}
          </div>
          <div className="ab-news-art-caption">
            <span>AB'S NEWSROOM</span>
            <span>IDEAS INTO IMPACT.</span>
          </div>
          <div className="ab-news-art-index">01 / 2026</div>
        </div>

        <div className="ab-news-hero-bottom">
          <span>INFORMATION</span>
          <span>INSPIRATION</span>
          <span>PUBLICATION</span>
          <span>AKSARA BAWANA © 2026</span>
        </div>
      </section>

      <section className="ab-news-content" id="publikasi">
        <div className="ab-news-section-heading">
          <div>
            <span className="ab-news-section-label">
              THE LATEST FROM US
            </span>
            <h2>Ruang <span>Publikasi.</span></h2>
            <p>
              Berbagai kabar dan cerita terbaru dari Aksara Bawana.
            </p>
          </div>

          <div className="ab-news-total">
            <strong>{String(news.length).padStart(2, "0")}</strong>
            <span>ARTICLES</span>
          </div>
        </div>

        {featured ? (
          <>
            <div className="ab-news-featured-layout">
              <div className="ab-news-featured-label">
                <span>01</span>
                <span>EDITOR'S PICK</span>
              </div>

              <div className="ab-news-featured-card">
                <NewsPopup item={featured} variant="featured" />
              </div>
            </div>

            {remainingNews.length > 0 && (
              <div className="ab-news-list-section">
                <div className="ab-news-list-heading">
                  <div>
                    <span className="ab-news-section-label">
                      MORE TO DISCOVER
                    </span>
                    <h3>Berita Terbaru</h3>
                  </div>
                  <span>
                    {String(remainingNews.length).padStart(2, "0")} STORIES
                  </span>
                </div>

                <div className="ab-news-card-grid">
                  {remainingNews.map((item, index) => (
                    <article className="ab-news-card" key={item.id}>
                      <div className="ab-news-card-number">
                        {String(index + 2).padStart(2, "0")}
                      </div>

                      <NewsPopup item={item} variant="default" />

                      <div className="ab-news-card-date">
                        {formatDate(item.published_at || item.created_at)}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="ab-news-empty">
            <BrandLogo
              logoUrl={logoUrl}
              className="ab-news-empty-logo"
            />
            <span>THE NEWSROOM</span>
            <h3>Belum ada publikasi.</h3>
            <p>
              Cerita terbaru Aksara Bawana akan hadir di ruang ini.
              Nantikan informasi berikutnya.
            </p>
            <Link href="/">Kembali ke beranda ↗</Link>
          </div>
        )}
      </section>

      <section className="ab-news-about" id="tentang-news">
        <div className="ab-news-about-mark">
          <BrandLogo
            logoUrl={logoUrl}
            className="ab-news-about-logo"
          />
        </div>
        <div>
          <span>ABOUT THE NEWSROOM</span>
          <h2>
            Setiap cerita punya ruang.
            <br />
            Setiap gagasan punya arti.
          </h2>
          <p>
            AB'S News merupakan ruang publikasi Aksara Bawana
            untuk menghadirkan informasi, cerita, dan gagasan
            kepada khalayak yang lebih luas.
          </p>
        </div>
        <Link href="/">KENALI AKSARA BAWANA ↗</Link>
      </section>

      <footer className="ab-news-footer">
        <Link href="/" className="ab-news-footer-brand">
          <BrandLogo
            logoUrl={logoUrl}
            className="ab-news-footer-logo"
          />
          AKSARA <b>BAWANA</b>
        </Link>
        <span>IDEAS INTO IMPACT.</span>
        <span>© {new Date().getFullYear()} AKSARA BAWANA</span>
      </footer>
    </main>
  );
}
