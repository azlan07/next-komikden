'use client';

import { MagnifyingGlassIcon, FunnelIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import SearchBar from '../SearchBar.jsx';
import FilterButtons from '../FilterButtons.jsx';

/**
 * Search and Filter Section Component with Dark Purple Theme
 * Controls untuk search dan filter
 */
const SearchFilterSection = ({
  searchQuery,
  currentType,
  onSearch,
  onTypeChange,
  onResetFilters
}) => {
  const hasActiveFilters = searchQuery || currentType !== 'project';

  return (
    <div className="relative" data-search-section="true">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-600/5 to-purple-400/5 rounded-3xl blur-3xl"></div>
      
      <div className="relative bg-gradient-to-br from-purple-900/20 to-purple-800/20 backdrop-blur-sm rounded-3xl p-8 border border-purple-500/20 shadow-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4 p-4 bg-gradient-to-r from-purple-500/20 to-purple-600/20 rounded-2xl border border-purple-400/30">
            <MagnifyingGlassIcon className="h-8 w-8 text-purple-300" />
            <h3 className="text-3xl lg:text-4xl font-bold text-white">
              Cari Komik Favorit
            </h3>
          </div>
          <p className="text-purple-200/80 text-lg max-w-2xl mx-auto leading-relaxed">
            Telusuri ribuan judul manga, manhwa, dan manhua terbaik
          </p>
        </div>
        
        {/* Search Bar */}
        <div className="max-w-4xl mx-auto mb-8">
          <SearchBar
            searchQuery={searchQuery}
            onSearch={onSearch}
            placeholder="Cari berdasarkan judul, author, genre, atau kata kunci..."
          />
        </div>
        
        {/* Filter Controls */}
        <div className="flex flex-wrap items-center justify-center gap-6">
          <div className="flex items-center gap-4 bg-gradient-to-r from-purple-800/30 to-purple-700/30 backdrop-blur-sm px-6 py-3 rounded-full border border-purple-500/30 shadow-lg">
            <div className="flex items-center gap-2">
              <FunnelIcon className="h-5 w-5 text-purple-300" />
              <span className="text-sm font-semibold text-purple-200">Filter Tipe:</span>
            </div>
            <FilterButtons
              currentType={currentType}
              onTypeChange={onTypeChange}
            />
          </div>
          
          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              className="btn btn-outline border-purple-400/50 text-purple-300 hover:bg-purple-500/20 hover:border-purple-400 transition-all duration-300 gap-2 shadow-lg"
            >
              <ArrowPathIcon className="w-4 h-4" />
              Reset Filter
            </button>
          )}
        </div>
        
        {/* Active Filter Tags */}
        {hasActiveFilters && (
          <div className="mt-8 text-center animate-fade-in">
            <div className="inline-flex items-center gap-3 bg-gradient-to-r from-purple-700/30 to-purple-600/30 backdrop-blur-sm px-6 py-4 rounded-full border border-purple-400/30 shadow-lg">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
              <span className="text-purple-200/80 font-medium">
                Filter aktif: 
                {searchQuery && (
                  <span className="text-purple-300 ml-2 font-semibold">"{searchQuery}"</span>
                )}
                {searchQuery && currentType !== 'project' && (
                  <span className="text-purple-400/60 mx-2">•</span>
                )}
                {currentType !== 'project' && (
                  <span className="text-purple-300 font-semibold">
                    Tipe: {currentType.charAt(0).toUpperCase() + currentType.slice(1)}
                  </span>
                )}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchFilterSection;