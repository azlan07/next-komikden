'use client';

import { SparklesIcon, BookOpenIcon, FireIcon, StarIcon } from '@heroicons/react/24/outline';

const HeroSection = () => {
  return (
    <section className="relative bg-brutal-bg py-12 md:py-20 border-b-8 border-brutal-dark overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#000 2px, transparent 2px)', backgroundSize: '30px 30px' }}></div>
      
      <div className="relative container mx-auto px-4 z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          
          {/* Main Content */}
          <div className="space-y-8 flex flex-col items-center">
            <div className="inline-block px-4 py-2 bg-brutal-lime border-4 border-brutal-dark shadow-brutal-sm transform -rotate-2">
              <span className="font-black text-brutal-dark uppercase tracking-widest">BACA KOMIK GRATIS SEKARANG</span>
            </div>

            <h1 className="text-6xl md:text-8xl font-black text-brutal-dark leading-none tracking-tighter uppercase">
              <span className="block">WELCOME</span>
              <span className="block text-white" style={{ textShadow: '4px 4px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000' }}>TO</span>
              <span className="block bg-brutal-pink px-4 py-2 border-8 border-brutal-dark shadow-brutal inline-block mt-2 transform rotate-1 hover:-rotate-1 transition-transform">KOMIKDEN</span>
            </h1>
            
            <p className="text-xl md:text-2xl font-bold font-mono text-brutal-dark bg-white border-4 border-brutal-dark p-4 shadow-brutal max-w-2xl text-center">
              Platform terbaik untuk membaca komik, manga, manhwa, dan manhua favorit Anda.
            </p>
          </div>
          
        </div>
      </div>
    </section>
  );
};

export default HeroSection;