'use client';

import { useState } from 'react';
import Navbar from '../Navbar.jsx';
import MangaGridSection from './MangaGridSection.jsx';
import Footer from './Footer.jsx';
import SearchModal from '../SearchModal.jsx';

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
    <div className="min-h-screen bg-gradient-to-br from-dark-purple-950 via-purple-midnight-950 to-dark-purple-900" data-theme="dark-purple">
      <Navbar 
        currentType={props.searchFilter?.currentType}
        onTypeChange={props.searchFilter?.onTypeChange}
        onSearchClick={handleOpenSearchModal}
      />
      
      <div className="container mx-auto px-4 py-12 space-y-16">
        <section className="space-y-8">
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