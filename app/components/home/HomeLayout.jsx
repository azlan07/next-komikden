'use client';

import { useState } from 'react';
import Navbar from '../Navbar.jsx';
import MobileBottomNav from '../MobileBottomNav.jsx';
import MangaGridSection from './MangaGridSection.jsx';
import Footer from './Footer.jsx';
import SearchModal from '../SearchModal.jsx';
import TripleCarouselSection from './TripleCarouselSection.jsx';
import HeroSection from './HeroSection.jsx';

/**
 * Main Home Layout - Clean Professional Design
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
    <div className="min-h-screen bg-gray-950">
      <Navbar
        currentType={props.searchFilter?.currentType}
        onTypeChange={props.searchFilter?.onTypeChange}
        onSearchClick={handleOpenSearchModal}
      />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav onSearchClick={handleOpenSearchModal} />

      {/* TEMPORARILY HIDDEN - Hero Section
      {!props.searchFilter?.searchQuery && (
        <HeroSection />
      )}
      */}

      <main className="container mx-auto px-3 py-4 space-y-4 pb-24 md:pb-4">
        {/* TEMPORARILY HIDDEN - Triple Carousel / Featured Comics Section
        <div className="hidden md:block">
          <TripleCarouselSection />
        </div>
        */}

        {/* Manga Grid */}
        <MangaGridSection {...props.mangaGrid} />
      </main>

      {/* Footer - hidden on mobile */}
      <div className="hidden md:block">
        <Footer />
      </div>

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