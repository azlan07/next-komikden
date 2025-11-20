import { useState, useRef, useEffect, forwardRef } from 'react';
import { MagnifyingGlassIcon, XMarkIcon, SparklesIcon } from '@heroicons/react/24/outline';

const SearchBar = forwardRef(({ searchQuery, onSearch, placeholder = "Cari manga & manhwa..." }, ref) => {
  const [localValue, setLocalValue] = useState(searchQuery || '');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setLocalValue(searchQuery || '');
  }, [searchQuery]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setLocalValue(value);
    onSearch(value);
  };

  const handleClearSearch = () => {
    setLocalValue('');
    onSearch('');
    (ref || inputRef).current?.focus();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(localValue);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleClearSearch();
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="relative group">
        {/* Search Icon */}
        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none z-10">
          <MagnifyingGlassIcon className={`h-6 w-6 transition-colors duration-300 ${
            isFocused || localValue ? 'text-purple-400' : 'text-purple-300/60'
          }`} />
        </div>
        
        {/* Input Field */}
        <input 
          ref={ref || inputRef}
          type="text"
          value={localValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          className={`
            w-full h-14 pl-14 pr-14 
            bg-gradient-to-r from-white/90 to-gray-50/90 
            backdrop-blur-sm
            border-2 border-purple-500/30 
            rounded-2xl 
            text-black text-lg 
            placeholder-gray-500/70 
            transition-all duration-300 
            focus:border-purple-400 
            focus:outline-none 
            focus:ring-4 
            focus:ring-purple-500/20 
            hover:border-purple-400/60
            ${isFocused ? 'shadow-2xl shadow-purple-500/20' : 'shadow-lg'}
          `}
          placeholder={placeholder}
          autoComplete="off"
          aria-label="Search manga and manhwa"
          aria-describedby="search-hint"
        />
        
        {/* Clear Button */}
        {localValue && (
          <button
            type="button"
            onClick={handleClearSearch}
            className="absolute inset-y-0 right-0 pr-5 flex items-center text-purple-300/60 hover:text-red-400 transition-colors duration-200 z-10"
            aria-label="Clear search"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        )}
        
        {/* Glow Effect */}
        {isFocused && (
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/10 to-purple-600/10 blur-xl -z-10 animate-pulse"></div>
        )}
      </form>
      
      {/* Search Hint */}
      <div id="search-hint" className="text-sm text-purple-200/60 mt-3 pl-3 flex items-center gap-2">
        <SparklesIcon className="h-4 w-4 text-purple-400" />
        <span>Cari berdasarkan judul, author, atau genre. Minimal 2 karakter.</span>
      </div>
    </div>
  );
});

SearchBar.displayName = 'SearchBar';

export default SearchBar;