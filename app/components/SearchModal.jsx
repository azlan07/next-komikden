'use client';

import { useState, useEffect, useRef } from 'react';
import { XMarkIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

/**
 * Search Modal - Clean Professional Design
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
  const inputRef = useRef(null);

  // Update local state when props change
  useEffect(() => {
    setLocalSearchQuery(searchQuery || '');
    setLocalCurrentType(currentType || 'project');
  }, [searchQuery, currentType, isOpen]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setLocalSearchQuery(value);
    onSearch(value);
  };

  const handleTypeChange = (type) => {
    setLocalCurrentType(type);
    onTypeChange(type);
  };

  const handleReset = () => {
    setLocalSearchQuery('');
    setLocalCurrentType('project');
    onResetFilters();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-gray-950/95 backdrop-blur-sm">
      <div className="container mx-auto px-4 pt-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">Cari Komik</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white transition-colors"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Search Input */}
        <div className="relative mb-6">
          <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            ref={inputRef}
            type="text"
            value={localSearchQuery}
            onChange={handleSearch}
            placeholder="Cari judul komik..."
            className="w-full pl-12 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Type Filter */}
        <div className="mb-6">
          <p className="text-sm text-gray-500 mb-3">Filter Tipe</p>
          <div className="flex gap-2">
            <button
              onClick={() => handleTypeChange('project')}
              className={`flex-1 py-2.5 text-sm rounded-lg transition-colors ${localCurrentType === 'project'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
            >
              Project
            </button>
            <button
              onClick={() => handleTypeChange('mirror')}
              className={`flex-1 py-2.5 text-sm rounded-lg transition-colors ${localCurrentType === 'mirror'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
            >
              Mirror
            </button>
          </div>
        </div>

        {/* Active Filters */}
        {(localSearchQuery || localCurrentType !== 'project') && (
          <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg mb-6">
            <span className="text-sm text-gray-400">
              {localSearchQuery && `"${localSearchQuery}"`}
              {localSearchQuery && localCurrentType !== 'project' && ' • '}
              {localCurrentType !== 'project' && `Tipe: ${localCurrentType}`}
            </span>
            <button
              onClick={handleReset}
              className="text-sm text-purple-400 hover:text-purple-300"
            >
              Reset
            </button>
          </div>
        )}

        {/* Hint */}
        <p className="text-center text-sm text-gray-600">
          Ketik minimal 2 karakter untuk mulai pencarian
        </p>

        {/* Close Button */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gray-950 border-t border-gray-800">
          <button
            onClick={onClose}
            className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;