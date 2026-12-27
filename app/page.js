
import { createClient } from "@supabase/supabase-js";
import { DM_Sans } from "next/font/google";
import ScrollReveal from "./ScrollReveal";
import VisitorContactForm from "./VisitorContactForm";
import BusinessUnits from "./BusinessUnits";
import DirectorProfile from "./DirectorProfile";
import NewsPopup from "./NewsPopup";
import RecruitmentSection from "./RecruitmentSection";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const dynamic = "force-dynamic";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

function getYouTubeEmbedUrl(url) {
  if (!url) return "";

  try {
    const parsed = new URL(url);
    let videoId = "";

    if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v") || "";
      } else if (
        parsed.pathname.startsWith("/embed/") ||
        parsed.pathname.startsWith("/shorts/")
      ) {
        videoId = parsed.pathname.split("/")[2] || "";
      }
    }

    if (!/^[\w-]{11}$/.test(videoId)) return "";

    return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=1&rel=0&playsinline=1`;
  } catch {
    return "";
  }
}

// MENONJOLKAN KATA AKSARA DAN CAKRAWALA
function renderHeroTitle(value) {
  const words = String(value || "").split(/(\s+)/);

  return words.map((word, index) => {
    const match = word.match(/^(Aksara|Cakrawala)([.,!?;:]*)$/i);

    if (match) {
      return (
        <span
          key={index}
          className="hero-highlight-word"
          style={{
            color: "#F2C45E",
            fontFamily: "inherit",
            fontWeight: "inherit",
            display: "inline-block",
          }}
        >
          {match[1]}
          {match[2]}
        </span>
      );
    }

    return word;
  });
}

function ContactIcon({ type }) {
  const common = {
    viewBox: "0 0 24 24",
    width: "30",
    height: "30",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (type === "email") {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    );
  }

  if (type === "whatsapp") {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="M12 2a9.8 9.8 0 0 0-8.4 14.85L2.3 22l5.3-1.38A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.08-1.12l-.3-.18-3.15.82.84-3.07-.2-.32A8 8 0 1 1 12 20Zm4.4-5.98c-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.46-.4-.4-.54-.41h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.3.98 2.46c.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.5.58.18 1.1.15 1.5.09.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
      </svg>
    );
  }

  if (type === "instagram") {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle
          cx="17.5"
          cy="6.5"
          r="1"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    );
  }

  return (
    <svg {...common} fill="currentColor" stroke="none">
      <path d="M19.6 7.1a5.7 5.7 0 0 1-3.5-1.2v8.2a6.1 6.1 0 1 1-6.1-6.1c.4 0 .8 0 1.2.1v3.3a2.8 2.8 0 1 0 1.7 2.6V2h3.3c.2 2.1 1.5 3.8 3.4 4.4v.7Z" />
    </svg>
  );
}

function AdminUserIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="25"
      height="25"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="7.5" r="3.5" />
      <path d="M4.5 21v-1.5a7.5 7.5 0 0 1 15 0V21" />
    </svg>
  );
}

function normalizeSocialUrl(value, platform) {
  if (!value) return "";

  const input = String(value).trim();

  if (/^https?:\/\//i.test(input)) return input;

  const username = input.replace(/^@/, "");

  if (platform === "instagram") {
    return `https://www.instagram.com/${username}`;
  }

  return `https://www.tiktok.com/@${username}`;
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
        "id, title, slug, excerpt, body, category, cover_image, author, published_at, created_at"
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

  const whoWeAreVideo = getYouTubeEmbedUrl(
    content.who_we_are_video || ""
  );

  const email = content.contact_email || "aksarabawana@gmail.com";
  const phone = content.contact_phone || "";
  const instagram = content.instagram || "";
  const tiktok = content.tiktok || "";
  const logo = content.logo_url || "";

  const directorName = content.director_name || "";
  const directorTitle = content.director_title || "Direktur Utama";
  const directorPhoto = content.director_photo || "";
  const directorBio = content.director_bio || "";
  const organizationStructure = content.organization_structure || [];

  const heroBackground = content.hero_background || "";

  const ecosystemTitle =
    content.ecosystem_title || "Satu Ekosistem, Banyak Kemungkinan.";

  const ecosystemDescription =
    content.ecosystem_description ||
    "Tiga ruang yang bergerak bersama untuk menghadirkan nilai, karya, dan perubahan.";

  const whatsappNumber = phone.replace(/\D/g, "");

  return (
    <ScrollReveal>
      <main className={dmSans.className}>
        {/* FLOATING PILL NAVBAR */}
        <header className="navbar floating-navbar">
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

            <span>
              AKSARA <b>BAWANA</b>
            </span>
          </a>

          <nav>
            <a href="#beranda">Beranda</a>
            <a href="#tentang">Tentang</a>
            <a href="#layanan">Unit Usaha</a>
            <a href="#berita">Berita</a>
            <a href="#surat-kerjasama">Surat Kerja Sama</a>
            <a href="#kontak-kami">Kontak Kami</a>
          </nav>

          <a
            href="/admin"
            className="login-button"
            aria-label="Login Admin"
            title="Login Admin"
          >
            <AdminUserIcon />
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
            <div
              className="hero-label"
              style={{
                color: "#FFFFFF",
                textShadow:
                  "0 1px 0 rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.85), 0 0 10px rgba(0,0,0,0.4)",
                fontWeight: 700,
                letterSpacing: "0.16em",
              }}
            >
              <span className="live-dot" />
              CREATIVE PARTNERSHIP & COLLABORATION
            </div>

            <h1>{renderHeroTitle(slogan)}</h1>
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

          <DirectorProfile
            name={directorName}
            title={directorTitle}
            photo={directorPhoto}
            bio={directorBio}
            organization={organizationStructure}
          />

          <div className="hero-side-text">
            AKSARA BAWANA — CREATIVE NETWORK
          </div>
        </section>

        <section className="intro intro-with-video reveal" id="tentang">
          <div className="section-tag">01 / WHO WE ARE</div>

          <div className="intro-video">
            {whoWeAreVideo ? (
              <iframe
                src={whoWeAreVideo}
                title="Video Aksara Bawana — Who We Are"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                loading="lazy"
              />
            ) : (
              <div className="intro-video-empty">
                <span>AKSARA BAWANA</span>
                <p>Video profil belum ditambahkan.</p>
              </div>
            )}
          </div>

          <div className="intro-copy">
            <h2>
              Bukan sekadar kemitraan.
              <br />
              Kami adalah <span>ruang kemungkinan.</span>
            </h2>

            <p>{about}</p>

            <a href="#kontak-kami" className="text-link">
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

          <BusinessUnits units={content.business_units} />
        </section>

        {/* AB'S NEWS */}
        <section
          className="hot-news hot-news-editorial reveal"
          id="berita"
          style={{
            position: "relative",
            overflow: "hidden",
            backgroundImage: logo
              ? `linear-gradient(rgba(255,255,255,0.58), rgba(255,255,255,0.68)), url("${logo}")`
              : "none",
            backgroundSize: logo
              ? "100% 100%, min(115vw, 1500px) auto"
              : "auto",
            backgroundPosition: "center, calc(50% + 180px) -300px",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div className="hot-news-rule">
            <span>AB / NEWSROOM</span>
            <span>03 — LATEST STORIES</span>
          </div>

          <div className="hot-news-heading">
            <div>
              <div className="section-tag">03 / LATEST STORIES</div>
              <h2>
                AB'S <span>HOT NEWS.</span>
              </h2>
              <p>
                Cerita, informasi, dan gagasan terbaru dari ruang publikasi
                Aksara Bawana.
              </p>
            </div>

            <span className="hot-news-label">THE NEWSROOM / 2026</span>
          </div>

          {news.length > 0 ? (
            <div className="hot-news-editorial-grid">
              <div className="hot-news-featured">
                <NewsPopup item={news[0]} variant="featured" />
              </div>

              {news.length > 1 && (
                <div className="hot-news-secondary">
                  <div className="hot-news-secondary-heading">
                    <span>BERITA TERBARU</span>
                    <span>
                      {String(news.length - 1).padStart(2, "0")} STORIES
                    </span>
                  </div>

                  <div className="hot-news-secondary-list">
                    {news.slice(1).map((item) => (
                      <NewsPopup
                        item={item}
                        key={item.id}
                        variant="default"
                      />
                    ))}
                  </div>
                </div>
              )}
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

          <div className="hot-news-bottom">
            <span>INFORMASI TERKINI DARI AKSARA BAWANA</span>
            <a href="/berita" className="hot-news-explore">
              Jelajahi ruang berita <span>↗</span>
            </a>
          </div>

          <div className="hot-news-rule hot-news-rule-bottom">
            <span>AKSARA BAWANA</span>
            <span>IDEAS INTO IMPACT.</span>
          </div>
        </section>

        <section
          className="partnership-document reveal"
          id="surat-kerjasama"
        >
          <div className="section-tag">04 / PARTNERSHIP DOCUMENT</div>

          <h2>
            {content.partnership_title || "Jalin Kerja Sama Bersama Kami"}
          </h2>

          <p>
            {content.partnership_description ||
              "Unduh dokumen resmi permohonan kerja sama Aksara Bawana."}
          </p>

          {content.partnership_file ? (
            <a
              href={content.partnership_file}
              target="_blank"
              rel="noreferrer"
              className="primary-button"
            >
              Unduh Surat Kerja Sama ↗
            </a>
          ) : (
            <p className="partnership-unavailable">
              Dokumen surat kerja sama sedang dipersiapkan.
            </p>
          )}
        </section>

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

        <section
          className="contact contact-highlight reveal"
          id="kontak-kami"
        >
          <div className="contact-highlight-inner">
            <div className="section-tag">06 / LET'S CONNECT</div>

            <span className="contact-eyebrow">
              ✳ WE ARE OPEN FOR COLLABORATION
            </span>

            <h2>
              Punya gagasan?
              <br />
              <span>Mari mulai percakapan.</span>
            </h2>

            <p className="contact-intro">
              Jangan biarkan ide berhenti di kepala. Hubungi Aksara Bawana
              dan mari ciptakan sesuatu yang berdampak bersama.
            </p>

            <div className="contact-cards">
              <a className="contact-card contact-email" href={`mailto:${email}`}>
                <span className="contact-card-icon">
                  <ContactIcon type="email" />
                </span>
                <span className="contact-card-label">EMAIL</span>
                <strong>{email}</strong>
                <span className="contact-card-action">Kirim email ↗</span>
              </a>

              {phone && (
                <a
                  className="contact-card contact-whatsapp"
                  href={
                    whatsappNumber
                      ? `https://wa.me/${whatsappNumber}`
                      : undefined
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="contact-card-icon">
                    <ContactIcon type="whatsapp" />
                  </span>
                  <span className="contact-card-label">WHATSAPP</span>
                  <strong>{phone}</strong>
                  <span className="contact-card-action">Hubungi kami ↗</span>
                </a>
              )}

              {instagram && (
                <a
                  className="contact-card contact-instagram"
                  href={normalizeSocialUrl(instagram, "instagram")}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="contact-card-icon">
                    <ContactIcon type="instagram" />
                  </span>
                  <span className="contact-card-label">INSTAGRAM</span>
                  <strong>{instagram}</strong>
                  <span className="contact-card-action">Ikuti kami ↗</span>
                </a>
              )}

              {tiktok && (
                <a
                  className="contact-card contact-tiktok"
                  href={normalizeSocialUrl(tiktok, "tiktok")}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="contact-card-icon">
                    <ContactIcon type="tiktok" />
                  </span>
                  <span className="contact-card-label">TIKTOK</span>
                  <strong>{tiktok}</strong>
                  <span className="contact-card-action">Kunjungi profil ↗</span>
                </a>
              )}
            </div>

            <div className="contact-bottom-note">
              AKSARA BAWANA <span>•</span> IDEAS INTO IMPACT.
            </div>
          </div>
        </section>

        <div id="komunikasi">
          <VisitorContactForm />
        </div>

        <RecruitmentSection />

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

            <span>
              AKSARA <b>BAWANA</b>
            </span>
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
