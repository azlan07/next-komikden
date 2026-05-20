import { memo } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

/**
 * Pagination - Clean Professional Design
 */
const Pagination = memo(({ currentPage, totalPage, onPageChange, searchQuery, loading }) => {
  if (searchQuery || loading || totalPage <= 1) {
    return null;
  }

  const getVisiblePages = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPage <= maxVisible) {
      for (let i = 1; i <= totalPage; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPage);
      } else if (currentPage >= totalPage - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPage - 3; i <= totalPage; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPage);
      }
    }

    return pages;
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="flex items-center justify-center gap-2 font-mono">
      {/* Previous Button */}
      <button
        className={`p-2 border-4 border-brutal-dark shadow-brutal-sm transition-transform active:translate-y-1 active:translate-x-1 active:shadow-none ${currentPage <= 1
            ? 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50'
            : 'bg-white text-brutal-dark hover:bg-brutal-lime'
          }`}
        onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
      >
        <ChevronLeftIcon className="w-6 h-6 stroke-2" />
      </button>

      {/* Page Numbers */}
      <div className="flex items-center gap-2">
        {visiblePages.map((page, index) => {
          if (page === '...') {
            return (
              <span key={`ellipsis-${index}`} className="px-2 text-brutal-dark font-black tracking-widest">
                •••
              </span>
            );
          }

          const isActive = currentPage === page;

          return (
            <button
              key={page}
              className={`min-w-[44px] h-11 border-4 border-brutal-dark text-lg font-black transition-transform shadow-brutal-sm ${isActive
                  ? 'bg-brutal-pink text-white translate-y-1 translate-x-1 shadow-none'
                  : 'bg-white text-brutal-dark hover:bg-brutal-cyan active:translate-y-1 active:translate-x-1 active:shadow-none'
                }`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          );
        })}
      </div>

      {/* Next Button */}
      <button
        className={`p-2 border-4 border-brutal-dark shadow-brutal-sm transition-transform active:translate-y-1 active:translate-x-1 active:shadow-none ${currentPage >= totalPage
            ? 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50'
            : 'bg-white text-brutal-dark hover:bg-brutal-lime'
          }`}
        onClick={() => currentPage < totalPage && onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPage}
      >
        <ChevronRightIcon className="w-6 h-6 stroke-2" />
      </button>
    </div>
  );
});

export default Pagination;
