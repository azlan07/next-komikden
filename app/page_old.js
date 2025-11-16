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
 * Sesuai dokumentasi: App.jsx - Homepage dengan grid manga terbaru
 */
export default function Home() {
  const router = useRouter();
  
  // Main manga data hook as per documentation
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

  // Recommended manhwa hook as per documentation  
  const {
    recommendedManhwa,
    loading: recommendedLoading,
    error: recommendedError,
    refetch: refetchRecommended
  } = useRecommendedManhwa();

  /**
   * Handle manga card click navigation
   * Navigate to manga detail: /comics/{mangaId}
   */
  const handleMangaClick = (mangaId) => {
    router.push(`/comics/${mangaId}`);
  };

  return (
    <div className="min-h-screen bg-base-100">
      {/* Header */}
      <div className="bg-primary text-primary-content shadow-lg">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-2">Komik-Den</h1>
            <p className="text-lg opacity-90">Read your favorite manga and manhwa online</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Recommended Manhwa Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6 text-primary">Recommended Manhwa</h2>
          
          {recommendedLoading && (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          )}

          {recommendedError && (
            <ErrorMessage 
              message={recommendedError}
              onRetry={refetchRecommended}
            />
          )}

          {!recommendedLoading && recommendedManhwa.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {recommendedManhwa.map((manga) => (
                <MangaCard
                  key={manga.id}
                  manga={manga}
                  onClick={() => handleMangaClick(manga.id)}
                />
              ))}
            </div>
          )}

          {!recommendedLoading && recommendedManhwa.length === 0 && (
            <div className="text-center py-8 text-base-content/60">
              No recommended manhwa available at the moment.
            </div>
          )}
        </section>

        {/* Main Content: Search, Filter & Latest Manga */}
        <section>
          {/* Search and Filter Section */}
          <div className="bg-base-200 rounded-lg p-6 shadow-lg mb-8">
            <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
              <div className="flex-1 w-full lg:max-w-md">
                <SearchBar
                  searchQuery={searchQuery}
                  onSearch={handleSearch}
                  placeholder="Search manga & manhwa..."
                />
              </div>
              
              <div className="flex gap-2">
                <FilterButtons
                  currentType={currentType}
                  onTypeChange={handleTypeChange}
                />
                
                <button
                  onClick={resetFilters}
                  className="btn btn-outline btn-sm"
                  title="Reset all filters"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Reset
                </button>
              </div>
            </div>
            
            {/* Results Summary */}
            {(searchQuery || currentType !== 'project') && (
              <div className="mt-4 text-sm text-base-content/70">
                {searchQuery && (
                  <span>Search results for "{searchQuery}"</span>
                )}
                {searchQuery && currentType !== 'project' && <span> • </span>}
                {currentType !== 'project' && (
                  <span>Filtered by: {currentType}</span>
                )}
              </div>
            )}
          </div>

          {/* Latest Manga Section */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-primary">
                {searchQuery ? 'Search Results' : 'Latest Updates'}
              </h2>
              
              {!loading && allManga.length > 0 && (
                <button
                  onClick={refetch}
                  className="btn btn-ghost btn-sm"
                  title="Refresh"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Refresh
                </button>
              )}
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex justify-center py-12">
                <LoadingSpinner />
              </div>
            )}

            {/* Error State */}
            {error && (
              <ErrorMessage 
                message={error}
                onRetry={refetch}
              />
            )}

            {/* Manga Grid - displays manga with pagination as per documentation */}
            {!loading && allManga.length > 0 && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 mb-8">
                  {allManga.map((manga) => (
                    <MangaCard
                      key={manga.id}
                      manga={manga}
                      onClick={() => handleMangaClick(manga.id)}
                    />
                  ))}
                </div>

                {/* Pagination - preserves search query as per documentation */}
                {totalPage > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPage={totalPage}
                    onPageChange={handlePageChange}
                  />
                )}
              </>
            )}

            {/* No Results */}
            {!loading && allManga.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">😔</div>
                <h3 className="text-xl font-semibold mb-2">No manga found</h3>
                <p className="text-base-content/60 mb-4">
                  {searchQuery 
                    ? `No results found for "${searchQuery}". Try different keywords.`
                    : 'No manga available at the moment.'
                  }
                </p>
                {(searchQuery || currentType !== 'project') && (
                  <button 
                    onClick={resetFilters}
                    className="btn btn-primary"
                  >
                    Show All Manga
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-base-200 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-base-content/60">
            <p>&copy; 2024 Komik-Den. Built with Next.js and TailwindCSS.</p>
            <p className="text-sm mt-2">
              Data provided by{' '}
              <a href="https://api.shngm.io" target="_blank" rel="noopener noreferrer" className="link">
                api.shngm.io
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

  const {
    recommendedManhwa,
    loading: recommendedLoading,
    error: recommendedError,
    refetch: refetchRecommended
  } = useRecommendedManhwa();

  const handleMangaClick = (manga) => {
    const mangaId = manga.id || manga._id || manga.slug || manga.title?.replace(/\s+/g, '-').toLowerCase();
    if (mangaId) {
      router.push(`/comics/${mangaId}`);
    } else {
      console.error('Manga missing identifier:', manga);
    }
  };

  const showRecommended = !searchQuery && currentType === 'project' && currentPage === 1;

  return (
    <div className="min-h-screen bg-base-100">
      {/* Header */}
      <div className="navbar bg-base-100 shadow-sm">
        <div className="navbar-start">
          <h1 className="text-xl font-bold text-primary">KomikDen</h1>
        </div>
        <div className="navbar-center">
          <SearchBar 
            searchQuery={searchQuery} 
            onSearch={handleSearch}
            placeholder="Cari manga/manhwa..."
          />
        </div>
        <div className="navbar-end">
          <FilterButtons 
            currentType={currentType}
            onTypeChange={handleTypeChange}
          />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Recommended Section */}
        {showRecommended && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Recommended Manhwa</h2>
              {recommendedError && (
                <button 
                  className="btn btn-sm btn-outline" 
                  onClick={refetchRecommended}
                >
                  Retry
                </button>
              )}
            </div>
            
            {recommendedLoading ? (
              <LoadingSpinner text="Loading recommended manhwa..." />
            ) : recommendedError ? (
              <ErrorMessage 
                error={recommendedError} 
                onRetry={refetchRecommended}
              />
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {recommendedManhwa.slice(0, 5).map((manga, index) => (
                  <MangaCard 
                    key={manga.id || manga._id || manga.slug || `recommended-${index}`} 
                    manga={manga} 
                    onClick={handleMangaClick}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Main Content */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              {searchQuery ? `Search Results: "${searchQuery}"` : 'Latest Manga'}
            </h2>
            <div className="flex gap-2">
              {searchQuery && (
                <button 
                  className="btn btn-sm btn-outline" 
                  onClick={resetFilters}
                >
                  Clear Search
                </button>
              )}
              {error && (
                <button 
                  className="btn btn-sm btn-outline" 
                  onClick={refetch}
                >
                  Retry
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : error ? (
            <ErrorMessage 
              message={error}
              onRetry={refetch}
            />
          ) : (
            <>
              {/* Manga Grid */}
              {allManga.length > 0 && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 mb-8">
                    {allManga.map((manga) => (
                      <MangaCard
                        key={manga.id}
                        manga={manga}
                        onClick={() => handleMangaClick(manga.id)}
                      />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPage > 1 && (
                    <Pagination
                      currentPage={currentPage}
                      totalPage={totalPage}
                      onPageChange={handlePageChange}
                    />
                  )}
                </>
              )}

              {/* No Results */}
              {allManga.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">😔</div>
                  <h3 className="text-xl font-semibold mb-2">No manga found</h3>
                  <p className="text-base-content/60 mb-4">
                    {searchQuery 
                      ? `No results found for "${searchQuery}". Try different keywords.`
                      : 'No manga available at the moment.'
                    }
                  </p>
                  {(searchQuery || currentType !== 'project') && (
                    <button 
                      onClick={resetFilters}
                      className="btn btn-primary"
                    >
                      Show All Manga
                    </button>
                  )}
                </div>
              )}
            </>
          )}
