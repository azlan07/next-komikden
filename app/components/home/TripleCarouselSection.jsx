'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, BookOpenIcon, GlobeAltIcon, SparklesIcon, StarIcon as StarOutlineIcon } from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';

// Helper function untuk format tanggal DD-MM atau jam dengan nama bulan
const formatChapterTime = (dateString) => {
  if (!dateString) return '';
  
  const now = new Date();
  const date = new Date(dateString);
  const diffInMs = now - date;
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  
  // Jika kurang dari 24 jam (23 jam 59 menit), tampilkan "X jam lalu"
  if (diffInHours < 24) {
    if (diffInHours < 1) {
      return 'Baru saja';
    }
    return `${diffInHours} jam lalu`;
  } else {
    // Jika 24 jam atau lebih, tampilkan tanggal dengan format Indonesia
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long'
    });
  }
};

// Custom MangaCard untuk carousel dengan tinggi lebih rendah
const CarouselMangaCard = ({ manga, onClick }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleImageError = () => {
    setImageError(true);
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleClick = () => {
    if (onClick && manga.manga_id) {
      onClick(manga.manga_id);
    }
  };

  const PlaceholderImage = () => (
    <div className="w-full h-28 sm:h-32 bg-gradient-to-br from-gray-900/80 to-black/90 flex items-center justify-center border border-purple-500/30">
      <div className="text-center p-2">
        <BookOpenIcon className="w-5 h-5 sm:w-6 sm:h-6 text-purple-500 mx-auto mb-1" />
        <p className="text-purple-400/60 text-xs">No Image</p>
      </div>
    </div>
  );

  return (
    <div 
      className="group relative bg-gradient-to-br from-gray-950/90 to-black/95 backdrop-blur-sm rounded-lg shadow-lg hover:shadow-xl hover:shadow-purple-500/30 transition-all duration-300 cursor-pointer border border-purple-500/30 hover:border-purple-400/50 overflow-hidden transform hover:scale-105 h-full flex flex-col"
      onClick={handleClick}
    >
      {/* Image Container - Reduced height */}
      <div className="relative h-28 sm:h-32 overflow-hidden rounded-t-lg flex-shrink-0">
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-gradient-to-br from-purple-800/30 to-purple-900/30 animate-pulse" />
        )}
        
        {!imageError && manga.cover_image_url ? (
          <img 
            src={manga.cover_image_url} 
            alt={manga.title || 'Manga cover'}
            className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onError={handleImageError}
            onLoad={handleImageLoad}
            loading="lazy"
          />
        ) : (
          <PlaceholderImage />
        )}
        
        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Status Badge */}
        {manga.status && (
          <div className="absolute top-2 left-2">
            <div className={`badge badge-xs font-medium shadow-lg text-xs ${
              manga.status === 1 
                ? 'bg-green-500/90 text-white border-green-400' 
                : 'bg-purple-500/90 text-white border-purple-400'
            }`}>
              {manga.status === 1 ? 'Ongoing' : 'Completed'}
            </div>
          </div>
        )}
      </div>
      
      {/* Content - Compact spacing */}
      <div className="p-1.5 sm:p-2 space-y-1 flex-1 flex flex-col">
        {/* Title - Reduced height */}
        <div className="h-7 sm:h-8 mb-0.5">
          <h3 className="font-bold text-white text-xs sm:text-sm leading-tight line-clamp-2 group-hover:text-purple-300 transition-colors" title={manga.title}>
            {manga.title || 'Untitled'}
          </h3>
        </div>
        
        {/* Latest 2 Chapters */}
        <div className="space-y-0.5 mb-0.5 flex-1">
          {manga.latest_chapter_number ? (
            (() => {
              // Chapter pertama: latest_chapter_number dengan latest_chapter_time
              const chapters = [
                {
                  number: manga.latest_chapter_number,
                  time: manga.latest_chapter_time
                }
              ];
              
              // Chapter kedua: cari dari array chapters berdasarkan chapter_number - 1
              if (manga.chapters && manga.chapters.length > 0 && manga.latest_chapter_number > 1) {
                const prevChapter = manga.chapters.find(
                  ch => ch.chapter_number === manga.latest_chapter_number - 1
                );
                if (prevChapter) {
                  chapters.push({
                    number: prevChapter.chapter_number,
                    time: prevChapter.created_at
                  });
                }
              }
              
              return chapters.map((chapter, index) => (
                <div key={index} className="flex items-center justify-between text-xs bg-black/40 rounded p-0.5 sm:p-1 border border-purple-500/30">
                  <span className="text-purple-300 font-medium truncate pr-1">
                    Ch. {chapter.number}
                  </span>
                  <span className="text-purple-400/70 flex-shrink-0 text-[10px] sm:text-xs">
                    {formatChapterTime(chapter.time)}
                  </span>
                </div>
              ));
            })()
          ) : (
            <div className="flex items-center justify-between text-xs bg-black/40 rounded p-0.5 sm:p-1 border border-purple-500/30">
              <span className="text-purple-300 font-medium truncate pr-1">
                Ch. N/A
              </span>
            </div>
          )}
        </div>
        
        {/* Footer Info - Compact */}
        <div className="flex items-center justify-between pt-1 border-t border-purple-500/30 mt-auto">
          {/* Type */}
          <div className="flex items-center gap-1">
            {manga.taxonomy?.Type?.[0]?.name && (
              <div className="badge badge-xs bg-purple-600/40 text-purple-200 border-purple-500/40 text-[10px]">
                {manga.taxonomy.Type[0].name}
              </div>
            )}
          </div>
          
          {/* Rating */}
          {manga.user_rate && (
            <div className="flex items-center gap-0.5">
              <StarIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-yellow-500" />
              <span className="text-yellow-400 text-[10px] sm:text-xs font-medium">{manga.user_rate}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Triple Carousel Section Component
 * 3 carousel sejajar dengan ukuran card sama dengan MangaCard
 */
const TripleCarouselSection = () => {
  const [carouselsData, setCarouselsData] = useState({
    manga: [],
    manhwa: [],
    manhua: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data untuk setiap format
  useEffect(() => {
    const fetchCarouselData = async () => {
      try {
        setLoading(true);
        const baseUrl = 'https://api.shngm.io/v1/manga/list';
        const params = 'page=1&page_size=10&is_recommended=true&sort=latest&sort_order=desc';
        
        const [mangaResponse, manhwaResponse, manhuaResponse] = await Promise.all([
          fetch(`${baseUrl}?format=manga&${params}`).then(res => res.json()),
          fetch(`${baseUrl}?format=manhwa&${params}`).then(res => res.json()),
          fetch(`${baseUrl}?format=manhua&${params}`).then(res => res.json())
        ]);

        setCarouselsData({
          manga: mangaResponse.data || [],
          manhwa: manhwaResponse.data || [],
          manhua: manhuaResponse.data || []
        });
      } catch (err) {
        console.error('Error fetching carousel data:', err);
        setError('Failed to load carousel data');
      } finally {
        setLoading(false);
      }
    };

    fetchCarouselData();
  }, []);

  const carousels = [
    {
      id: 'manga',
      title: 'Manga',
      subtitle: 'Japan',
      icon: BookOpenIcon,
      data: carouselsData.manga,
      gradient: 'from-red-500/20 to-pink-500/20',
      accent: 'text-red-400'
    },
    {
      id: 'manhwa',
      title: 'Manhwa',
      subtitle: 'South Korea',
      icon: GlobeAltIcon,
      data: carouselsData.manhwa,
      gradient: 'from-blue-500/20 to-cyan-500/20',
      accent: 'text-blue-400'
    },
    {
      id: 'manhua',
      title: 'Manhua',
      subtitle: 'China',
      icon: SparklesIcon,
      data: carouselsData.manhua,
      gradient: 'from-green-500/20 to-emerald-500/20',
      accent: 'text-green-400'
    }
  ];

  // Show loading state
  if (loading) {
    return (
      <section className="relative mb-4 sm:mb-6 lg:mb-8">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-purple-500/10 rounded-2xl blur-3xl"></div>
        <div className="relative">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 sm:gap-3 lg:gap-4">
            {[1, 2, 3].map((index) => (
              <div key={index} className="bg-gradient-to-br from-gray-950/80 to-black/90 backdrop-blur-sm rounded-lg sm:rounded-xl p-3 sm:p-4 border border-purple-500/30">
                <div className="animate-pulse">
                  <div className="h-12 sm:h-16 bg-purple-700/30 rounded-lg mb-3 sm:mb-4"></div>
                  <div className="space-y-2 sm:space-y-3">
                    <div className="h-40 sm:h-48 lg:h-56 bg-purple-700/20 rounded-lg"></div>
                    <div className="h-2.5 sm:h-3 bg-purple-700/20 rounded w-3/4 mx-auto"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Show error state
  if (error) {
    return (
      <section className="relative mb-4 sm:mb-6 lg:mb-8">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-purple-500/10 rounded-2xl blur-3xl"></div>
        <div className="relative">
          <div className="text-center py-6 sm:py-8">
            <div className="text-red-500 mb-2 sm:mb-3">
              <svg className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.232 15.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-white mb-1.5 sm:mb-2">Failed to Load Recommendations</h3>
            <p className="text-purple-300/70 text-xs sm:text-sm">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative mb-4 sm:mb-6 lg:mb-8">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-purple-500/10 rounded-2xl blur-3xl"></div>
      
      <div className="relative">
        {/* Header Section */}
        <div className="text-center mb-3 sm:mb-4 lg:mb-6">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-2 sm:mb-3">
            <SparklesIcon className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-purple-400" />
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-white">
              Komik Rekomendasi
            </h2>
            <SparklesIcon className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-purple-400" />
          </div>
          <p className="text-purple-300/80 text-xs sm:text-sm lg:text-base">
            Temukan manga, manhwa, dan manhua terbaik untuk dibaca
          </p>
        </div>

        {/* Triple Carousel Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 sm:gap-3 lg:gap-4">
          {carousels.map((carousel) => (
            <CarouselCard
              key={carousel.id}
              title={carousel.title}
              subtitle={carousel.subtitle}
              icon={carousel.icon}
              data={carousel.data}
              gradient={carousel.gradient}
              accent={carousel.accent}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * Individual Carousel Card Component
 */
const CarouselCard = ({ title, subtitle, icon: Icon, data, gradient, accent }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const carouselRef = useRef(null);
  const itemsPerView = 2; // Show 2 items at once
  const maxIndex = Math.max(0, data.length - itemsPerView);

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 3000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, maxIndex]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 5000); // Resume auto-play after 5s
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 5000); // Resume auto-play after 5s
  };

  const handleMangaClick = (mangaId) => {
    // Navigation logic - menggunakan router untuk navigasi ke halaman detail
    window.location.href = `/comics/${mangaId}`;
  };

  return (
    <div className={`relative bg-gradient-to-br from-gray-950/95 to-black/98 backdrop-blur-sm rounded-lg sm:rounded-xl p-2.5 sm:p-3 lg:p-4 border border-purple-500/30 shadow-xl hover:shadow-2xl transition-all duration-300`}>
      {/* Header */}
      <div className={`flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4 p-2 sm:p-2.5 lg:p-3 bg-gradient-to-r ${gradient} rounded-lg border border-purple-400/30 shadow-lg`}>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="p-1.5 sm:p-2 lg:p-2.5 bg-white/10 rounded-lg backdrop-blur-sm border border-white/20">
            <Icon className={`h-4 w-4 sm:h-5 sm:w-5 ${accent}`} />
          </div>
          <div>
            <h3 className="text-sm sm:text-base lg:text-lg font-bold text-white">{title}</h3>
            <p className="text-white/70 text-[10px] sm:text-xs">{subtitle}</p>
          </div>
        </div>
        <div className="ml-auto">
          <div className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-white/10 rounded-full backdrop-blur-sm border border-white/20">
            <span className="text-[9px] sm:text-[10px] font-medium text-white/80">{data.length}</span>
          </div>
        </div>
      </div>

      {/* Carousel Container */}
      <div className="relative">
        {/* Navigation Buttons */}
        <button
          onClick={prevSlide}
          disabled={maxIndex === 0}
          className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 bg-purple-600/80 backdrop-blur-sm border border-purple-400/50 rounded-full flex items-center justify-center text-white hover:bg-purple-500/90 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed shadow-lg"
        >
          <ChevronLeftIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
        
        <button
          onClick={nextSlide}
          disabled={maxIndex === 0}
          className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 bg-purple-600/80 backdrop-blur-sm border border-purple-400/50 rounded-full flex items-center justify-center text-white hover:bg-purple-500/90 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed shadow-lg"
        >
          <ChevronRightIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        {/* Carousel Items */}
        <div className="overflow-hidden rounded-lg">
          <div
            ref={carouselRef}
            className="flex transition-transform duration-500 ease-in-out"
            style={{
              transform: `translateX(-${(currentIndex * 100) / itemsPerView}%)`,
            }}
          >
            {data.map((manga, index) => (
              <div
                key={`${manga.manga_id}-${index}`}
                className="flex-shrink-0 px-0.5 sm:px-1"
                style={{ width: `${100 / itemsPerView}%` }}
              >
                <CarouselMangaCard
                  manga={{
                    manga_id: manga.manga_id,
                    title: manga.title,
                    cover_image_url: manga.cover_image_url,
                    status: manga.status,
                    user_rate: manga.user_rate,
                    latest_chapter_number: manga.latest_chapter_number,
                    latest_chapter_time: manga.latest_chapter_time,
                    chapters: manga.chapters,
                    taxonomy: manga.taxonomy
                  }}
                  onClick={() => handleMangaClick(manga.manga_id)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Pagination Dots */}
        {maxIndex > 0 && (
          <div className="flex justify-center gap-1 sm:gap-1.5 mt-2 sm:mt-3">
            {Array.from({ length: maxIndex + 1 }, (_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentIndex(index);
                  setIsAutoPlaying(false);
                  setTimeout(() => setIsAutoPlaying(true), 5000);
                }}
                className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full transition-all duration-200 ${
                  index === currentIndex
                    ? 'bg-purple-400 w-4 sm:w-5'
                    : 'bg-purple-400/30 hover:bg-purple-400/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Auto-play Indicator */}
      <div className="flex items-center justify-center mt-2 sm:mt-3 gap-1 sm:gap-1.5">
        <div className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${isAutoPlaying ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
        <span className="text-[9px] sm:text-[10px] text-purple-300/60">
          {isAutoPlaying ? 'Auto' : 'Paused'}
        </span>
      </div>
    </div>
  );
};

export default TripleCarouselSection;