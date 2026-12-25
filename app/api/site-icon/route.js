
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const response = await fetch(
      `${supabaseUrl}/rest/v1/site_content?select=content&limit=1`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return new Response("Logo tidak ditemukan", { status: 404 });
    }

    const rows = await response.json();
    const logoUrl = rows?.[0]?.content?.logo_url;

    if (!logoUrl) {
      return new Response("Logo belum diunggah", { status: 404 });
    }

    const imageResponse = await fetch(logoUrl, {
      cache: "no-store",
    });

    if (!imageResponse.ok) {
      return new Response("Gagal mengambil logo", { status: 404 });
    }

    return new Response(await imageResponse.arrayBuffer(), {
      headers: {
        "Content-Type":
          imageResponse.headers.get("content-type") || "image/png",
        "Cache-Control": "public, max-age=300, s-maxage=300",
      },
    });
  } catch (error) {
    return new Response("Terjadi kesalahan", { status: 500 });
  }
}
