import "./globals.css";
import "./komikden.css";
import { ToastProvider } from "./contexts/ToastContext";
import ServiceWorkerRegistration from "./components/ServiceWorkerRegistration";

export const metadata = {
  title: "KomikDen · Katalog dan pembaca komik",
  manifest: "/manifest.json",
  description: "Cari, simpan, dan baca manga, manhwa, serta manhua dalam bahasa Indonesia.",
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
    title: "KomikDen · Katalog dan pembaca komik",
    description: "Katalog dan pembaca manga, manhwa, serta manhua.",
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
  viewportFit: "cover",
  themeColor: "#141310",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="dark">
      <head>
        {/* Preconnect Origins to reduce TBT, LCP, and handshake delays */}
        <link rel="preconnect" href="https://api.shinigami.io" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdn.shinigami.gg" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://be.komikcast.cc" crossOrigin="anonymous" />

      </head>
      <body className="antialiased bg-gray-950 text-white">
        <ServiceWorkerRegistration />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
