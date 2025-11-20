'use client';

import { SparklesIcon, BookOpenIcon, FireIcon, StarIcon } from '@heroicons/react/24/outline';

/**
 * Modern Hero Section with Dark Purple Theme
 */
const HeroSection = () => {
  const features = [
    {
      icon: BookOpenIcon,
      title: "Ribuan Komik",
      description: "Koleksi lengkap manga, manhwa, dan manhua terbaru"
    },
    {
      icon: FireIcon,
      title: "Update Harian",
      description: "Chapter terbaru tersedia setiap hari"
    },
    {
      icon: StarIcon,
      title: "Kualitas HD",
      description: "Gambar berkualitas tinggi untuk pengalaman terbaik"
    },
    {
      icon: SparklesIcon,
      title: "Gratis Selamanya",
      description: "Baca sepuasnya tanpa biaya apapun"
    }
  ];

  return (
    <section className="relative min-h-screen bg-gradient-to-br from-dark-purple-950 via-purple-midnight-900 to-dark-purple-900 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        {/* Gradient Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-purple-400/15 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-purple-600/10 rounded-full blur-2xl animate-pulse"></div>
        
        {/* Animated Grid */}
        <div 
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(139, 60, 255, 0.3) 1px, transparent 0)`,
            backgroundSize: '50px 50px'
          }}
        ></div>
      </div>

      {/* Content */}
      <div className="relative container mx-auto px-4 py-20 lg:py-32">
        <div className="text-center max-w-5xl mx-auto">
          {/* Main Heading */}
          <div className="mb-8 animate-fade-in-up">
            <h1 className="text-5xl lg:text-7xl font-extrabold mb-6">
              <span className="block text-white mb-2">Selamat Datang di</span>
              <span className="block bg-gradient-to-r from-purple-300 via-purple-400 to-purple-500 bg-clip-text text-transparent animate-glow">
                KomikDen
              </span>
            </h1>
            <p className="text-xl lg:text-2xl text-purple-200/80 leading-relaxed max-w-3xl mx-auto">
              Platform terbaik untuk membaca komik, manga, manhwa, dan manhua favorit Anda. 
              Nikmati ribuan judul dengan kualitas HD dan update terbaru setiap hari.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <button className="btn btn-primary btn-lg bg-gradient-to-r from-purple-500 to-purple-600 border-none hover:from-purple-400 hover:to-purple-500 text-white shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 transform hover:scale-105">
              <BookOpenIcon className="h-6 w-6 mr-2" />
              Mulai Membaca
            </button>
            <button className="btn btn-outline btn-lg border-purple-400/50 text-purple-300 hover:bg-purple-500/20 hover:border-purple-400 transition-all duration-300">
              <SparklesIcon className="h-6 w-6 mr-2" />
              Jelajahi Koleksi
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            {[
              { value: '10K+', label: 'Komik Tersedia' },
              { value: '1M+', label: 'Chapter Dibaca' },
              { value: '50K+', label: 'Pembaca Aktif' },
              { value: '24/7', label: 'Update Konten' }
            ].map((stat, index) => (
              <div key={index} className="text-center p-6 bg-purple-500/10 backdrop-blur-sm rounded-2xl border border-purple-500/20 hover:border-purple-400/40 transition-all duration-300">
                <div className="text-3xl lg:text-4xl font-bold text-purple-300 mb-2">{stat.value}</div>
                <div className="text-purple-200/70 text-sm lg:text-base">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in-up" style={{ animationDelay: '0.9s' }}>
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div 
                  key={index}
                  className="group p-6 bg-purple-500/5 backdrop-blur-sm rounded-2xl border border-purple-500/20 hover:border-purple-400/40 hover:bg-purple-500/10 transition-all duration-300 transform hover:scale-105"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="p-3 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-full mb-4 group-hover:from-purple-400/30 group-hover:to-purple-500/30 transition-all duration-300">
                      <IconComponent className="h-8 w-8 text-purple-300" />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                    <p className="text-purple-200/70 text-sm leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-dark-purple-950 to-transparent"></div>
    </section>
  );
};

export default HeroSection;