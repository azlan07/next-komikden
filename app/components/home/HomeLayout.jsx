'use client';

import Navbar from '../Navbar.jsx';
import SearchFilterSection from './SearchFilterSection.jsx';
import MangaGridSection from './MangaGridSection.jsx';
import Footer from './Footer.jsx';

/**
 * Main Home Layout Component with Dark Purple Theme
 * Wrapper utama untuk semua section homepage
 */
const HomeLayout = ({ children, ...props }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-purple-950 via-purple-midnight-950 to-dark-purple-900" data-theme="dark-purple">
      <Navbar 
        currentType={props.searchFilter?.currentType}
        onTypeChange={props.searchFilter?.onTypeChange}
      />
      
      <div className="container mx-auto px-4 py-12 space-y-16">
        <section className="space-y-8">
          <MangaGridSection {...props.mangaGrid} />
          <SearchFilterSection {...props.searchFilter} />
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default HomeLayout;