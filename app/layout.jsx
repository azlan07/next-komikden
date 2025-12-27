import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "./contexts/AuthContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata = {
  title: "KomikDen - Platform Komik Terbaik",
  description: "Platform terbaik untuk membaca manga, manhwa, dan manhua online dengan koleksi lengkap",
  keywords: "manga, manhwa, manhua, komik, baca online, gratis, indonesia",
  authors: [{ name: "KomikDen Team" }],
  openGraph: {
    title: "KomikDen - Platform Komik Terbaik",
    description: "Platform terbaik untuk membaca manga, manhwa, dan manhua online",
    type: "website",
    locale: "id_ID",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#030712",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="dark">
      <body className={`${inter.variable} font-sans antialiased bg-gray-950 text-white`}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
