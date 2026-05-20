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
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 mt-4 sm:mt-6 p-2 font-mono">
      {/* First Page Button */}
      <button
        onClick={handleFirstPage}
        disabled={currentPage <= 1}
        className={`flex items-center justify-center border-4 border-brutal-dark transition-all duration-200 px-3 py-2 sm:px-4 sm:py-3 ${
          currentPage <= 1 
            ? 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50 shadow-none' 
            : 'bg-white text-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)] sm:shadow-[4px_4px_0_rgba(0,0,0,1)] hover:bg-brutal-lime hover:translate-y-0.5 hover:translate-x-0.5 hover:shadow-none'
        }`}
        title="FIRST PAGE"
      >
        <ChevronDoubleLeftIcon className="w-4 h-4 sm:w-6 sm:h-6 stroke-2" />
      </button>

      {/* Previous Button */}
      <button
        onClick={handlePrevious}
        disabled={currentPage <= 1}
        className={`flex items-center justify-center gap-2 border-4 border-brutal-dark font-black uppercase transition-all duration-200 px-3 py-2 sm:px-6 sm:py-3 ${
          currentPage <= 1 
            ? 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50 shadow-none' 
            : 'bg-white text-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)] sm:shadow-[4px_4px_0_rgba(0,0,0,1)] hover:bg-brutal-cyan hover:translate-y-0.5 hover:translate-x-0.5 hover:shadow-none'
        }`}
      >
        <ChevronLeftIcon className="w-4 h-4 sm:w-6 sm:h-6 stroke-2" />
        <span className="hidden sm:inline">PREV</span>
      </button>
      
      {/* Compact Page Info for Mobile (Hidden on sm) */}
      <div className="flex sm:hidden items-center justify-center px-3 py-2 bg-brutal-lime border-4 border-brutal-dark text-brutal-dark font-black text-sm shadow-[2px_2px_0_rgba(0,0,0,1)] min-w-[70px]">
        <span>{currentPage} / {totalPage}</span>
      </div>

      {/* Page Numbers for Desktop (Hidden on mobile) */}
      <div className="hidden sm:flex items-center gap-2">
        {getPageNumbers().map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`flex items-center justify-center w-12 h-12 font-black text-xl border-4 border-brutal-dark transition-all duration-200 ${
              page === currentPage
                ? 'bg-brutal-dark text-brutal-lime shadow-none translate-y-0.5 translate-x-0.5'
                : 'bg-white text-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] hover:bg-brutal-pink hover:translate-y-0.5 hover:translate-x-0.5 hover:shadow-none'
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
        className={`flex items-center justify-center gap-2 border-4 border-brutal-dark font-black uppercase transition-all duration-200 px-3 py-2 sm:px-6 sm:py-3 ${
          currentPage >= totalPage 
            ? 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50 shadow-none' 
            : 'bg-white text-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)] sm:shadow-[4px_4px_0_rgba(0,0,0,1)] hover:bg-brutal-cyan hover:translate-y-0.5 hover:translate-x-0.5 hover:shadow-none'
        }`}
      >
        <span className="hidden sm:inline">NEXT</span>
        <ChevronRightIcon className="w-4 h-4 sm:w-6 sm:h-6 stroke-2" />
      </button>
      
      {/* Last Page Button */}
      <button
        onClick={handleLastPage}
        disabled={currentPage >= totalPage}
        className={`flex items-center justify-center border-4 border-brutal-dark transition-all duration-200 px-3 py-2 sm:px-4 sm:py-3 ${
          currentPage >= totalPage 
            ? 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50 shadow-none' 
            : 'bg-white text-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)] sm:shadow-[4px_4px_0_rgba(0,0,0,1)] hover:bg-brutal-lime hover:translate-y-0.5 hover:translate-x-0.5 hover:shadow-none'
        }`}
        title="LAST PAGE"
      >
        <ChevronDoubleRightIcon className="w-4 h-4 sm:w-6 sm:h-6 stroke-2" />
      </button>
      
      {/* Page Info for Desktop (Hidden on mobile) */}
      <div className="hidden sm:flex items-center ml-4 px-4 py-2 bg-brutal-lime border-4 border-brutal-dark text-brutal-dark font-black uppercase shadow-[4px_4px_0_rgba(0,0,0,1)]">
        <span>HALAMAN {currentPage} / {totalPage}</span>
      </div>
    </div>
  );
};

export default ComicsPagination;