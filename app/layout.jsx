import "./globals.css";
import "../public/theme.css";
import "./komikden.css";
import { ToastProvider } from "./contexts/ToastContext";
import ServiceWorkerRegistration from "./components/ServiceWorkerRegistration";
import SiteFooter from "./components/SiteFooter";

export const metadata = {
  title: "KomikDen v2 new · Katalog dan pembaca komik",
  manifest: "/manifest.json",
  description: "Cari, simpan, dan baca manga, manhwa, serta manhua dalam bahasa Indonesia.",
  keywords: "manga, manhwa, manhua, komik, baca online, gratis, indonesia",
  authors: [{ name: "utiedev" }],
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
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
      { url: "/icons/komikden.svg?v=3", sizes: "any", type: "image/svg+xml" },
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
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#0d171d" suppressHydrationWarning />
        {/* The startup script runs before the first paint to apply the stored theme. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/theme.js"></script>
        {/* Preconnect Origins to reduce TBT, LCP, and handshake delays */}
        <link rel="preconnect" href="https://api.shinigami.io" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdn.shinigami.gg" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://be.komikcast.cc" crossOrigin="anonymous" />

      </head>
      <body className="antialiased kd-shell">
        <ServiceWorkerRegistration />
        <ToastProvider>{children}<SiteFooter /></ToastProvider>
      </body>
    </html>
  );
}
