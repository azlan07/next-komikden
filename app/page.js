'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMangaData, useRecommendedManhwa } from './hooks/useMangaData';
import SearchBar from './components/SearchBar';
import FilterButtons from './components/FilterButtons';
import MangaCard from './components/MangaCard';
import Pagination from './components/Pagination';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';

/**
 * Homepage dengan daftar manga terbaru
 * Implementasi search workflow baris 111-126 dengan redesign tampilan
 */
export default function Home() {
  const router = useRouter();
  
  // Main manga data hook
  const {
    currentPage,
    totalPage,
    allManga,
    searchQuery,
    currentType,
    loading,
    error,
    handleSearch,
    handleTypeChange,
    handlePageChange,
    resetFilters,
    refetch
  } = useMangaData();

  // Recommended manhwa hook
  const {
    recommendedManhwa,
    loading: recommendedLoading,
    error: recommendedError,
    refetch: refetchRecommended
  } = useRecommendedManhwa();

  /**
   * Handle manga card click navigation
   */
  const handleMangaClick = (mangaId) => {
    router.push(`/comics/${mangaId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200/30 to-base-300/30">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-primary via-secondary to-accent text-primary-content shadow-2xl">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-white to-primary-content/80 bg-clip-text text-transparent">
              Komik-Den
            </h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Discover and read your favorite manga & manhwa online
            </p>
            <div className="flex justify-center gap-4 mt-6">
              <div className="badge badge-lg badge-accent">📚 Thousands of Titles</div>
              <div className="badge badge-lg badge-secondary">🆓 Free to Read</div>
              <div className="badge badge-lg badge-primary">⚡ Fast Updates</div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Recommended Manhwa Section */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-primary mb-4">🌟 Recommended for You</h2>
            <p className="text-base-content/70 text-lg">Handpicked selections just for manga lovers</p>
          </div>
          
          {recommendedLoading && (
            <div className="bg-base-100 rounded-3xl p-12 shadow-lg">
              <div className="flex justify-center">
                <LoadingSpinner />
              </div>
            </div>
          )}

          {recommendedError && (
            <div className="bg-base-100 rounded-3xl p-8 shadow-lg">
              <ErrorMessage 
                message={recommendedError}
                onRetry={refetchRecommended}
              />
            </div>
          )}

          {!recommendedLoading && recommendedManhwa.length > 0 && (
            <div className="bg-base-100 rounded-3xl p-8 shadow-xl">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {recommendedManhwa.map((manga, index) => (
                  <MangaCard
                    key={manga.manga_id || manga.id || `recommended-${index}`}
                    manga={manga}
                    onClick={() => handleMangaClick(manga.manga_id || manga.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {!recommendedLoading && recommendedManhwa.length === 0 && (
            <div className="bg-base-100 rounded-3xl p-12 text-center shadow-lg">
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-xl font-semibold mb-2">No recommendations yet</h3>
              <p className="text-base-content/60">Check back later for personalized recommendations!</p>
            </div>
          )}
        </section>

        {/* Search & Latest Manga Section */}
        <section>
          {/* Enhanced Search Section - Implementasi baris 111-126 */}
          <div className="bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 rounded-3xl p-8 shadow-xl mb-8 border border-primary/10">
            <div className="text-center mb-8">
              <h3 className="text-3xl font-bold text-primary mb-3">🔍 Discover Your Next Favorite</h3>
              <p className="text-base-content/70 text-lg">Search through thousands of manga and manhwa titles</p>
            </div>
            
            {/* Search Bar - Implementasi workflow dokumentasi */}
            <div className="max-w-3xl mx-auto mb-8">
              <SearchBar
                searchQuery={searchQuery}
                onSearch={handleSearch}
                placeholder="Search by title, author, genre, or keyword..."
              />
            </div>
            
            {/* Filter Controls */}
            <div className="flex flex-wrap items-center justify-center gap-6">
              <div className="flex items-center gap-3 bg-base-100 px-4 py-2 rounded-full shadow-md">
                <span className="text-sm font-semibold text-base-content/70">Filter Type:</span>
                <FilterButtons
                  currentType={currentType}
                  onTypeChange={handleTypeChange}
                />
              </div>
              
              {(searchQuery || currentType !== 'project') && (
                <button
                  onClick={resetFilters}
                  className="btn btn-outline btn-sm gap-2 hover:btn-primary transition-all duration-200 shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Reset All Filters
                </button>
              )}
            </div>
            
            {/* Search Results Summary */}
            {(searchQuery || currentType !== 'project') && (
              <div className="mt-6 text-center">
                <div className="inline-flex items-center gap-3 bg-base-100 px-6 py-3 rounded-full text-sm border border-primary/20 shadow-md">
                  <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <span className="text-base-content/70">
                    {searchQuery && `"${searchQuery}"`}
                    {searchQuery && currentType !== 'project' && ' • '}
                    {currentType !== 'project' && `Type: ${currentType.charAt(0).toUpperCase() + currentType.slice(1)}`}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Latest Manga Results */}
          <div className="bg-base-100 rounded-3xl shadow-xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 border-b border-base-300">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-primary">
                    {searchQuery ? '🔎 Search Results' : '🆕 Latest Updates'}
                  </h2>
                  <p className="text-base-content/70 mt-1">
                    {searchQuery ? `Found results for your search` : 'Fresh manga and manhwa updates'}
                  </p>
                </div>
                
                {!loading && allManga.length > 0 && (
                  <button
                    onClick={refetch}
                    className="btn btn-circle btn-outline btn-sm hover:btn-primary transition-colors"
                    title="Refresh"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="p-8">
              {/* Loading State */}
              {loading && (
                <div className="flex flex-col items-center justify-center py-16">
                  <LoadingSpinner />
                  <p className="text-base-content/60 mt-4">Loading amazing content...</p>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="py-8">
                  <ErrorMessage 
                    message={error}
                    onRetry={refetch}
                  />
                </div>
              )}

              {/* Manga Grid */}
              {!loading && allManga.length > 0 && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-6 mb-8">
                    {allManga.map((manga, index) => (
                      <MangaCard
                        key={manga.manga_id || manga.id || `manga-${index}`}
                        manga={manga}
                        onClick={() => handleMangaClick(manga.manga_id || manga.id)}
                      />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPage > 1 && (
                    <div className="border-t border-base-300 pt-8">
                      <Pagination
                        currentPage={currentPage}
                        totalPage={totalPage}
                        onPageChange={handlePageChange}
                      />
                    </div>
                  )}
                </>
              )}

              {/* No Results */}
              {!loading && allManga.length === 0 && (
                <div className="text-center py-16">
                  <div className="text-8xl mb-6">😔</div>
                  <h3 className="text-2xl font-bold mb-3 text-base-content">No manga found</h3>
                  <p className="text-base-content/60 mb-6 text-lg max-w-md mx-auto">
                    {searchQuery 
                      ? `No results found for "${searchQuery}". Try different keywords or check your spelling.`
                      : 'No manga available at the moment. Please check back later.'
                    }
                  </p>
                  {(searchQuery || currentType !== 'project') && (
                    <button 
                      onClick={resetFilters}
                      className="btn btn-primary btn-lg gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2a2 2 0 01-2 2H10a2 2 0 01-2-2V5z" />
                      </svg>
                      Show All Manga
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Enhanced Footer */}
      <footer className="bg-gradient-to-r from-base-300/50 to-base-200/50 mt-20 border-t border-base-300">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <div className="flex justify-center items-center gap-3 mb-4">
              <h3 className="text-2xl font-bold text-primary">Komik-Den</h3>
              <div className="badge badge-primary">v2.0</div>
            </div>
            <p className="text-base-content/70 mb-4">
              Your gateway to endless manga and manhwa adventures
            </p>
            <div className="flex justify-center gap-6 text-sm text-base-content/60">
              <span>© 2024 Komik-Den</span>
              <span>•</span>
              <span>Built with ❤️ using Next.js & TailwindCSS</span>
              <span>•</span>
              <span>
                Data by{' '}
                <a 
                  href="https://api.shngm.io" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="link link-primary hover:link-secondary transition-colors"
                >
                  api.shngm.io
                </a>
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}