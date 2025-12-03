'use client';

import { BookOpenIcon, ArrowPathIcon, Squares2X2Icon } from '@heroicons/react/24/outline';
import MangaCard from '../MangaCard.jsx';
import LoadingSpinner from '../LoadingSpinner.jsx';
import ErrorMessage from '../ErrorMessage.jsx';
import Pagination from '../Pagination.jsx';
import { useBookmarks } from '../../hooks/useBookmarks';

/**
 * Manga Grid Section Component with Dark Purple Theme
 * Grid untuk menampilkan daftar manga dengan pagination
 */
const MangaGridSection = ({
  allManga = [],
  loading = false,
  error = null,
  searchQuery = '',
  currentType = 'project',
  currentPage = 1,
  totalPage = 1,
  onMangaClick,
  onRetry,
  onResetFilters,
  onPageChange,
  onRefresh
}) => {
  const { isBookmarked } = useBookmarks();
  const hasActiveFilters = searchQuery || currentType !== 'project';
  const title = searchQuery ? 'Hasil Pencarian' : 'Semua Komik';
  const subtitle = searchQuery 
    ? `Ditemukan hasil untuk pencarian Anda` 
    : 'Koleksi lengkap manga, manhwa, dan manhua terbaru';

  return (
    <div className="relative">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-bl from-purple-600/10 to-transparent rounded-2xl blur-3xl"></div>
      
      <div className="relative bg-gradient-to-br from-gray-950/95 to-black/98 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-purple-500/30 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-black/60 to-gray-950/60 backdrop-blur-sm p-2 sm:p-3 lg:p-4 border-b border-purple-500/30">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="p-1.5 sm:p-2 bg-gradient-to-br from-purple-600/40 to-purple-700/40 rounded-lg flex-shrink-0">
              {searchQuery ? (
                <Squares2X2Icon className="h-4 w-4 sm:h-5 sm:w-5 text-purple-300" />
              ) : (
                <BookOpenIcon className="h-4 w-4 sm:h-5 sm:w-5 text-purple-300" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base sm:text-lg lg:text-xl font-bold text-white truncate">{title}</h2>
              <p className="text-purple-300/80 text-xs sm:text-sm mt-0.5">{subtitle}</p>
                {allManga.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-2">
                    <p className="text-purple-300/60 text-xs sm:text-sm">
                      <span className="hidden sm:inline">Menampilkan </span>{allManga.length} komik <span className="hidden sm:inline">(halaman {currentPage} dari {totalPage})</span>
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {!loading && allManga.length > 0 && (
              <button
                onClick={onRefresh}
                className="btn btn-circle btn-outline border-purple-400/50 text-purple-300 hover:bg-purple-500/20 hover:border-purple-400 transition-all duration-300"
                title="Refresh"
              >
                <ArrowPathIcon className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-2 sm:p-3 lg:p-4">
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 sm:py-20">
              <LoadingSpinner />
              <p className="text-purple-200/60 mt-4 font-medium">Memuat konten menakjubkan...</p>
            </div>
          )}

          {error && (
            <div className="py-8">
              <ErrorMessage 
                error={error}
                onRetry={onRetry}
              />
            </div>
          )}

          {!loading && allManga.length > 0 && (
            <>
              {/* Top Info Card - Hide saat search sesuai dokumentasi */}
              {!searchQuery && (
                <div className="mb-2 sm:mb-3 lg:mb-4 p-2 sm:p-2.5 lg:p-3 bg-gradient-to-r from-black/50 to-gray-950/50 rounded-lg sm:rounded-xl border border-purple-500/30">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-xs sm:text-sm text-purple-200/70">
                      <span className="font-semibold text-purple-300">Halaman {currentPage}</span> dari{' '}
                      <span className="font-semibold text-purple-300">{totalPage}</span>
                      {totalPage > 1 && (
                        <span className="ml-2 text-purple-400/60 hidden sm:inline">
                          (Total: {(totalPage * 24).toLocaleString('id-ID')}+ komik)
                        </span>
                      )}
                    </div>
                    
                    {/* Quick Navigation */}
                    <div className="flex items-center gap-3">
                      {currentPage > 1 && (
                        <button
                          onClick={() => onPageChange(1)}
                          className="btn btn-xs bg-purple-700/30 border-purple-500/30 text-purple-300 hover:bg-purple-600/40"
                        >
                          Awal
                        </button>
                      )}
                      
                      {totalPage > 10 && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-purple-400/60">Ke halaman:</span>
                          <input
                            type="number"
                            min="1"
                            max={totalPage}
                            placeholder={currentPage.toString()}
                            className="input input-xs w-16 bg-purple-800/30 border-purple-500/30 text-purple-200 focus:border-purple-400 text-center"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                const pageNum = parseInt(e.target.value);
                                if (pageNum >= 1 && pageNum <= totalPage && pageNum !== currentPage) {
                                  onPageChange(pageNum);
                                  e.target.value = '';
                                }
                              }
                            }}
                          />
                        </div>
                      )}
                      
                      {currentPage < totalPage && (
                        <button
                          onClick={() => onPageChange(totalPage)}
                          className="btn btn-xs bg-purple-700/30 border-purple-500/30 text-purple-300 hover:bg-purple-600/40"
                        >
                          Akhir
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Top Pagination - Moved outside the info card */}
              {!searchQuery && (
                <div className="mb-2 sm:mb-3 lg:mb-4">
                  <Pagination
                    currentPage={currentPage}
                    totalPage={totalPage}
                    onPageChange={onPageChange}
                    searchQuery={searchQuery}
                    loading={loading}
                    error={error}
                  />
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-1.5 sm:gap-2 lg:gap-3 mb-3 sm:mb-4">
                {allManga.map((manga, index) => (
                  <div 
                    key={manga.manga_id || manga.id || `manga-${index}`}
                    className="animate-fade-in-up"
                    style={{ animationDelay: `${(index % 12) * 0.05}s` }}
                  >
                    <MangaCard
                      manga={manga}
                      onClick={() => onMangaClick(manga.manga_id || manga.id)}
                      isBookmarked={isBookmarked(manga.manga_id || manga.id)}
                    />
                  </div>
                ))}
              </div>

              {/* Bottom Pagination - Hide saat search sesuai dokumentasi */}
              {!searchQuery && totalPage > 1 && (
                <div className="border-t border-purple-500/30 pt-3 sm:pt-4">
                  <div className="flex flex-col items-center gap-6">
                    {/* Main Pagination */}
                    <Pagination
                      currentPage={currentPage}
                      totalPage={totalPage}
                      onPageChange={onPageChange}
                      searchQuery={searchQuery}
                      loading={loading}
                      error={error}
                    />
                    
                    {/* Additional Navigation Options */}
                    <div className="flex flex-col sm:flex-row items-center gap-4 text-sm">
                      {/* Progress Info */}
                      <div className="text-center text-purple-200/60">
                        Progress: {Math.round((currentPage / totalPage) * 100)}% selesai
                      </div>
                      
                      {/* Quick Jump Options */}
                      {totalPage > 20 && (
                        <div className="flex items-center gap-2">
                          <span className="text-purple-400/60">Lompat ke:</span>
                          {[25, 50, 75, 100].map(percent => {
                            const targetPage = Math.ceil((percent / 100) * totalPage);
                            if (targetPage <= totalPage && targetPage !== currentPage) {
                              return (
                                <button
                                  key={percent}
                                  onClick={() => onPageChange(targetPage)}
                                  className="btn btn-xs bg-purple-700/30 border-purple-500/30 text-purple-300 hover:bg-purple-600/40"
                                >
                                  {percent}%
                                </button>
                              );
                            }
                            return null;
                          })}
                        </div>
                      )}
                      
                      {/* Manual Input for Large Collections */}
                      {totalPage > 50 && (
                        <div className="flex items-center gap-2">
                          <span className="text-purple-400/60">Manual:</span>
                          <input
                            type="number"
                            min="1"
                            max={totalPage}
                            placeholder="Nomor halaman"
                            className="input input-xs w-24 bg-purple-800/30 border-purple-500/30 text-purple-200 focus:border-purple-400 text-center"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                const pageNum = parseInt(e.target.value);
                                if (pageNum >= 1 && pageNum <= totalPage && pageNum !== currentPage) {
                                  onPageChange(pageNum);
                                  e.target.value = '';
                                }
                              }
                            }}
                          />
                          <span className="text-xs text-purple-300/50">Enter</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {!loading && allManga.length === 0 && !error && (
            <div className="text-center py-20">
              <div className="text-8xl mb-8 opacity-50">📚</div>
              <h3 className="text-3xl font-bold mb-4 text-white">
                {searchQuery ? 'Tidak Ada Hasil' : 'Belum Ada Komik'}
              </h3>
              <p className="text-purple-200/70 mb-8 text-lg max-w-md mx-auto leading-relaxed">
                {searchQuery 
                  ? `Tidak ditemukan hasil untuk "${searchQuery}". Coba kata kunci lain atau periksa ejaan Anda.`
                  : 'Belum ada komik tersedia saat ini. Silakan kembali lagi nanti.'
                }
              </p>
              
              {hasActiveFilters && (
                <div className="space-y-4">
                  <button 
                    onClick={onResetFilters}
                    className="btn btn-primary btn-lg bg-gradient-to-r from-purple-500 to-purple-600 border-none hover:from-purple-400 hover:to-purple-500 gap-3 shadow-xl hover:shadow-purple-500/25 transition-all duration-300 transform hover:scale-105"
                  >
                    <BookOpenIcon className="w-5 h-5" />
                    Tampilkan Semua Komik
                  </button>
                  <p className="text-purple-300/60 text-sm">
                    atau coba kata kunci pencarian yang berbeda
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MangaGridSection;