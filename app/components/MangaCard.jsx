import { useState } from 'react';
import { BookOpenIcon, StarIcon, ClockIcon, EyeIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';

// Helper function untuk format waktu relatif
const getTimeAgo = (index) => {
  const timeOptions = ['2 jam lalu', '5 jam lalu', '1 hari lalu', '2 hari lalu', '3 hari lalu'];
  return timeOptions[index] || timeOptions[0];
};

const MangaCard = ({ manga, onClick }) => {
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
    <div className="w-full h-40 sm:h-48 lg:h-56 bg-gradient-to-br from-purple-900/50 to-purple-800/50 flex items-center justify-center border border-purple-500/20">
      <div className="text-center p-2">
        <BookOpenIcon className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-purple-400 mx-auto mb-2" />
        <p className="text-purple-300/60 text-xs sm:text-sm">No Image</p>
      </div>
    </div>
  );

  return (
    <div 
      className="group relative bg-gradient-to-br from-dark-purple-900/50 to-purple-midnight-900/50 backdrop-blur-sm rounded-2xl shadow-xl hover:shadow-2xl hover:shadow-purple-500/20 transition-all duration-300 cursor-pointer border border-purple-500/20 hover:border-purple-400/40 overflow-hidden transform hover:scale-105 h-full flex flex-col"
      onClick={handleClick}
    >
      {/* Image Container - Fixed height */}
      <div className="relative h-40 sm:h-48 lg:h-56 overflow-hidden rounded-t-2xl flex-shrink-0">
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
        
        {/* Hover Actions - Hidden on mobile for better UX */}
        <div className="absolute inset-0 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden sm:flex">
          <button className="btn btn-primary btn-sm bg-gradient-to-r from-purple-500 to-purple-600 border-none shadow-lg transform scale-90 hover:scale-100 transition-transform">
            <BookOpenIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
            <span className="text-xs sm:text-sm">Baca</span>
          </button>
        </div>
      </div>
      
      {/* Content - Flexible height with proper spacing */}
      <div className="p-3 sm:p-4 space-y-2 sm:space-y-3 flex-1 flex flex-col">
        {/* Title - Fixed height to ensure consistency */}
        <div className="h-10 sm:h-12 lg:h-14 mb-2">
          <h3 className="font-bold text-white text-sm sm:text-base leading-tight line-clamp-2 group-hover:text-purple-300 transition-colors" title={manga.title}>
            {manga.title || 'Untitled'}
          </h3>
        </div>
        
        {/* Latest Chapters - Fixed height */}
        <div className="space-y-1 sm:space-y-2 mb-2 flex-1">
          {manga.latest_chapters?.slice(0, 2).map((chapter, index) => (
            <div key={index} className="flex items-center justify-between text-xs bg-purple-900/20 rounded-md sm:rounded-lg p-1.5 sm:p-2 border border-purple-500/20">
              <span className="text-purple-200 font-medium truncate pr-2">
                Ch. {chapter.number || (manga.latest_chapter_number || 1) - index}
              </span>
              <span className="text-purple-300/60 flex-shrink-0 text-xs">
                {getTimeAgo(index)}
              </span>
            </div>
          )) || (
            // Fallback data jika latest_chapters tidak ada
            <>
              <div className="flex items-center justify-between text-xs bg-purple-900/20 rounded-md sm:rounded-lg p-1.5 sm:p-2 border border-purple-500/20">
                <span className="text-purple-200 font-medium truncate pr-2">
                  Ch. {manga.latest_chapter_number || 'N/A'}
                </span>
                <span className="text-purple-300/60 flex-shrink-0 text-xs">
                  {getTimeAgo(0)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs bg-purple-900/20 rounded-md sm:rounded-lg p-1.5 sm:p-2 border border-purple-500/20">
                <span className="text-purple-200 font-medium truncate pr-2">
                  Ch. {(manga.latest_chapter_number || 1) - 1}
                </span>
                <span className="text-purple-300/60 flex-shrink-0 text-xs">
                  {getTimeAgo(1)}
                </span>
              </div>
            </>
          )}
        </div>
        
        {/* Footer Info - Type and Rating */}
        <div className="flex items-center justify-between pt-2 border-t border-purple-500/20 mt-auto">
          {/* Type */}
          <div className="flex items-center gap-1">
            {manga.taxonomy?.Type?.[0]?.name && (
              <div className="badge badge-xs sm:badge-sm bg-purple-600/30 text-purple-200 border-purple-500/30 text-xs">
                {manga.taxonomy.Type[0].name}
              </div>
            )}
          </div>
          
          {/* Rating */}
          <div className="flex items-center gap-1">
            {manga.user_rate ? (
              <div className="flex items-center gap-1">
                <StarSolidIcon className="w-3 h-3 text-yellow-400" />
                <span className="text-yellow-300 text-xs font-medium">{manga.user_rate}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <StarIcon className="w-3 h-3 text-purple-400" />
                <span className="text-purple-400 text-xs">N/A</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MangaCard;
