'use client';

import { useState } from 'react';
import { Bars3Icon, XMarkIcon, BookOpenIcon, MagnifyingGlassIcon, RocketLaunchIcon, ArrowsRightLeftIcon } from '@heroicons/react/24/outline';
import { useRouter, usePathname } from 'next/navigation';

/**
 * Modern Navbar Component with Dark Purple Theme
 */
const Navbar = ({ currentType, onTypeChange }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const handleTypeFilter = (type) => {
    if (onTypeChange) {
      onTypeChange(type);
    }
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogoClick = () => {
    router.push('/');
    setIsMenuOpen(false);
  };

  const handleSearchClick = () => {
    // Scroll ke section "Cari Komik Favorit" jika di homepage
    if (window.location.pathname === '/') {
      const searchSection = document.querySelector('[data-search-section="true"]');
      if (searchSection) {
        // Hitung offset navbar dan padding untuk positioning yang tepat
        const navbarHeight = document.querySelector('nav')?.offsetHeight || 80;
        const elementPosition = searchSection.offsetTop;
        const offsetPosition = elementPosition - navbarHeight - 50; // 50px extra padding
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    } else {
      // Jika tidak di homepage, redirect ke homepage lalu scroll setelah load
      router.push('/');
      setTimeout(() => {
        const searchSection = document.querySelector('[data-search-section="true"]');
        if (searchSection) {
          const navbarHeight = document.querySelector('nav')?.offsetHeight || 80;
          const elementPosition = searchSection.offsetTop;
          const offsetPosition = elementPosition - navbarHeight - 50;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }, 100); // Small delay to ensure page is loaded
    }
    setIsMenuOpen(false);
  };

  return (
    <nav className="navbar bg-dark-purple-950/95 backdrop-blur-md shadow-2xl sticky top-0 z-50 border-b border-purple-500/20">
      <div className="container mx-auto">
        {/* Logo Section */}
        <div className="flex-1">
          <button
            onClick={handleLogoClick}
            className="btn btn-ghost normal-case text-xl text-white hover:text-purple-300 transition-colors duration-300"
          >
            <BookOpenIcon className="h-8 w-8 text-purple-400 mr-2" />
            <span className="font-bold bg-gradient-to-r from-purple-300 to-purple-500 bg-clip-text text-transparent">
              KomikDen
            </span>
            <span className="ml-2 px-2 py-1 bg-gradient-to-r from-purple-500 to-purple-600 text-white text-xs font-bold rounded-full border border-purple-300/50 shadow-lg">
              v2.0
            </span>
          </button>
        </div>

        {/* Navigation Links - Desktop - Only show on homepage */}
        {pathname === '/' && (
          <div className="flex-none hidden lg:flex">
            <ul className="menu menu-horizontal px-1 text-white">
              <li>
                <button
                  onClick={handleSearchClick}
                  className="hover:text-purple-300 hover:bg-purple-500/20 transition-all duration-300 rounded-lg"
                  title="Cari Komik"
                >
                  <MagnifyingGlassIcon className="h-5 w-5" />
                  Search
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleTypeFilter('project')}
                  className={`hover:text-purple-300 hover:bg-purple-500/20 transition-all duration-300 rounded-lg flex items-center gap-2 ${
                    currentType === 'project'
                      ? 'bg-purple-600 text-white'
                      : ''
                  }`}
                  title="Project Manga"
                >
                  <RocketLaunchIcon className="h-5 w-5" />
                  Project
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleTypeFilter('mirror')}
                  className={`hover:text-purple-300 hover:bg-purple-500/20 transition-all duration-300 rounded-lg flex items-center gap-2 ${
                    currentType === 'mirror'
                      ? 'bg-purple-600 text-white'
                      : ''
                  }`}
                  title="Mirror Manga"
                >
                  <ArrowsRightLeftIcon className="h-5 w-5" />
                  Mirror
                </button>
              </li>
            </ul>
          </div>
        )}

        {/* Mobile Menu Button */}
        <div className="flex-none lg:hidden">
          <button
            onClick={toggleMenu}
            className="btn btn-ghost btn-circle text-white hover:text-purple-300 hover:bg-purple-500/20"
          >
            {isMenuOpen ? (
              <XMarkIcon className="h-6 w-6" />
            ) : (
              <Bars3Icon className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-dark-purple-950/98 backdrop-blur-md border-t border-purple-500/20">
          <div className="container mx-auto px-4 py-4">
            {/* Mobile Navigation - Only show on homepage */}
            {pathname === '/' && (
              <ul className="menu menu-vertical w-full text-white">
                <li>
                  <button
                    onClick={handleSearchClick}
                    className="hover:text-purple-300 hover:bg-purple-500/20 transition-all duration-300 rounded-lg py-3 flex items-center gap-3"
                  >
                    <MagnifyingGlassIcon className="h-5 w-5" />
                    Search
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleTypeFilter('project')}
                    className={`hover:text-purple-300 hover:bg-purple-500/20 transition-all duration-300 rounded-lg py-3 flex items-center gap-3 w-full ${
                      currentType === 'project'
                        ? 'bg-purple-600 text-white'
                        : ''
                    }`}
                  >
                    <RocketLaunchIcon className="h-5 w-5" />
                    Project
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleTypeFilter('mirror')}
                    className={`hover:text-purple-300 hover:bg-purple-500/20 transition-all duration-300 rounded-lg py-3 flex items-center gap-3 w-full ${
                      currentType === 'mirror'
                        ? 'bg-purple-600 text-white'
                        : ''
                    }`}
                  >
                    <ArrowsRightLeftIcon className="h-5 w-5" />
                    Mirror
                  </button>
                </li>
              </ul>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;