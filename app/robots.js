
const baseUrl = "https://aksara-bawana.vercel.app";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/login/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
