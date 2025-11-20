'use client';

import { useState, useEffect, useRef } from 'react';
import { XMarkIcon, MagnifyingGlassIcon, FunnelIcon, ArrowPathIcon, SparklesIcon } from '@heroicons/react/24/outline';
import SearchBar from './SearchBar.jsx';
import FilterButtons from './FilterButtons.jsx';

/**
 * Search Modal Component with Dark Purple Theme
 * Modal untuk search dengan semua fitur dari SearchFilterSection
 */
const SearchModal = ({
  isOpen,
  onClose,
  searchQuery,
  currentType,
  onSearch,
  onTypeChange,
  onResetFilters
}) => {
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery || '');
  const [localCurrentType, setLocalCurrentType] = useState(currentType || 'project');
  const modalRef = useRef(null);

  // Update local state when props change
  useEffect(() => {
    setLocalSearchQuery(searchQuery || '');
    setLocalCurrentType(currentType || 'project');
  }, [searchQuery, currentType, isOpen]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      // Small delay to ensure modal is rendered
      const timer = setTimeout(() => {
        const searchInput = document.querySelector('.search-modal-active input[type="text"]');
        if (searchInput) {
          searchInput.focus();
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Handle backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === modalRef.current) {
      onClose();
    }
  };

  const handleLocalSearch = (value) => {
    setLocalSearchQuery(value);
    onSearch(value);
  };

  const handleLocalTypeChange = (type) => {
    setLocalCurrentType(type);
    onTypeChange(type);
  };

  const handleLocalResetFilters = () => {
    setLocalSearchQuery('');
    setLocalCurrentType('project');
    onResetFilters();
  };

  const handleApplyAndClose = () => {
    // Apply current filters if any
    if (localSearchQuery || localCurrentType !== 'project') {
      onSearch(localSearchQuery);
      onTypeChange(localCurrentType);
    }
    onClose();
  };

  const hasActiveFilters = localSearchQuery || localCurrentType !== 'project';

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in search-modal-active"
      onClick={handleBackdropClick}
    >
      <div className="bg-gradient-to-br from-dark-purple-950 via-purple-midnight-950 to-dark-purple-900 rounded-3xl shadow-2xl border border-purple-500/20 w-full max-w-4xl max-h-[90vh] overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-purple-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/20 rounded-xl">
              <MagnifyingGlassIcon className="h-6 w-6 text-purple-300" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Cari Komik Favorit</h2>
              <p className="text-purple-200/60 text-sm">Telusuri ribuan judul manga, manhwa, dan manhua</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="btn btn-circle btn-ghost text-purple-300 hover:text-white hover:bg-purple-500/20 transition-all duration-200"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Search Bar */}
          <div className="mb-8">
            <SearchBar
              searchQuery={localSearchQuery}
              onSearch={handleLocalSearch}
              placeholder="Cari berdasarkan judul, author, genre, atau kata kunci..."
            />
          </div>

          {/* Filter Section */}
          <div className="mb-8">
            <div className="flex flex-wrap items-center gap-6 justify-center">
              <div className="flex items-center gap-4 bg-gradient-to-r from-purple-800/30 to-purple-700/30 backdrop-blur-sm px-6 py-3 rounded-full border border-purple-500/30 shadow-lg">
                <div className="flex items-center gap-2">
                  <FunnelIcon className="h-5 w-5 text-purple-300" />
                  <span className="text-sm font-semibold text-purple-200">Filter Tipe:</span>
                </div>
                <FilterButtons
                  currentType={localCurrentType}
                  onTypeChange={handleLocalTypeChange}
                />
              </div>
              
              {hasActiveFilters && (
                <button
                  onClick={handleLocalResetFilters}
                  className="btn btn-outline border-purple-400/50 text-purple-300 hover:bg-purple-500/20 hover:border-purple-400 transition-all duration-300 gap-2 shadow-lg"
                >
                  <ArrowPathIcon className="w-4 h-4" />
                  Reset Filter
                </button>
              )}
            </div>
          </div>

          {/* Active Filter Tags */}
          {hasActiveFilters && (
            <div className="mb-8 text-center">
              <div className="inline-flex items-center gap-3 bg-gradient-to-r from-purple-700/30 to-purple-600/30 backdrop-blur-sm px-6 py-4 rounded-full border border-purple-400/30 shadow-lg">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                <span className="text-purple-200/80 font-medium">
                  Filter aktif: 
                  {localSearchQuery && (
                    <span className="text-purple-300 ml-2 font-semibold">"{localSearchQuery}"</span>
                  )}
                  {localSearchQuery && localCurrentType !== 'project' && (
                    <span className="text-purple-400/60 mx-2">•</span>
                  )}
                  {localCurrentType !== 'project' && (
                    <span className="text-purple-300 font-semibold">
                      Tipe: {localCurrentType.charAt(0).toUpperCase() + localCurrentType.slice(1)}
                    </span>
                  )}
                </span>
              </div>
            </div>
          )}

          {/* Search Hint */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 text-sm text-purple-200/60">
              <SparklesIcon className="h-4 w-4 text-purple-400" />
              <span>Ketik minimal 2 karakter untuk mulai pencarian</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 bg-purple-900/20 border-t border-purple-500/20">
          <div className="text-sm text-purple-200/60">
            Tekan <kbd className="kbd kbd-sm bg-purple-800/50 text-purple-200">ESC</kbd> untuk menutup
          </div>
          <button
            onClick={handleApplyAndClose}
            className="btn bg-gradient-to-r from-purple-500 to-purple-600 border-none text-white hover:from-purple-400 hover:to-purple-500 shadow-lg hover:shadow-purple-500/25 transition-all duration-300"
          >
            Tutup & Terapkan Filter
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes scale-in {
          from { 
            opacity: 0; 
            transform: scale(0.95) translateY(20px); 
          }
          to { 
            opacity: 1; 
            transform: scale(1) translateY(0); 
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
        
        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default SearchModal;