import { memo } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

/**
 * Pagination - Clean Professional Design
 */
const Pagination = memo(({ currentPage, totalPage, onPageChange, searchQuery, loading }) => {
  // Hide pagination when not needed
  if (searchQuery || loading || totalPage <= 1) {
    return null;
  }

  const getVisiblePages = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPage <= maxVisible) {
      for (let i = 1; i <= totalPage; i++) {
        pages.push(i);
      }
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
    <div className="flex items-center justify-center gap-1">
      {/* Previous Button */}
      <button
        className={`p-2 rounded-lg transition-colors ${currentPage <= 1
            ? 'text-gray-600 cursor-not-allowed'
            : 'text-gray-400 hover:text-white hover:bg-gray-800'
          }`}
        onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
      >
        <ChevronLeftIcon className="w-5 h-5" />
      </button>

      {/* Page Numbers */}
      <div className="flex items-center gap-1">
        {visiblePages.map((page, index) => {
          if (page === '...') {
            return (
              <span key={`ellipsis-${index}`} className="px-2 text-gray-600">
                •••
              </span>
            );
          }

          const isActive = currentPage === page;

          return (
            <button
              key={page}
              className={`min-w-[36px] h-9 rounded-lg text-sm font-medium transition-colors ${isActive
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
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
        className={`p-2 rounded-lg transition-colors ${currentPage >= totalPage
            ? 'text-gray-600 cursor-not-allowed'
            : 'text-gray-400 hover:text-white hover:bg-gray-800'
          }`}
        onClick={() => currentPage < totalPage && onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPage}
      >
        <ChevronRightIcon className="w-5 h-5" />
      </button>
    </div>
  );
});

export default Pagination;
