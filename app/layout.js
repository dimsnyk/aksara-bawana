
import "./globals.css";

export const metadata = {
  title: "Aksara Bawana | Ruang Kolaborasi dan Kreativitas",
  description:
    "Aksara Bawana merupakan kemitraan yang menaungi unit usaha media, pendidikan, dan layanan kreatif.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
