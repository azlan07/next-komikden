'use client';

import { useState } from 'react';
import Navbar from '../Navbar.jsx';
import MangaGridSection from './MangaGridSection.jsx';
import Footer from './Footer.jsx';
import SearchModal from '../SearchModal.jsx';
import TripleCarouselSection from './TripleCarouselSection.jsx';

/**
 * Main Home Layout Component with Dark Purple Theme
 * Wrapper utama untuk semua section homepage
 */
const HomeLayout = ({ children, ...props }) => {
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const handleOpenSearchModal = () => {
    setIsSearchModalOpen(true);
  };

  const handleCloseSearchModal = () => {
    setIsSearchModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-purple-950" data-theme="dark-purple">
      <Navbar 
        currentType={props.searchFilter?.currentType}
        onTypeChange={props.searchFilter?.onTypeChange}
        onSearchClick={handleOpenSearchModal}
      />
      
      <div className="container mx-auto px-2 sm:px-3 py-3 sm:py-4 lg:py-6 space-y-4 sm:space-y-6 lg:space-y-8">
        <section className="space-y-3 sm:space-y-4 lg:space-y-6">
          {/* Triple Carousel Section */}
          <TripleCarouselSection />
          
          {/* Manga Grid Section */}
          <MangaGridSection {...props.mangaGrid} />
        </section>
      </div>

      <Footer />
      
      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={handleCloseSearchModal}
        searchQuery={props.searchFilter?.searchQuery}
        currentType={props.searchFilter?.currentType}
        onSearch={props.searchFilter?.onSearch}
        onTypeChange={props.searchFilter?.onTypeChange}
        onResetFilters={props.searchFilter?.onResetFilters}
      />
    </div>
  );
};

export default HomeLayout;