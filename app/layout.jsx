import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "./contexts/AuthContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata = {
  title: "KomikDen - Platform Komik Terbaik",
  description: "Platform terbaik untuk membaca manga, manhwa, dan manhua online dengan koleksi lengkap dan kualitas HD",
  keywords: "manga, manhwa, manhua, komik, baca online, gratis, indonesia",
  authors: [{ name: "KomikDen Team" }],
  creator: "KomikDen",
  publisher: "KomikDen",
  openGraph: {
    title: "KomikDen - Platform Komik Terbaik",
    description: "Platform terbaik untuk membaca manga, manhwa, dan manhua online",
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "KomikDen - Platform Komik Terbaik",
    description: "Platform terbaik untuk membaca manga, manhwa, dan manhua online",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#8b3cff",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" data-theme="dark-purple" className="dark">
      <body className={`${inter.variable} antialiased font-sans bg-dark-purple-950 text-white selection:bg-purple-500/30 selection:text-purple-100`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
