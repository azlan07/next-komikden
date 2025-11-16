import { useState } from 'react';
import { BookOpenIcon, StarIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';

/**
 * MangaCard component untuk menampilkan informasi manga
 * Sesuai dengan data structure dari API manga/list
 */
const MangaCard = ({ manga, onClick }) => {
  const [imageError, setImageError] = useState(false);

  const handleImageError = () => {
    setImageError(true);
  };

  const handleClick = () => {
    if (onClick && (manga.manga_id || manga.id)) {
      // Gunakan manga_id sebagai primary, fallback ke id
      onClick(manga.manga_id || manga.id);
    }
  };

  // Placeholder image jika image error atau tidak ada cover
  const PlaceholderImage = () => (
    <div className="w-full h-64 bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
      <BookOpenIcon className="w-16 h-16 text-primary-content" />
    </div>
  );

  return (
    <div 
      className="card bg-base-100 shadow-lg hover:shadow-xl transition-shadow cursor-pointer group relative"
      onClick={handleClick}
    >
      <figure className="h-64 overflow-hidden">
        {!imageError && manga.cover_image_url ? (
          <img 
            src={manga.cover_image_url} 
            alt={manga.title || 'Manga cover'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={handleImageError}
            loading="lazy"
          />
        ) : (
          <PlaceholderImage />
        )}
      </figure>
      
      <div className="card-body p-4">
        <h3 className="card-title text-base line-clamp-2" title={manga.title}>
          {manga.title || 'Untitled'}
        </h3>
        
        {manga.description && (
          <p className="text-sm text-base-content/70 line-clamp-3">
            {manga.description}
          </p>
        )}
        
        <div className="flex items-center justify-between mt-2">
          {/* Genre/Type badges */}
          <div className="flex gap-1">
            {manga.taxonomy?.Format?.[0]?.name && (
              <div className="badge badge-primary badge-sm">
                {manga.taxonomy.Format[0].name}
              </div>
            )}
            {manga.taxonomy?.Type?.[0]?.name && (
              <div className="badge badge-secondary badge-sm">
                {manga.taxonomy.Type[0].name}
              </div>
            )}
          </div>
          
          {/* Rating */}
          {manga.user_rate && (
            <div className="flex items-center gap-1">
              <StarSolidIcon className="w-4 h-4 text-orange-400" />
              <span className="text-sm font-medium">{manga.user_rate}</span>
            </div>
          )}
        </div>
        
        {/* Additional info */}
        <div className="text-xs text-base-content/50 mt-2">
          {manga.status && (
            <span className="mr-3">Status: {manga.status === 1 ? 'Ongoing' : 'Completed'}</span>
          )}
          {manga.latest_chapter_number && (
            <span>Ch: {manga.latest_chapter_number}</span>
          )}
        </div>
        
        {manga.is_recommended && (
          <div className="absolute top-2 right-2">
            <div className="badge badge-warning badge-sm">
              <StarIcon className="w-3 h-3 mr-1" />
              Recommended
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MangaCard;
