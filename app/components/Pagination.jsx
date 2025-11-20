import { ChevronLeftIcon, ChevronRightIcon, EllipsisHorizontalIcon, ChevronDoubleLeftIcon, ChevronDoubleRightIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

const Pagination = ({ currentPage, totalPage, onPageChange, searchQuery, loading, error }) => {
  // Hide pagination saat search, loading, atau error (sesuai dokumentasi)
  if (searchQuery || loading || error || totalPage <= 1) {
    return null;
  }

  const getVisiblePages = () => {
    const pages = [];
    const maxVisible = window.innerWidth < 768 ? 3 : 7;
    
    if (totalPage <= maxVisible) {
      for (let i = 1; i <= totalPage; i++) {
        pages.push(i);
      }
    } else {
      const sidePages = Math.floor((maxVisible - 3) / 2);
      
      if (currentPage <= sidePages + 2) {
        for (let i = 1; i <= maxVisible - 2; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPage);
      } else if (currentPage >= totalPage - sidePages - 1) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPage - (maxVisible - 3); i <= totalPage; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - sidePages; i <= currentPage + sidePages; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPage);
      }
    }
    
    return pages;
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Page Info */}
      <div className="text-center">
        <div className="text-sm text-purple-200/70 mb-2">
          Halaman <span className="font-bold text-purple-300 text-lg">{currentPage}</span> dari{' '}
          <span className="font-bold text-purple-300 text-lg">{totalPage}</span>
        </div>
        <div className="text-xs text-purple-300/50">
          {currentPage < totalPage 
            ? `${totalPage - currentPage} halaman tersisa`
            : 'Anda telah mencapai halaman terakhir'
          }
        </div>
      </div>

      {/* Main Pagination Controls */}
      <div className="flex items-center gap-2 bg-gradient-to-r from-purple-900/40 to-purple-800/40 backdrop-blur-sm p-3 rounded-2xl border border-purple-500/20 shadow-2xl">
        {/* First Page Button */}
        <button 
          className={`
            flex items-center justify-center w-10 h-10 rounded-xl
            transition-all duration-300 font-medium
            ${currentPage <= 1 
              ? 'bg-purple-800/20 text-purple-400/50 cursor-not-allowed' 
              : 'bg-purple-700/30 text-purple-200 hover:bg-purple-600/40 hover:text-white border border-purple-500/30 hover:border-purple-400/50 transform hover:scale-105'
            }
          `}
          onClick={() => currentPage > 1 && onPageChange(1)}
          disabled={currentPage <= 1}
          title="Halaman pertama"
        >
          <ChevronDoubleLeftIcon className="w-5 h-5" />
        </button>

        {/* Previous Button */}
        <button 
          className={`
            flex items-center justify-center w-10 h-10 rounded-xl
            transition-all duration-300 font-medium
            ${currentPage <= 1 
              ? 'bg-purple-800/20 text-purple-400/50 cursor-not-allowed' 
              : 'bg-purple-700/30 text-purple-200 hover:bg-purple-600/40 hover:text-white border border-purple-500/30 hover:border-purple-400/50 transform hover:scale-105'
            }
          `}
          onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          title="Halaman sebelumnya"
        >
          <ChevronLeftIcon className="w-5 h-5" />
        </button>

        {/* Page Numbers */}
        <div className="flex items-center gap-1 mx-2">
          {visiblePages.map((page, index) => {
            if (page === '...') {
              return (
                <div 
                  key={`ellipsis-${index}`} 
                  className="flex items-center justify-center w-10 h-10 text-purple-400/60"
                >
                  <EllipsisHorizontalIcon className="w-5 h-5" />
                </div>
              );
            }
            
            const isActive = currentPage === page;
            
            return (
              <button
                key={page}
                className={`
                  flex items-center justify-center w-10 h-10 rounded-xl
                  transition-all duration-300 font-bold text-sm
                  ${isActive
                    ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/30 transform scale-110 ring-2 ring-purple-400/50'
                    : 'bg-purple-700/30 text-purple-200 hover:bg-purple-600/40 hover:text-white border border-purple-500/30 hover:border-purple-400/50 transform hover:scale-105'
                  }
                `}
                onClick={() => onPageChange(page)}
              >
                {page}
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        <button 
          className={`
            flex items-center justify-center w-10 h-10 rounded-xl
            transition-all duration-300 font-medium
            ${currentPage >= totalPage 
              ? 'bg-purple-800/20 text-purple-400/50 cursor-not-allowed' 
              : 'bg-purple-700/30 text-purple-200 hover:bg-purple-600/40 hover:text-white border border-purple-500/30 hover:border-purple-400/50 transform hover:scale-105'
            }
          `}
          onClick={() => currentPage < totalPage && onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPage}
          title="Halaman selanjutnya"
        >
          <ChevronRightIcon className="w-5 h-5" />
        </button>

        {/* Last Page Button */}
        <button 
          className={`
            flex items-center justify-center w-10 h-10 rounded-xl
            transition-all duration-300 font-medium
            ${currentPage >= totalPage 
              ? 'bg-purple-800/20 text-purple-400/50 cursor-not-allowed' 
              : 'bg-purple-700/30 text-purple-200 hover:bg-purple-600/40 hover:text-white border border-purple-500/30 hover:border-purple-400/50 transform hover:scale-105'
            }
          `}
          onClick={() => currentPage < totalPage && onPageChange(totalPage)}
          disabled={currentPage >= totalPage}
          title="Halaman terakhir"
        >
          <ChevronDoubleRightIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
