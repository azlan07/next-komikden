'use client';

import { memo } from 'react';
import { ArrowPathIcon } from '@heroicons/react/24/outline';
import MangaCard from '../MangaCard.jsx';
import LoadingSpinner from '../LoadingSpinner.jsx';
import ErrorMessage from '../ErrorMessage.jsx';
import Pagination from '../Pagination.jsx';
import { useBookmarks } from '../../hooks/useBookmarks';

/**
 * Manga Grid Section - Clean Professional Design
 */
const MangaGridSection = memo(({
  allManga = [],
  loading = false,
  error = null,
  searchQuery = '',
  currentType = 'project',
  onTypeChange,
  currentPage = 1,
  totalPage = 1,
  onMangaClick,
  onRetry,
  onResetFilters,
  onPageChange,
  onRefresh
}) => {
  const { isBookmarked } = useBookmarks();

  return (
    <div className="bg-brutal-bg border-4 border-brutal-dark shadow-brutal mb-12">
      {/* Header */}
      <div className="px-4 py-3 border-b-4 border-brutal-dark flex flex-col sm:flex-row sm:items-center justify-between bg-brutal-gray gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-black text-brutal-dark uppercase tracking-tight">
              {searchQuery ? 'SEARCH RESULTS' : 'ALL COMICS'}
            </h2>
            {allManga.length > 0 && (
              <p className="text-sm font-bold text-brutal-dark font-mono">
                {allManga.length} COMICS • PAGE {currentPage}/{totalPage}
              </p>
            )}
          </div>

          {/* Type Filter Buttons */}
          {!searchQuery && onTypeChange && (
            <div className="flex border-2 border-brutal-dark shadow-brutal-sm">
              <button
                onClick={() => onTypeChange('project')}
                className={`px-3 py-1.5 font-mono font-bold text-xs uppercase transition-all border-r-2 border-brutal-dark ${currentType === 'project'
                  ? 'bg-brutal-pink text-white'
                  : 'bg-white text-brutal-dark hover:bg-gray-100'
                  }`}
              >
                Project
              </button>
              <button
                onClick={() => onTypeChange('mirror')}
                className={`px-3 py-1.5 font-mono font-bold text-xs uppercase transition-all border-r-2 border-brutal-dark ${currentType === 'mirror'
                  ? 'bg-brutal-cyan text-brutal-dark'
                  : 'bg-white text-brutal-dark hover:bg-gray-100'
                  }`}
              >
                Mirror
              </button>
              <button
                onClick={() => onTypeChange('komikcast')}
                className={`px-3 py-1.5 font-mono font-bold text-xs uppercase transition-all ${currentType === 'komikcast'
                  ? 'bg-brutal-lime text-brutal-dark'
                  : 'bg-white text-brutal-dark hover:bg-gray-100'
                  }`}
              >
                KomikCast
              </button>
            </div>
          )}
        </div>
        {!loading && allManga.length > 0 && (
          <button
            onClick={onRefresh}
            className="p-2 border-2 border-brutal-dark bg-brutal-cyan hover:bg-brutal-pink hover:text-white shadow-brutal-sm transition-all active:translate-y-1 active:translate-x-1 active:shadow-none"
            title="Refresh"
          >
            <ArrowPathIcon className="w-6 h-6 stroke-2" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6 bg-white">
        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <LoadingSpinner size="md" text="LOADING..." />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="py-8">
            <ErrorMessage error={error} onRetry={onRetry} />
          </div>
        )}

        {/* Grid */}
        {!loading && allManga.length > 0 && (
          <>
            {/* Top Pagination */}
            {!searchQuery && totalPage > 1 && (
              <div className="mb-6">
                <Pagination
                  currentPage={currentPage}
                  totalPage={totalPage}
                  onPageChange={onPageChange}
                  searchQuery={searchQuery}
                  loading={loading}
                />
              </div>
            )}

            {/* Manga Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
              {allManga.map((manga, index) => (
                <MangaCard
                  key={manga.manga_id || manga.id || `manga-${index}`}
                  manga={manga}
                  onClick={() => onMangaClick(manga.manga_id || manga.id)}
                  isBookmarked={isBookmarked(manga.manga_id || manga.id)}
                />
              ))}
            </div>

            {/* Bottom Pagination */}
            {!searchQuery && totalPage > 1 && (
              <div className="mt-8 pt-6 border-t-4 border-brutal-dark">
                <Pagination
                  currentPage={currentPage}
                  totalPage={totalPage}
                  onPageChange={onPageChange}
                  searchQuery={searchQuery}
                  loading={loading}
                />
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {!loading && allManga.length === 0 && !error && (
          <div className="text-center py-16 border-4 border-brutal-dark bg-brutal-pink p-8 shadow-brutal">
            <div className="text-7xl mb-6 grayscale">📚</div>
            <h3 className="text-3xl font-black text-brutal-dark uppercase mb-4">
              {searchQuery ? 'NO RESULTS FOUND' : 'NO COMICS YET'}
            </h3>
            <p className="text-brutal-dark font-mono font-bold text-lg mb-8 max-w-sm mx-auto bg-white border-2 border-brutal-dark p-2">
              {searchQuery
                ? `NO MATCHES FOR "${searchQuery}"`
                : 'CHECK BACK LATER FOR NEW ARRIVALS'
              }
            </p>
            {(searchQuery || onResetFilters) && (
              <button
                onClick={onResetFilters}
                className="px-6 py-3 bg-brutal-lime border-4 border-brutal-dark shadow-brutal font-black uppercase text-xl hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all"
              >
                RESET FILTERS
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default MangaGridSection;