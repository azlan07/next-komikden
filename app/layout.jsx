import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "./contexts/AuthContext";
import { ToastProvider } from "./contexts/ToastContext";
import ServiceWorkerRegistration from "./components/ServiceWorkerRegistration";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata = {
  title: "KomikDen - Platform Komik Terbaik",
  description: "Platform terbaik untuk membaca manga, manhwa, dan manhua online dengan koleksi lengkap",
  keywords: "manga, manhwa, manhua, komik, baca online, gratis, indonesia",
  authors: [{ name: "KomikDen Team" }],
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "KomikDen",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    title: "KomikDen - Platform Komik Terbaik",
    description: "Platform terbaik untuk membaca manga, manhwa, dan manhua online",
    type: "website",
    locale: "id_ID",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/icon-152x152.png", sizes: "152x152", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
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
      <head>
        {/* Preconnect Origins to reduce TBT, LCP, and handshake delays */}
        <link rel="preconnect" href="https://api.shngm.io" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdn.shngm.io" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://commento.shngm.io" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://be.komikcast.cc" crossOrigin="anonymous" />

        {/* Load manifest asynchronously using use-credentials to prevent critical request chaining blocking */}
        <link rel="manifest" href="/manifest.json" crossOrigin="use-credentials" />
      </head>
      <body className={`${inter.variable} font-sans antialiased bg-gray-950 text-white`}>
        <ServiceWorkerRegistration />
        <AuthProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
