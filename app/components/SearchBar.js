import { useState, useRef, useEffect } from 'react';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';

/**
 * SearchBar component untuk pencarian manga
 * Implementasi Search Workflow sesuai dokumentasi (debouncing 500ms)
 * Redesign untuk accessibility dan UX yang lebih baik
 */
const SearchBar = ({ searchQuery, onSearch, placeholder = "Search manga & manhwa..." }) => {
  const [localValue, setLocalValue] = useState(searchQuery || '');
  const inputRef = useRef(null);

  // Sync dengan searchQuery dari parent
  useEffect(() => {
    setLocalValue(searchQuery || '');
  }, [searchQuery]);

  // Handle input change dengan real-time update
  const handleInputChange = (e) => {
    const value = e.target.value;
    setLocalValue(value);
    onSearch(value); // Trigger search dengan debouncing di parent
  };

  // Handle clear search
  const handleClearSearch = () => {
    setLocalValue('');
    onSearch('');
    inputRef.current?.focus();
  };

  // Handle submit form
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(localValue);
  };

  // Handle key events
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleClearSearch();
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="relative group">
        {/* Search Icon */}
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <MagnifyingGlassIcon className="h-5 w-5 text-primary transition-colors" />
        </div>
        
        {/* Input Field - Redesigned untuk accessibility */}
        <input 
          ref={inputRef}
          type="text"
          value={localValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          className="input input-bordered w-full pl-12 pr-12 h-12 bg-base-100 border-2 border-base-300 rounded-xl text-base placeholder-base-content/50 transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 hover:border-primary/60"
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
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-base-content/40 hover:text-error transition-colors"
            aria-label="Clear search"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        )}
      </form>
      
      {/* Search Hint */}
      <div id="search-hint" className="text-xs text-base-content/60 mt-2 pl-2">
        💡 Tip: Search by title, author, or genre. Minimum 2 characters required.
      </div>
    </div>
  );
};

export default SearchBar;