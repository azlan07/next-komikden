'use client';

import { useRouter } from 'next/navigation';
import { useMangaData } from './hooks/useMangaData.jsx';
import Navbar from './components/Navbar.jsx';
import MobileBottomNav from './components/MobileBottomNav.jsx';
import HeroSection from './components/home/HeroSection.jsx';
import TripleCarouselSection from './components/home/TripleCarouselSection.jsx';
import MangaGridSection from './components/home/MangaGridSection.jsx';
import Footer from './components/home/Footer.jsx';
import SearchModal from './components/SearchModal.jsx';
import { useState } from 'react';

/**
 * Home Page Component - BRUTALIST EDITION
 */
export default function Home() {
  const router = useRouter();
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  
  const {
    currentPage,
    totalPage,
    allManga,
    searchQuery,
    currentType,
    loading,
    error,
    handleSearch,
    handleTypeChange,
    handlePageChange,
    resetFilters,
    refetch
  } = useMangaData();

  const handleMangaClick = (mangaId) => {
    router.push(`/comics/${mangaId}`);
  };

  return (
    <div className="min-h-screen bg-brutal-bg font-sans selection:bg-brutal-pink selection:text-white">
      <Navbar
        currentType={currentType}
        onTypeChange={handleTypeChange}
        onSearchClick={() => setIsSearchModalOpen(true)}
      />

      <MobileBottomNav onSearchClick={() => setIsSearchModalOpen(true)} />

      {/* TEMPORARILY HIDDEN - Hero Section
      {!searchQuery && (
        <div className="border-b-8 border-brutal-dark">
          <HeroSection />
        </div>
      )}
      */}

      <main className="container mx-auto px-4 py-8 space-y-12 pb-24 md:pb-12">
        {/* TEMPORARILY HIDDEN - Featured Comics Section
        <div className="hidden md:block">
          <div className="bg-brutal-cyan border-4 border-brutal-dark shadow-brutal p-4 mb-8">
             <h2 className="text-2xl font-black uppercase text-brutal-dark tracking-tighter">FEATURED COMICS</h2>
          </div>
          <TripleCarouselSection />
        </div>
        */}

        <div className="bg-brutal-lime border-4 border-brutal-dark shadow-brutal p-4 mb-4">
           <h2 className="text-2xl font-black uppercase text-brutal-dark tracking-tighter">COMIC GRID</h2>
        </div>
        <MangaGridSection 
          allManga={allManga}
          loading={loading}
          error={error}
          searchQuery={searchQuery}
          currentType={currentType}
          onTypeChange={handleTypeChange}
          currentPage={currentPage}
          totalPage={totalPage}
          onMangaClick={handleMangaClick}
          onRetry={refetch}
          onResetFilters={resetFilters}
          onPageChange={handlePageChange}
          onRefresh={refetch}
        />
      </main>

      <div className="border-t-8 border-brutal-dark mt-16 pb-20 md:pb-0">
        <Footer />
      </div>

      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        searchQuery={searchQuery}
        currentType={currentType}
        onSearch={handleSearch}
        onTypeChange={handleTypeChange}
        onResetFilters={resetFilters}
      />
    </div>
  );
}