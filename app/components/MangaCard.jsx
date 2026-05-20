import { useState, memo } from 'react';
import { StarIcon } from '@heroicons/react/24/solid';

// Helper function untuk format waktu relatif
const formatTimeAgo = (dateString) => {
  if (!dateString) return '';

  const now = new Date();
  const date = new Date(dateString);
  const diffInMs = now - date;
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));

  if (diffInHours < 1) return 'Baru';
  if (diffInHours < 24) return `${diffInHours}j`;

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}h`;

  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
};

const MangaCard = memo(({ manga, onClick, isBookmarked = false }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleClick = () => {
    if (onClick && (manga.manga_id || manga.id)) {
      onClick(manga.manga_id || manga.id);
    }
  };

  return (
    <div
      className="group relative bg-brutal-bg border-4 border-brutal-dark shadow-brutal transition-transform active:translate-y-1 active:translate-x-1 active:shadow-none cursor-pointer"
      onClick={handleClick}
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] bg-brutal-gray border-b-4 border-brutal-dark overflow-hidden">
        {/* Loading Skeleton */}
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-brutal-gray animate-pulse" />
        )}

        {!imageError && manga.cover_image_url ? (
          <img
            src={manga.cover_image_url}
            alt={manga.title || 'Cover'}
            className={`w-full h-full object-cover filter contrast-125 grayscale-[20%] group-hover:grayscale-0 transition-all ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onError={() => setImageError(true)}
            onLoad={() => setImageLoaded(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-brutal-dark font-mono font-bold text-sm">
            NO IMAGE
          </div>
        )}

        {/* Status Badge */}
        {manga.status && (
          <div className="absolute top-2 left-2">
            <span className={`px-2 py-1 text-xs font-black uppercase border-2 border-brutal-dark shadow-brutal-sm ${manga.status === 1
                ? 'bg-brutal-lime text-brutal-dark'
                : 'bg-brutal-cyan text-brutal-dark'
              }`}>
              {manga.status === 1 ? 'ONGOING' : 'END'}
            </span>
          </div>
        )}

        {/* Bookmark Indicator */}
        {isBookmarked && (
          <div className="absolute top-2 right-2 bg-brutal-pink border-2 border-brutal-dark w-8 h-8 flex items-center justify-center shadow-brutal-sm">
            <span className="text-brutal-dark text-xl font-bold">♥</span>
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="p-2 sm:p-3 bg-white">
        {/* Title */}
        <h3 className="text-brutal-dark text-xs sm:text-base font-black uppercase tracking-tight line-clamp-2 leading-tight mb-2 h-8 sm:h-12">
          {manga.title || 'UNTITLED'}
        </h3>

        {/* Chapter & Rating Row */}
        <div className="flex items-center justify-between font-mono text-[10px] sm:text-xs font-bold text-brutal-dark gap-1">
          {/* Latest Chapter */}
          <div className="flex flex-col flex-shrink-0">
            <span className="bg-brutal-lime border border-brutal-dark px-1 inline-block w-fit text-[9px] sm:text-xs">CH.{manga.latest_chapter_number || '?'}</span>
            {manga.latest_chapter_time && (
              <span className="text-[8px] sm:text-[10px] mt-0.5 text-gray-600 uppercase">{formatTimeAgo(manga.latest_chapter_time)}</span>
            )}
          </div>

          {/* Rating */}
          {manga.user_rate && (
            <div className="flex items-center gap-0.5 bg-brutal-cyan border border-brutal-dark px-1 sm:px-1.5 py-0.5 shadow-[1px_1px_0px_rgba(0,0,0,1)] sm:shadow-brutal-sm flex-shrink-0">
              <span className="text-brutal-dark text-xs sm:text-sm">★</span>
              <span>{manga.user_rate}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default MangaCard;
