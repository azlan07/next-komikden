'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, BookOpenIcon, GlobeAltIcon, SparklesIcon, StarIcon as StarOutlineIcon } from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';
import { useRouter } from 'next/navigation';

// Helper function untuk format tanggal DD-MM atau jam dengan nama bulan
const formatChapterTime = (dateString) => {
  if (!dateString) return '';
  const now = new Date();
  const date = new Date(dateString);
  const diffInMs = now - date;
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  if (diffInHours < 24) {
    if (diffInHours < 1) return 'BARU SAJA';
    return `${diffInHours}J LALU`;
  } else {
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }).toUpperCase();
  }
};

const CarouselMangaCard = ({ manga, onClick }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleClick = () => {
    if (onClick && manga.manga_id) onClick(manga.manga_id);
  };

  const PlaceholderImage = () => (
    <div className="w-full h-28 sm:h-32 bg-brutal-gray flex items-center justify-center border-b-4 border-brutal-dark">
      <div className="text-center p-2">
        <p className="text-brutal-dark font-black text-xl">NO IMG</p>
      </div>
    </div>
  );

  return (
    <div 
      className="group relative bg-brutal-bg border-4 border-brutal-dark shadow-brutal hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all cursor-pointer overflow-hidden flex flex-col h-full"
      onClick={handleClick}
    >
      <div className="relative h-28 sm:h-32 overflow-hidden flex-shrink-0 border-b-4 border-brutal-dark bg-brutal-gray">
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-brutal-gray animate-pulse" />
        )}
        {!imageError && manga.cover_image_url ? (
          <img 
            src={manga.cover_image_url} 
            alt={manga.title || 'Manga cover'}
            className={`w-full h-full object-cover filter contrast-125 grayscale-[20%] group-hover:grayscale-0 transition-all ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onError={() => setImageError(true)}
            onLoad={() => setImageLoaded(true)}
            loading="lazy"
          />
        ) : <PlaceholderImage />}
        
        {manga.status && (
          <div className="absolute top-0 left-0 bg-brutal-lime border-r-4 border-b-4 border-brutal-dark">
            <div className="px-2 py-1 font-black text-[10px] text-brutal-dark uppercase">
              {manga.status === 1 ? 'ONGOING' : 'END'}
            </div>
          </div>
        )}
      </div>
      
      <div className="p-2 space-y-2 flex-1 flex flex-col bg-white">
        <div className="h-8 mb-1">
          <h3 className="font-black text-brutal-dark text-xs uppercase leading-tight line-clamp-2">
            {manga.title || 'UNTITLED'}
          </h3>
        </div>
        
        <div className="space-y-1 mb-1 flex-1">
          {manga.latest_chapter_number ? (
            <div className="flex items-center justify-between text-[10px] bg-brutal-cyan border-2 border-brutal-dark p-1">
              <span className="text-brutal-dark font-bold">CH.{manga.latest_chapter_number}</span>
              <span className="text-brutal-dark font-mono font-bold">{formatChapterTime(manga.latest_chapter_time)}</span>
            </div>
          ) : (
             <div className="flex items-center justify-between text-[10px] bg-brutal-cyan border-2 border-brutal-dark p-1">
              <span className="text-brutal-dark font-bold">CH.N/A</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-between pt-1 mt-auto border-t-2 border-brutal-dark border-dashed">
          {manga.taxonomy?.Type?.[0]?.name && (
            <div className="px-1 py-0.5 bg-brutal-dark text-white text-[9px] font-black uppercase">
              {manga.taxonomy.Type[0].name}
            </div>
          )}
          {manga.user_rate && (
            <div className="flex items-center gap-0.5 px-1 py-0.5 bg-brutal-pink border border-brutal-dark">
              <StarIcon className="w-2.5 h-2.5 text-brutal-dark" />
              <span className="text-brutal-dark text-[10px] font-black">{manga.user_rate}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TripleCarouselSection = () => {
  const [carouselsData, setCarouselsData] = useState({ manga: [], manhwa: [], manhua: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCarouselData = async () => {
      try {
        setLoading(true);
        const baseUrl = 'https://api.shngm.io/v1/manga/list';
        const params = 'page=1&page_size=10&is_recommended=true&sort=latest&sort_order=desc';
        const [mangaRes, manhwaRes, manhuaRes] = await Promise.all([
          fetch(`${baseUrl}?format=manga&${params}`).then(res => res.json()),
          fetch(`${baseUrl}?format=manhwa&${params}`).then(res => res.json()),
          fetch(`${baseUrl}?format=manhua&${params}`).then(res => res.json())
        ]);
        setCarouselsData({ manga: mangaRes.data || [], manhwa: manhwaRes.data || [], manhua: manhuaRes.data || [] });
      } catch (err) {
        setError('FAILED TO LOAD RECOMMENDATIONS');
      } finally {
        setLoading(false);
      }
    };
    fetchCarouselData();
  }, []);

  const carousels = [
    { id: 'manga', title: 'MANGA', subtitle: 'JAPAN', icon: BookOpenIcon, data: carouselsData.manga, bgClass: 'bg-brutal-pink' },
    { id: 'manhwa', title: 'MANHWA', subtitle: 'KOREA', icon: GlobeAltIcon, data: carouselsData.manhwa, bgClass: 'bg-brutal-cyan' },
    { id: 'manhua', title: 'MANHUA', subtitle: 'CHINA', icon: SparklesIcon, data: carouselsData.manhua, bgClass: 'bg-brutal-lime' }
  ];

  if (loading) {
    return (
      <section className="relative mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((index) => (
            <div key={index} className="bg-white border-4 border-brutal-dark shadow-brutal p-4 h-64 animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="relative mb-8 bg-brutal-pink border-4 border-brutal-dark shadow-brutal p-8 text-center">
        <h3 className="text-3xl font-black text-brutal-dark uppercase">{error}</h3>
      </section>
    );
  }

  return (
    <section className="relative mb-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {carousels.map((carousel) => (
          <CarouselCard key={carousel.id} {...carousel} />
        ))}
      </div>
    </section>
  );
};

const CarouselCard = ({ title, subtitle, icon: Icon, data, bgClass }) => {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const itemsPerView = 2;
  const maxIndex = Math.max(0, data.length - itemsPerView);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1)), 3000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, maxIndex]);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 5000);
  };
  const prevSlide = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 5000);
  };

  return (
    <div className="bg-white border-4 border-brutal-dark shadow-brutal p-3">
      <div className={`flex items-center gap-3 mb-4 p-3 border-4 border-brutal-dark ${bgClass} shadow-brutal-sm`}>
        <div className="p-2 border-2 border-brutal-dark bg-white">
          <Icon className="h-6 w-6 text-brutal-dark stroke-2" />
        </div>
        <div>
          <h3 className="text-xl font-black text-brutal-dark uppercase leading-none">{title}</h3>
          <p className="text-brutal-dark font-bold font-mono text-xs">{subtitle}</p>
        </div>
        <div className="ml-auto px-2 py-1 bg-brutal-dark text-white font-black text-xs">
          {data.length}
        </div>
      </div>

      <div className="relative">
        <button onClick={prevSlide} disabled={maxIndex === 0} className="absolute -left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-brutal-lime border-4 border-brutal-dark shadow-brutal-sm flex items-center justify-center text-brutal-dark hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all disabled:opacity-50">
          <ChevronLeftIcon className="w-6 h-6 stroke-2" />
        </button>
        <button onClick={nextSlide} disabled={maxIndex === 0} className="absolute -right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-brutal-lime border-4 border-brutal-dark shadow-brutal-sm flex items-center justify-center text-brutal-dark hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all disabled:opacity-50">
          <ChevronRightIcon className="w-6 h-6 stroke-2" />
        </button>

        <div className="overflow-hidden border-2 border-brutal-dark bg-brutal-gray p-1">
          <div className="flex transition-transform duration-300 ease-in-out" style={{ transform: `translateX(-${(currentIndex * 100) / itemsPerView}%)` }}>
            {data.map((manga, index) => (
              <div key={`${manga.manga_id}-${index}`} className="flex-shrink-0 px-1" style={{ width: `${100 / itemsPerView}%` }}>
                <CarouselMangaCard manga={manga} onClick={() => router.push(`/comics/${manga.manga_id}`)} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripleCarouselSection;