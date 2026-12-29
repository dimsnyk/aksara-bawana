
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

function formatDate(value) {
  if (!value) return "";

  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function NewsDetailPage({ params }) {
  const { slug } = await params;
  const identifier = decodeURIComponent(slug);

  // Cari berita berdasarkan slug terlebih dahulu.
  let { data: news } = await supabase
    .from("news")
    .select("*")
    .eq("slug", identifier)
    .eq("status", "published")
    .maybeSingle();

  // Jika tidak ditemukan, coba cari berdasarkan ID.
  if (!news) {
    const result = await supabase
      .from("news")
      .select("*")
      .eq("id", identifier)
      .eq("status", "published")
      .maybeSingle();

    news = result.data;
  }

  if (!news) notFound();

  return (
    <main className="news-detail-page">
      <article className="news-detail-container">
        <Link href="/berita" className="news-detail-back">
          ← Kembali ke ruang berita
        </Link>

        <header className="news-detail-header">
          <span className="news-detail-category">
            {news.category || "Berita"}
          </span>

          <h1>{news.title}</h1>

          <div className="news-detail-meta">
            <span>{news.author || "Aksara Bawana"}</span>
            <span>•</span>
            <time dateTime={news.published_at || news.created_at}>
              {formatDate(news.published_at || news.created_at)}
            </time>
          </div>
        </header>

        {news.cover_image && (
          <div className="news-detail-cover">
            <img src={news.cover_image} alt={news.title} />
          </div>
        )}

        {news.excerpt && (
          <p className="news-detail-excerpt">{news.excerpt}</p>
        )}

        <div className="news-detail-body">
          {String(news.body || "")
            .split(/\n+/)
            .filter((paragraph) => paragraph.trim())
            .map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
        </div>

        <footer className="news-detail-footer">
          <span>AKSARA BAWANA NEWSROOM</span>
          <Link href="/berita">Jelajahi berita lainnya ↗</Link>
        </footer>
      </article>
    </main>
  );
}
