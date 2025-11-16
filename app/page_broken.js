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
 * Homepage dengan implementasi Search Workflow baris 111-126
 * Redesigned untuk UX dan accessibility yang lebih baik
 */
export default function Home() {
  const router = useRouter();
  
  // Main manga data hook dengan search workflow yang diimplementasikan ulang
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
    <div className="min-h-screen bg-gradient-to-b from-base-100 to-base-200">
      {/* Header dengan gradient dan search */}
      <header className="bg-gradient-to-r from-primary via-primary-focus to-secondary text-primary-content shadow-xl">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-3 drop-shadow-lg">Komik-Den</h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto mb-8">
              Discover and read your favorite manga and manhwa online
            </p>
            
            {/* Featured search bar di header */}
            <div className="max-w-2xl mx-auto">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
                <SearchBar
                  searchQuery={searchQuery}
                  onSearch={handleSearch}
                  placeholder="Search thousands of manga & manhwa..."
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Recommended Manhwa Section */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-primary mb-2">✨ Recommended</h2>
              <p className="text-base-content/70">Hand-picked manhwa just for you</p>
            </div>
            
            {!recommendedLoading && recommendedManhwa.length > 0 && (
              <div className="badge badge-secondary badge-lg">
                {recommendedManhwa.length} titles
              </div>
            )}
          </div>
          
          {recommendedLoading && (
            <div className="flex justify-center py-12">
              <div className="text-center">
                <LoadingSpinner />
                <p className="mt-4 text-base-content/60">Loading recommendations...</p>
              </div>
            </div>
          )}

          {recommendedError && (
            <div className="bg-base-200 rounded-2xl p-8">
              <ErrorMessage 
                message={recommendedError}
                onRetry={refetchRecommended}
              />
            </div>
          )}

          {!recommendedLoading && recommendedManhwa.length > 0 && (
            <div className="bg-base-100 rounded-2xl p-6 shadow-lg">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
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
            <div className="bg-base-200 rounded-2xl p-12 text-center">
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-xl font-semibold mb-2">No recommendations yet</h3>
              <p className="text-base-content/60">Check back later for personalized recommendations!</p>
            </div>
          )}
        </section>

        {/* Main Content: Search & Latest Manga */}
        <section>
          {/* Enhanced Search Section */}
          <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-3xl p-8 shadow-xl mb-8">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-primary mb-2">🔍 Discover Your Next Favorite</h3>
              <p className="text-base-content/70">Search through thousands of manga and manhwa titles</p>
            </div>
            
            <div className="max-w-2xl mx-auto mb-6">
              <SearchBar
                searchQuery={searchQuery}
                onSearch={handleSearch}
                placeholder="Search by title, author, genre, or keyword..."
              />
            </div>
            
            {/* Filter Controls */}
            <div className="flex flex-wrap items-center justify-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-base-content/70">Filter:</span>
                <FilterButtons
                  currentType={currentType}
                  onTypeChange={handleTypeChange}
                />
              </div>
              
              {(searchQuery || currentType !== 'project') && (
                <button
                  onClick={resetFilters}
                  className="btn btn-outline btn-sm gap-2 hover:btn-primary transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Reset Filters
                </button>
              )}
            </div>
            
            {/* Search Results Summary */}
            {(searchQuery || currentType !== 'project') && (
              <div className="mt-4 text-center">
                <div className="inline-flex items-center gap-2 bg-base-100 px-4 py-2 rounded-full text-sm border">
                  <span className="text-base-content/70">
                    {searchQuery && `"${searchQuery}"`}
                    {searchQuery && currentType !== 'project' && ' • '}
                    {currentType !== 'project' && `Type: ${currentType}`}
                  </span>
                </div>
              </div>
            )}
          </div>
                    currentType={currentType}
                    onTypeChange={handleTypeChange}
                  />
                </div>
                
                <button
                  onClick={resetFilters}
                  className="btn btn-outline btn-sm gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Reset
                </button>
              </div>
            </div>
            
            {/* Results Summary */}
            {(searchQuery || currentType !== 'project') && (
              <div className="mt-6 p-4 bg-base-200 rounded-xl">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">Active filters:</span>
                  {searchQuery && (
                    <span className="badge badge-primary gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                      </svg>
                      "{searchQuery}"
                    </span>
                  )}
                  {currentType !== 'project' && (
                    <span className="badge badge-secondary">
                      {currentType}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Latest Manga Section */}
          <div className="bg-base-100 rounded-2xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 border-b border-base-300">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-primary mb-2">
                    {searchQuery ? '🔍 Search Results' : '📖 Latest Updates'}
                  </h2>
                  <p className="text-base-content/70">
                    {searchQuery ? `Found results for "${searchQuery}"` : 'Stay up to date with the newest chapters'}
                  </p>
                </div>
                
                {!loading && allManga.length > 0 && (
                  <div className="flex items-center gap-3">
                    <div className="stats stats-horizontal shadow-sm bg-base-200">
                      <div className="stat">
                        <div className="stat-title text-xs">Total</div>
                        <div className="stat-value text-sm">{allManga.length}</div>
                      </div>
                      <div className="stat">
                        <div className="stat-title text-xs">Page</div>
                        <div className="stat-value text-sm">{currentPage}/{totalPage}</div>
                      </div>
                    </div>
                    
                    <button
                      onClick={refetch}
                      className="btn btn-circle btn-sm btn-outline"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6">
              {/* Loading State */}
              {loading && (
                <div className="flex flex-col items-center justify-center py-16">
                  <LoadingSpinner />
                  <p className="mt-4 text-base-content/60">Fetching latest manga...</p>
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
                    <div className="border-t border-base-300 pt-6">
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
                  <h3 className="text-2xl font-bold mb-3">No manga found</h3>
                  <p className="text-base-content/60 mb-6 max-w-md mx-auto">
                    {searchQuery 
                      ? `We couldn't find any manga matching "${searchQuery}". Try different keywords.`
                      : 'No manga is available at the moment.'
                    }
                  </p>
                  
                  {(searchQuery || currentType !== 'project') && (
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <button 
                        onClick={resetFilters}
                        className="btn btn-primary"
                      >
                        🔄 Show All Manga
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-base-300 to-base-200 mt-20">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-2xl font-bold text-primary mb-4">Komik-Den</h3>
              <p className="text-base-content/70 mb-4">
                Your ultimate destination for reading manga and manhwa online.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li><a href="#" className="link link-hover">Latest Updates</a></li>
                <li><a href="#" className="link link-hover">Popular Manga</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">API Credits</h4>
              <div className="space-y-2">
                <a href="https://api.shngm.io" target="_blank" rel="noopener noreferrer" 
                   className="link link-primary block">
                  api.shngm.io - Manga Database
                </a>
                <a href="https://commento.shngm.io" target="_blank" rel="noopener noreferrer" 
                   className="link link-secondary block">
                  commento.shngm.io - Comments
                </a>
              </div>
            </div>
          </div>
          
          <div className="border-t border-base-300 mt-8 pt-8 text-center">
            <p className="text-base-content/60">
              &copy; 2024 Komik-Den. Built with Next.js and TailwindCSS.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}