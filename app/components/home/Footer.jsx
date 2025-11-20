'use client';

import { 
  HeartIcon, 
  BookOpenIcon, 
  GlobeAltIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline';

/**
 * Modern Footer Component with Dark Purple Theme
 */
const Footer = () => {
  const footerLinks = {
    explore: [
      { name: 'Beranda', href: '/' },
      { name: 'Manga Terbaru', href: '/latest' },
      { name: 'Manga Populer', href: '/popular' },
      { name: 'Semua Genre', href: '/genres' }
    ],
    categories: [
      { name: 'Action', href: '/genre/action' },
      { name: 'Romance', href: '/genre/romance' },
      { name: 'Fantasy', href: '/genre/fantasy' },
      { name: 'Slice of Life', href: '/genre/slice-of-life' }
    ],
    support: [
      { name: 'Bantuan', href: '/help' },
      { name: 'Kontak', href: '/contact' },
      { name: 'Kebijakan Privasi', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' }
    ]
  };

  return (
    <footer className="relative bg-gradient-to-br from-dark-purple-950 via-purple-midnight-950 to-dark-purple-900 border-t border-purple-500/20">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-purple-400/5 rounded-full blur-2xl"></div>
      </div>

      <div className="relative container mx-auto px-4 py-16">
        {/* Top Section */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BookOpenIcon className="h-8 w-8 text-purple-400" />
              <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-purple-500 bg-clip-text text-transparent">
                KomikDen
              </h3>
              <div className="badge bg-purple-500/20 text-purple-300 border-purple-400/30">v2.0</div>
            </div>
            <p className="text-purple-200/70 leading-relaxed">
              Platform terbaik untuk membaca manga, manhwa, dan manhua favorit Anda. 
              Nikmati ribuan judul berkualitas tinggi dengan update harian.
            </p>
            <div className="flex gap-3">
              <button className="btn btn-circle btn-sm bg-purple-500/20 border-purple-400/30 text-purple-300 hover:bg-purple-500/30 hover:border-purple-400">
                <GlobeAltIcon className="h-4 w-4" />
              </button>
              <button className="btn btn-circle btn-sm bg-purple-500/20 border-purple-400/30 text-purple-300 hover:bg-purple-500/30 hover:border-purple-400">
                <EnvelopeIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h4 className="font-semibold text-white mb-4 flex items-center gap-2">
              <BookOpenIcon className="h-5 w-5 text-purple-400" />
              Jelajahi
            </h4>
            <ul className="space-y-3">
              {footerLinks.explore.map((link, index) => (
                <li key={index}>
                  <a 
                    href={link.href}
                    className="text-purple-200/70 hover:text-purple-300 transition-colors duration-200 text-sm block"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Category Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">
              Genre Populer
            </h4>
            <ul className="space-y-3">
              {footerLinks.categories.map((link, index) => (
                <li key={index}>
                  <a 
                    href={link.href}
                    className="text-purple-200/70 hover:text-purple-300 transition-colors duration-200 text-sm block"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">
              Bantuan & Info
            </h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link, index) => (
                <li key={index}>
                  <a 
                    href={link.href}
                    className="text-purple-200/70 hover:text-purple-300 transition-colors duration-200 text-sm block"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-8 border-y border-purple-500/20">
          {[
            { label: 'Total Manga', value: '10,000+' },
            { label: 'Chapter Dibaca', value: '1M+' },
            { label: 'Pembaca Aktif', value: '50K+' },
            { label: 'Rating Rata-rata', value: '4.8/5' }
          ].map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-2xl font-bold text-purple-300 mb-1">{stat.value}</div>
              <div className="text-sm text-purple-200/60">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row items-center justify-between pt-8 gap-4">
          <div className="text-center md:text-left">
            <p className="text-purple-200/60 text-sm">
              © 2024 KomikDen. All rights reserved.
            </p>
            <p className="text-purple-200/50 text-xs mt-1">
              Built with{' '}
              <HeartIcon className="inline h-3 w-3 text-red-400 mx-1" />
              using Next.js & TailwindCSS
            </p>
          </div>
          <div className="text-center md:text-right">
            <p className="text-purple-200/60 text-sm">
              Develop by Lann
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;