
const baseUrl = "https://aksarabawana.web.id";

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
