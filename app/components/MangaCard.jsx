import { useState } from 'react';
import { BookOpenIcon, StarIcon, ClockIcon, EyeIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon, BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid';

// Helper function untuk format waktu relatif berdasarkan data real
const formatTimeAgo = (dateString) => {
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

const MangaCard = ({ manga, onClick, isBookmarked = false }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleImageError = () => {
    setImageError(true);
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleClick = () => {
    if (onClick && (manga.manga_id || manga.id)) {
      onClick(manga.manga_id || manga.id);
    }
  };

  const PlaceholderImage = () => (
    <div className="w-full h-36 sm:h-44 lg:h-52 bg-gradient-to-br from-gray-900/80 to-black/90 flex items-center justify-center border border-purple-500/30">
      <div className="text-center p-2">
        <BookOpenIcon className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 text-purple-500 mx-auto mb-1" />
        <p className="text-purple-400/60 text-xs">No Image</p>
      </div>
    </div>
  );

  return (
    <div 
      className="group relative bg-gradient-to-br from-gray-950/90 to-black/95 backdrop-blur-sm rounded-lg sm:rounded-xl shadow-xl hover:shadow-2xl hover:shadow-purple-500/30 transition-all duration-300 cursor-pointer border border-purple-500/30 hover:border-purple-400/50 overflow-hidden transform hover:scale-105 h-full flex flex-col"
      onClick={handleClick}
    >
      {/* Image Container - Fixed height */}
      <div className="relative h-36 sm:h-44 lg:h-52 overflow-hidden rounded-t-lg sm:rounded-t-xl flex-shrink-0">
        {/* Loading Skeleton */}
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
            <div className={`badge badge-xs sm:badge-sm font-medium shadow-lg text-xs ${
              manga.status === 1 
                ? 'bg-green-500/90 text-white border-green-400' 
                : 'bg-purple-500/90 text-white border-purple-400'
            }`}>
              {manga.status === 1 ? 'Ongoing' : 'Completed'}
            </div>
          </div>
        )}
        
        {/* Bookmark Badge - Ribbon Style */}
        {isBookmarked && (
          <div className="absolute top-0 right-0">
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white px-2 py-1 shadow-xl flex items-center gap-1 rounded-bl-lg">
              <BookmarkSolidIcon className="w-4 h-4" />
              <span className="text-xs font-bold">Favorit</span>
            </div>
          </div>
        )}
        
        {/* Hover Actions - Hidden on mobile for better UX */}
        <div className="absolute inset-0 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden sm:flex">
          <button className="btn btn-primary btn-sm bg-gradient-to-r from-purple-500 to-purple-600 border-none shadow-lg transform scale-90 hover:scale-100 transition-transform">
            <BookOpenIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
            <span className="text-xs sm:text-sm">Baca</span>
          </button>
        </div>
      </div>
      
      {/* Content - Flexible height with proper spacing */}
      <div className="p-1.5 sm:p-2 space-y-1 sm:space-y-1.5 flex-1 flex flex-col">
        {/* Title - Fixed height to ensure consistency */}
        <div className="h-9 sm:h-10 lg:h-12 mb-0.5">
          <h3 className="font-bold text-white text-xs sm:text-sm leading-tight line-clamp-2 group-hover:text-purple-300 transition-colors" title={manga.title}>
            {manga.title || 'Untitled'}
          </h3>
        </div>
        
        {/* Latest Chapters - Fixed height */}
        <div className="space-y-0.5 sm:space-y-1 mb-0.5 flex-1">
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
                    {formatTimeAgo(chapter.time)}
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
        
        {/* Footer Info - Type and Rating */}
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
          <div className="flex items-center gap-0.5">
            {manga.user_rate ? (
              <div className="flex items-center gap-0.5">
                <StarSolidIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-yellow-500" />
                <span className="text-yellow-400 text-[10px] sm:text-xs font-medium">{manga.user_rate}</span>
              </div>
            ) : (
              <div className="flex items-center gap-0.5">
                <StarIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-purple-500" />
                <span className="text-purple-400 text-[10px] sm:text-xs">N/A</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MangaCard;
