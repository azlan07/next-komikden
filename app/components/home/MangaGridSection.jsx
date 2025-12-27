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
    <div className="bg-gray-900/50 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">
            {searchQuery ? 'Hasil Pencarian' : 'Semua Komik'}
          </h2>
          {allManga.length > 0 && (
            <p className="text-sm text-gray-500">
              {allManga.length} komik • Hal {currentPage}/{totalPage}
            </p>
          )}
        </div>
        {!loading && allManga.length > 0 && (
          <button
            onClick={onRefresh}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            title="Refresh"
          >
            <ArrowPathIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-3">
        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <LoadingSpinner size="md" text="Memuat..." />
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
            {/* Top Pagination - Simple */}
            {!searchQuery && totalPage > 1 && (
              <div className="mb-3">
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
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3">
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
              <div className="mt-4 pt-4 border-t border-gray-800">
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
          <div className="text-center py-16">
            <div className="text-5xl mb-4 opacity-40">📚</div>
            <h3 className="text-lg font-medium text-white mb-2">
              {searchQuery ? 'Tidak Ada Hasil' : 'Belum Ada Komik'}
            </h3>
            <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
              {searchQuery
                ? `Tidak ditemukan hasil untuk "${searchQuery}"`
                : 'Tidak ada komik yang tersedia saat ini'
              }
            </p>
            {(searchQuery || onResetFilters) && (
              <button
                onClick={onResetFilters}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded-lg transition-colors"
              >
                Reset Filter
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default MangaGridSection;