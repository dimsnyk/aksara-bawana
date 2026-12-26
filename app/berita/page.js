
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import NewsPopup from "../NewsPopup";

export const dynamic = "force-dynamic";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default async function BeritaPage() {
  const { data, error } = await supabase
    .from("news")
    .select(
      "id, title, slug, excerpt, body, category, cover_image, author, published_at, created_at"
    )
    .eq("status", "published")
    .order("published_at", { ascending: false });

  const news = error ? [] : data || [];

  return (
    <main className="news-page">
      <header className="news-page-header">
        <Link href="/" className="news-page-brand">
          AKSARA <b>BAWANA</b>
        </Link>

        <Link href="/" className="news-back-link">
          ← Kembali ke Beranda
        </Link>
      </header>

      <section className="news-page-hero">
        <div className="section-tag">AKSARA BAWANA / PUBLICATION</div>
        <p className="news-page-kicker">THE NEWSROOM</p>

        <h1>
          AB'S <span>NEWS.</span>
        </h1>

        <p className="news-page-description">
          Ruang informasi, cerita, dan gagasan.
          Menghadirkan berbagai kabar dan publikasi
          dari Aksara Bawana.
        </p>

        <div className="news-page-counter">
          <span>OUR LATEST PUBLICATIONS</span>
          <strong>{String(news.length).padStart(2, "0")} STORIES</strong>
        </div>
      </section>

      <section className="news-page-content">
        <div className="news-page-section-heading">
          <div>
            <span className="section-tag">LATEST UPDATE</span>
            <h2>Berita & Publikasi</h2>
          </div>
          <span>AKSARA BAWANA NEWSROOM</span>
        </div>

        {news.length > 0 ? (
          <div className="news-page-grid">
            {news.map((item) => (
              <NewsPopup
                key={item.id}
                item={item}
                variant="default"
              />
            ))}
          </div>
        ) : (
          <div className="news-page-empty">
            <span>✳</span>
            <h3>Belum ada berita.</h3>
            <p>
              Publikasi terbaru akan ditampilkan di halaman ini.
            </p>
          </div>
        )}
      </section>

      <footer className="news-page-footer">
        <span>AKSARA BAWANA</span>
        <span>IDEAS INTO IMPACT.</span>
        <Link href="/">Kembali ke Beranda ↑</Link>
      </footer>
    </main>
  );
}
