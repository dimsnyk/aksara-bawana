
import "./globals.css";
import CustomerServiceWidget from "./CustomerServiceWidget";

const siteUrl = "https://aksara-bawana.vercel.app";

export const metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Aksara Bawana | Ruang Kolaborasi dan Kreativitas",
    template: "%s | Aksara Bawana",
  },

  description:
    "Aksara Bawana adalah ruang kolaborasi yang menaungi unit usaha media, pendidikan, dan layanan kreatif untuk menghadirkan gagasan, informasi, serta karya yang berdampak.",

  applicationName: "Aksara Bawana",

  keywords: [
    "Aksara Bawana",
    "Aksara Bawana Indonesia",
    "media kreatif",
    "layanan kreatif",
    "pendidikan",
    "kolaborasi kreatif",
    "berita pendidikan",
    "AB's News",
  ],

  authors: [
    {
      name: "Aksara Bawana",
      url: siteUrl,
    },
  ],

  creator: "Aksara Bawana",
  publisher: "Aksara Bawana",

  icons: {
    icon: "/api/site-icon",
  },

  verification: {
    google: "Ho7Kp81XuNUKlnw1PdM72_O20R9sbserZERtSHwbOCo",
  },

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "Aksara Bawana",
    title: "Aksara Bawana | Ruang Kolaborasi dan Kreativitas",
    description:
      "Ruang kolaborasi yang menaungi media, pendidikan, dan layanan kreatif.",
  },

  twitter: {
    card: "summary_large_image",
    title: "Aksara Bawana | Ruang Kolaborasi dan Kreativitas",
    description:
      "Ruang kolaborasi yang menaungi media, pendidikan, dan layanan kreatif.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        {children}
        <CustomerServiceWidget />
      </body>
    </html>
  );
}
