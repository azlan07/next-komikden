'use client';

import { ChevronLeftIcon, ChevronRightIcon, ChevronDoubleLeftIcon, ChevronDoubleRightIcon } from '@heroicons/react/24/outline';

/**
 * Comics Pagination Component sesuai dokumentasi
 * Menggunakan Replace Pattern untuk chapter list pagination
 */
const ComicsPagination = ({ 
  currentPage, 
  totalPage, 
  onPageChange, 
  loading, 
  error 
}) => {
  // Hide jika loading, error, atau hanya 1 halaman (sesuai dokumentasi)
  if (loading || error || totalPage <= 1) {
    return null;
  }

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPage) {
      onPageChange(currentPage + 1);
    }
  };

  const handleFirstPage = () => {
    if (currentPage > 1) {
      onPageChange(1);
    }
  };

  const handleLastPage = () => {
    if (currentPage < totalPage) {
      onPageChange(totalPage);
    }
  };

  // Generate page numbers untuk navigasi
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPage, start + maxVisible - 1);
    
    // Adjust start if we're near the end
    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-4 mt-6 sm:mt-8 p-2 sm:p-4">
      {/* First Page Button */}
      <button
        onClick={handleFirstPage}
        disabled={currentPage <= 1}
        className="btn btn-sm sm:btn-md btn-outline border-purple-400/50 text-purple-300 hover:bg-purple-500/20 hover:border-purple-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 px-2 sm:px-4"
        title="First Page"
      >
        <ChevronDoubleLeftIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </button>

      {/* Previous Button */}
      <button
        onClick={handlePrevious}
        disabled={currentPage <= 1}
        className="btn btn-sm sm:btn-md btn-outline border-purple-400/50 text-purple-300 hover:bg-purple-500/20 hover:border-purple-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 gap-1 sm:gap-2 px-2 sm:px-4"
      >
        <ChevronLeftIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        <span className="hidden sm:inline">Previous</span>
      </button>
      
      {/* Page Numbers */}
      <div className="flex items-center gap-1 sm:gap-2 hidden sm:flex">
        {getPageNumbers().map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`btn btn-sm sm:btn-md transition-all duration-300 ${
              page === currentPage
                ? 'bg-purple-600 border-purple-500 text-white'
                : 'btn-outline border-purple-400/30 text-purple-300 hover:bg-purple-500/20 hover:border-purple-400'
            }`}
          >
            {page}
          </button>
        ))}
      </div>
      
      {/* Next Button */}
      <button
        onClick={handleNext}
        disabled={currentPage >= totalPage}
        className="btn btn-sm sm:btn-md btn-outline border-purple-400/50 text-purple-300 hover:bg-purple-500/20 hover:border-purple-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 gap-1 sm:gap-2 px-2 sm:px-4"
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRightIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </button>
      
      {/* Last Page Button */}
      <button
        onClick={handleLastPage}
        disabled={currentPage >= totalPage}
        className="btn btn-sm sm:btn-md btn-outline border-purple-400/50 text-purple-300 hover:bg-purple-500/20 hover:border-purple-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 px-2 sm:px-4"
        title="Last Page"
      >
        <ChevronDoubleRightIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </button>
      
      {/* Page Info */}
      <div className="hidden sm:flex items-center gap-2 text-purple-200/60 text-sm ml-4">
        <span>Halaman {currentPage} dari {totalPage}</span>
      </div>
    </div>
  );
};

export default ComicsPagination;