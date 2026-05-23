'use client';

import { useState, useEffect, useRef } from 'react';
import { XMarkIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';

const SearchModal = ({
  isOpen,
  onClose,
  searchQuery,
  currentType,
  onSearch,
  onTypeChange,
  onResetFilters
}) => {
  const { isAdmin } = useAuth();
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery || '');
  const [localCurrentType, setLocalCurrentType] = useState(currentType || 'project');
  const inputRef = useRef(null);

  useEffect(() => {
    setLocalSearchQuery(searchQuery || '');
    setLocalCurrentType(currentType || 'project');
  }, [searchQuery, currentType, isOpen]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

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
    <div className="fixed inset-0 z-50 bg-brutal-bg border-4 border-brutal-dark overflow-y-auto">
      <div className="container mx-auto px-4 py-8 pb-32">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 bg-brutal-pink border-4 border-brutal-dark p-4 shadow-brutal-sm">
          <h2 className="text-2xl font-black text-brutal-dark uppercase">CARI KOMIK</h2>
          <button
            onClick={onClose}
            className="p-2 bg-white border-4 border-brutal-dark hover:bg-brutal-lime transition-colors"
          >
            <XMarkIcon className="w-6 h-6 stroke-2 text-brutal-dark" />
          </button>
        </div>

        {/* Search Input */}
        <div className="relative mb-8 shadow-brutal-sm">
          <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 text-brutal-dark stroke-2" />
          <input
            ref={inputRef}
            type="text"
            value={localSearchQuery}
            onChange={handleSearch}
            placeholder="CARI JUDUL KOMIK..."
            className="w-full pl-16 pr-4 py-4 bg-white border-4 border-brutal-dark text-xl font-black text-brutal-dark placeholder-brutal-dark/50 focus:outline-none focus:bg-brutal-lime transition-colors uppercase"
          />
        </div>

        {/* Type Filter */}
        <div className="mb-8 p-4 bg-white border-4 border-brutal-dark shadow-brutal-sm">
          <p className="text-lg font-black text-brutal-dark mb-4 uppercase">FILTER TIPE</p>
          <div className="flex flex-wrap sm:flex-nowrap gap-4">
            <button
              onClick={() => handleTypeChange('project')}
              className={`flex-1 py-3 text-lg font-black uppercase border-4 border-brutal-dark transition-all ${localCurrentType === 'project'
                  ? 'bg-brutal-cyan text-brutal-dark translate-y-1 translate-x-1 shadow-none'
                  : 'bg-white text-brutal-dark hover:bg-brutal-lime shadow-brutal-sm active:translate-y-1 active:translate-x-1 active:shadow-none'
                }`}
            >
              PROJECT
            </button>
            <button
              onClick={() => handleTypeChange('mirror')}
              className={`flex-1 py-3 text-lg font-black uppercase border-4 border-brutal-dark transition-all ${localCurrentType === 'mirror'
                  ? 'bg-brutal-cyan text-brutal-dark translate-y-1 translate-x-1 shadow-none'
                  : 'bg-white text-brutal-dark hover:bg-brutal-lime shadow-brutal-sm active:translate-y-1 active:translate-x-1 active:shadow-none'
                }`}
            >
              MIRROR
            </button>
            <button
              onClick={() => handleTypeChange('komikcast')}
              className={`flex-1 py-3 text-lg font-black uppercase border-4 border-brutal-dark transition-all ${localCurrentType === 'komikcast'
                  ? 'bg-brutal-cyan text-brutal-dark translate-y-1 translate-x-1 shadow-none'
                  : 'bg-white text-brutal-dark hover:bg-brutal-lime shadow-brutal-sm active:translate-y-1 active:translate-x-1 active:shadow-none'
                }`}
            >
              KOMIKCAST
            </button>
            {isAdmin && isAdmin() && (
              <button
                onClick={() => handleTypeChange('doujindesu')}
                className={`flex-1 py-3 text-lg font-black uppercase border-4 border-brutal-dark transition-all ${localCurrentType === 'doujindesu'
                    ? 'bg-brutal-cyan text-brutal-dark translate-y-1 translate-x-1 shadow-none'
                    : 'bg-white text-brutal-dark hover:bg-brutal-lime shadow-brutal-sm active:translate-y-1 active:translate-x-1 active:shadow-none'
                  }`}
              >
                DOUJINDESU
              </button>
            )}
          </div>
        </div>

        {/* Active Filters */}
        {(localSearchQuery || localCurrentType !== 'project') && (
          <div className="flex items-center justify-between p-4 bg-brutal-lime border-4 border-brutal-dark mb-8 shadow-brutal-sm">
            <span className="text-lg font-black text-brutal-dark uppercase break-words w-2/3">
              {localSearchQuery && `"${localSearchQuery}"`}
              {localSearchQuery && localCurrentType !== 'project' && ' • '}
              {localCurrentType !== 'project' && `TIPE: ${localCurrentType}`}
            </span>
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-white border-4 border-brutal-dark font-black uppercase text-brutal-dark hover:bg-brutal-pink hover:text-white transition-colors"
            >
              RESET
            </button>
          </div>
        )}

        {/* Hint */}
        <p className="text-center text-sm font-bold font-mono text-brutal-dark bg-white border-2 border-brutal-dark p-2 inline-block shadow-brutal-sm mx-auto flex w-fit uppercase">
          KETIK MINIMAL 2 KARAKTER UNTUK MULAI PENCARIAN
        </p>

        {/* Close Button */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t-4 border-brutal-dark">
          <button
            onClick={onClose}
            className="w-full py-4 bg-brutal-dark hover:bg-brutal-pink text-white font-black text-xl uppercase border-4 border-brutal-dark transition-colors"
          >
            TUTUP
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;