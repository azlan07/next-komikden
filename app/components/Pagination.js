import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

/**
 * Pagination component untuk navigasi halaman
 * Sesuai dengan dokumentasi untuk manga list pagination
 */
const Pagination = ({ currentPage, totalPage, onPageChange }) => {
  // Don't render if no pages
  if (totalPage <= 1) return null;

  const getVisiblePages = () => {
    const pages = [];
    const maxVisible = 5; // Maximum visible page numbers
    
    if (totalPage <= maxVisible) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPage; i++) {
        pages.push(i);
      }
    } else {
      // Show smart pagination
      if (currentPage <= 3) {
        // Show first pages
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPage);
      } else if (currentPage >= totalPage - 2) {
        // Show last pages
        pages.push(1);
        pages.push('...');
        for (let i = totalPage - 3; i <= totalPage; i++) {
          pages.push(i);
        }
      } else {
        // Show middle pages
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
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
    <div className="flex justify-center mt-8">
      <div className="join">
        {/* Previous button */}
        <button 
          className={`join-item btn ${
            currentPage <= 1 ? 'btn-disabled' : ''
          }`}
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </button>

        {/* Page numbers */}
        {visiblePages.map((page, index) => {
          if (page === '...') {
            return (
              <button key={`ellipsis-${index}`} className="join-item btn btn-disabled">
                ...
              </button>
            );
          }
          
          return (
            <button
              key={page}
              className={`join-item btn ${
                currentPage === page ? 'btn-primary' : ''
              }`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          );
        })}

        {/* Next button */}
        <button 
          className={`join-item btn ${
            currentPage >= totalPage ? 'btn-disabled' : ''
          }`}
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPage}
        >
          <ChevronRightIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
