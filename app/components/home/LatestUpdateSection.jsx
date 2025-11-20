'use client';

import { FireIcon, ClockIcon } from '@heroicons/react/24/outline';
import MangaCard from '../MangaCard.jsx';
import LoadingSpinner from '../LoadingSpinner.jsx';
import ErrorMessage from '../ErrorMessage.jsx';

/**
 * Latest Update Section Component with Dark Purple Theme
 * Menampilkan latest update dengan layout khusus: 5 vertical + 10 grid = 15 total
 */
const LatestUpdateSection = ({
  latestManga = [],
  loading = false,
  error = null,
  onRetry,
  onMangaClick
}) => {
  // Split data: 5 untuk vertical, 10 untuk grid
  const verticalManga = latestManga.slice(0, 5);
  const gridManga = latestManga.slice(5, 15);

  return (
    <section className="relative">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-l from-purple-500/5 to-transparent rounded-3xl blur-3xl"></div>
      
      <div className="relative">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4 p-4 bg-gradient-to-r from-purple-600/20 to-purple-500/20 rounded-2xl border border-purple-400/30 backdrop-blur-sm">
            <ClockIcon className="h-8 w-8 text-purple-300" />
            <h2 className="text-3xl lg:text-4xl font-bold text-white">
              Update Terbaru
            </h2>
            <ClockIcon className="h-8 w-8 text-purple-300" />
          </div>
          <p className="text-purple-200/80 text-lg max-w-2xl mx-auto leading-relaxed">
            Chapter dan series terbaru yang baru saja diupload untuk Anda
          </p>
        </div>
        
        {loading && (
          <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/30 backdrop-blur-sm rounded-3xl p-12 border border-purple-500/20">
            <div className="flex flex-col items-center">
              <LoadingSpinner />
              <p className="text-purple-200/60 mt-4">Memuat update terbaru...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/30 backdrop-blur-sm rounded-3xl p-8 border border-purple-500/20">
            <ErrorMessage 
              error={error}
              onRetry={onRetry}
            />
          </div>
        )}

        {!loading && latestManga.length > 0 && (
          <div className="bg-gradient-to-br from-purple-900/20 to-purple-800/20 backdrop-blur-sm rounded-3xl p-8 border border-purple-500/20 shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Trending Vertical Cards */}
              <div className="lg:col-span-5">
                <div className="flex items-center gap-2 mb-6">
                  <FireIcon className="h-6 w-6 text-orange-400" />
                  <h3 className="text-xl font-semibold text-white">
                    Trending Sekarang
                  </h3>
                </div>
                <div className="space-y-4">
                  {verticalManga.map((manga, index) => (
                    <div 
                      key={manga.manga_id || manga.id || `vertical-${index}`}
                      className="group flex gap-4 p-4 bg-gradient-to-r from-purple-800/20 to-purple-700/20 rounded-xl border border-purple-500/20 hover:border-purple-400/40 hover:bg-gradient-to-r hover:from-purple-700/30 hover:to-purple-600/30 transition-all duration-300 cursor-pointer animate-fade-in-up"
                      style={{ animationDelay: `${index * 0.1}s` }}
                      onClick={() => onMangaClick(manga.manga_id || manga.id)}
                    >
                      <div className="w-16 h-20 flex-shrink-0">
                        <img 
                          src={manga.thumb || manga.cover_image_url || '/placeholder-manga.svg'} 
                          alt={manga.title}
                          className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform shadow-lg border border-purple-500/30"
                          onError={(e) => {
                            e.target.src = '/placeholder-manga.svg';
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm line-clamp-2 text-white group-hover:text-purple-300 transition-colors">
                          {manga.title || 'Untitled'}
                        </h4>
                        <p className="text-xs text-purple-200/60 mt-1">
                          {manga.type || 'Manga'}
                        </p>
                        {manga.latest_chapter_number && (
                          <p className="text-xs text-purple-400 mt-1 flex items-center gap-1">
                            <ClockIcon className="w-3 h-3" />
                            Ch. {manga.latest_chapter_number}
                          </p>
                        )}
                        {manga.updated_on && (
                          <p className="text-xs text-purple-300/50 mt-1">
                            Update: {new Date(manga.updated_on).toLocaleDateString('id-ID')}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-center text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Grid Cards */}
              <div className="lg:col-span-7">
                <div className="flex items-center gap-2 mb-6">
                  <ClockIcon className="h-6 w-6 text-purple-400" />
                  <h3 className="text-xl font-semibold text-white">
                    Rilis Terbaru
                  </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {gridManga.map((manga, index) => (
                    <div 
                      key={manga.manga_id || manga.id || `grid-${index}`}
                      className="animate-fade-in-up"
                      style={{ animationDelay: `${(index + 5) * 0.1}s` }}
                    >
                      <MangaCard
                        manga={manga}
                        onClick={() => onMangaClick(manga.manga_id || manga.id)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {!loading && latestManga.length === 0 && !error && (
          <div className="bg-gradient-to-br from-purple-900/20 to-purple-800/20 backdrop-blur-sm rounded-3xl p-12 text-center border border-purple-500/20">
            <div className="space-y-4">
              <div className="text-6xl mb-6">📱</div>
              <h3 className="text-2xl font-semibold text-white mb-2">
                Belum Ada Update
              </h3>
              <p className="text-purple-200/60 max-w-md mx-auto leading-relaxed">
                Kami sedang menyiapkan konten terbaru untuk Anda. 
                Silakan kembali lagi nanti!
              </p>
              <div className="pt-4">
                <button 
                  onClick={onRetry}
                  className="btn btn-outline btn-sm border-purple-400/50 text-purple-300 hover:bg-purple-500/20 hover:border-purple-400"
                >
                  Refresh Update
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default LatestUpdateSection;