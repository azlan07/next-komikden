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
      className="group relative bg-gray-900 rounded-lg overflow-hidden cursor-pointer active:scale-[0.98] transition-transform"
      onClick={handleClick}
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] bg-gray-800">
        {/* Loading Skeleton */}
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-gray-800 animate-pulse" />
        )}

        {!imageError && manga.cover_image_url ? (
          <img
            src={manga.cover_image_url}
            alt={manga.title || 'Cover'}
            className={`w-full h-full object-cover ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onError={() => setImageError(true)}
            onLoad={() => setImageLoaded(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600">
            <span className="text-3xl">📚</span>
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        {/* Status Badge */}
        {manga.status && (
          <div className="absolute top-2 left-2">
            <span className={`px-1.5 py-0.5 text-[10px] font-medium rounded ${manga.status === 1
                ? 'bg-emerald-500/90 text-white'
                : 'bg-blue-500/90 text-white'
              }`}>
              {manga.status === 1 ? 'Ongoing' : 'End'}
            </span>
          </div>
        )}

        {/* Bookmark Indicator */}
        {isBookmarked && (
          <div className="absolute top-2 right-2">
            <span className="text-purple-400">♥</span>
          </div>
        )}

        {/* Bottom Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-2">
          {/* Title */}
          <h3 className="text-white text-sm font-medium line-clamp-2 leading-tight mb-1">
            {manga.title || 'Untitled'}
          </h3>

          {/* Chapter & Rating Row */}
          <div className="flex items-center justify-between text-[11px]">
            {/* Latest Chapter */}
            <div className="flex items-center gap-1 text-gray-300">
              <span>Ch. {manga.latest_chapter_number || 'N/A'}</span>
              {manga.latest_chapter_time && (
                <span className="text-gray-500">• {formatTimeAgo(manga.latest_chapter_time)}</span>
              )}
            </div>

            {/* Rating */}
            {manga.user_rate && (
              <div className="flex items-center gap-0.5">
                <StarIcon className="w-3 h-3 text-yellow-500" />
                <span className="text-yellow-400">{manga.user_rate}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default MangaCard;
