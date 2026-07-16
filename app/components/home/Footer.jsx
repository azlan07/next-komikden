'use client';

import { memo } from 'react';

const Footer = memo(() => {
  return (
    <footer className="bg-brutal-dark">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          <div className="space-y-4">
            <h3 className="text-4xl font-black text-white uppercase tracking-tighter hover:text-brutal-pink transition-colors">
              KOMIKDEN
            </h3>
            <p className="text-brutal-lime font-mono font-bold bg-white p-2 inline-block border-2 border-brutal-dark">
              READ MANGA, MANHWA, AND MANHUA
            </p>
          </div>

          <div className="text-white font-black uppercase text-sm border-2 border-white p-4 hover:bg-white hover:text-brutal-dark transition-colors cursor-crosshair">
            © 2026 KOMIKDEN <br className="md:hidden" />
            <span className="hidden md:inline"> • </span>
            NO RIGHTS RESERVED (JUST KIDDING)
          </div>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer;