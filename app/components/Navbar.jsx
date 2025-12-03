'use client';

import { useState } from 'react';
import { 
  Bars3Icon, 
  XMarkIcon, 
  BookOpenIcon, 
  MagnifyingGlassIcon, 
  RocketLaunchIcon, 
  ArrowsRightLeftIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  ChevronDownIcon,
  BookmarkIcon
} from '@heroicons/react/24/outline';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';

/**
 * Modern Navbar Component with Dark Purple Theme
 */
const Navbar = ({ currentType, onTypeChange, onSearchClick }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuth();

  const handleTypeFilter = (type) => {
    if (onTypeChange) {
      onTypeChange(type);
    }
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  const handleLogin = () => {
    router.push('/login');
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  const handleRegister = () => {
    router.push('/register');
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    setIsMenuOpen(false);
  };

  const handleLogoClick = () => {
    router.push('/');
    setIsMenuOpen(false);
  };

  const handleSearchClick = () => {
    if (onSearchClick) {
      // Use modal for search
      onSearchClick();
      setIsMenuOpen(false);
    } else {
      // Fallback: scroll ke section "Cari Komik Favorit" jika di homepage (legacy behavior)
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
        }, 500); // Small delay to ensure page is loaded
      }
    }
  };

  return (
    <nav className="navbar bg-black/95 backdrop-blur-md shadow-2xl sticky top-0 z-50 border-b border-purple-500/30">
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
            <div className="flex items-center gap-6">
              {/* Search Button */}
              <button
                onClick={handleSearchClick}
                className="flex items-center gap-2 px-4 py-2 text-white hover:text-purple-300 hover:bg-purple-500/20 transition-all duration-300 rounded-lg"
                title="Cari Komik"
              >
                <MagnifyingGlassIcon className="h-5 w-5" />
                Search
              </button>
              
              {/* Project/Mirror Toggle Group */}
              <div className="flex items-center bg-purple-800/50 rounded-xl border border-purple-500/30 overflow-hidden shadow-lg">
                <button
                  onClick={() => handleTypeFilter('project')}
                  className={`flex items-center gap-2 px-4 py-2 transition-all duration-300 ${
                    currentType === 'project'
                      ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-md'
                      : 'text-purple-200 hover:text-white hover:bg-purple-700/50'
                  }`}
                  title="Project Manga"
                >
                  <RocketLaunchIcon className="h-4 w-4" />
                  Project
                </button>
                <div className="w-px h-6 bg-purple-500/30"></div>
                <button
                  onClick={() => handleTypeFilter('mirror')}
                  className={`flex items-center gap-2 px-4 py-2 transition-all duration-300 ${
                    currentType === 'mirror'
                      ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md'
                      : 'text-purple-200 hover:text-white hover:bg-purple-700/50'
                  }`}
                  title="Mirror Manga"
                >
                  <ArrowsRightLeftIcon className="h-4 w-4" />
                  Mirror
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Auth Section - Desktop */}
        <div className="flex-none hidden lg:flex ml-4">
          {user ? (
            <div className="relative">
              <button
                onClick={toggleUserMenu}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600/20 hover:bg-purple-600/40 text-white border border-purple-500/30 rounded-lg transition-all duration-300"
              >
                <UserCircleIcon className="h-5 w-5" />
                <span className="text-sm font-medium">{user.nama}</span>
                {isAdmin() && (
                  <span className="px-2 py-0.5 bg-purple-500 text-xs rounded-full">Admin</span>
                )}
                <ChevronDownIcon className="h-4 w-4" />
              </button>

              {/* User Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-gray-950/98 border border-purple-500/30 rounded-lg shadow-2xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-purple-500/20">
                    <p className="text-sm text-purple-300 font-medium">{user.nama}</p>
                    <p className="text-xs text-purple-400/70">@{user.username}</p>
                  </div>
                  <button
                    onClick={() => {
                      router.push('/favorit');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-purple-300 hover:bg-purple-500/20 transition-colors"
                  >
                    <BookmarkIcon className="h-5 w-5" />
                    Favorit
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-red-300 hover:bg-red-500/20 transition-colors"
                  >
                    <ArrowRightOnRectangleIcon className="h-5 w-5" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={handleLogin}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white transition-all duration-300 rounded-lg shadow-lg"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
                Login
              </button>
            </div>
          )}
        </div>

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
              <div className="space-y-4 mb-4">
                {/* Search Button */}
                <button
                  onClick={handleSearchClick}
                  className="w-full flex items-center gap-3 px-4 py-3 text-white hover:text-purple-300 hover:bg-purple-500/20 transition-all duration-300 rounded-lg"
                >
                  <MagnifyingGlassIcon className="h-5 w-5" />
                  Search
                </button>
                
                {/* Project/Mirror Toggle Group */}
                <div className="bg-purple-800/50 rounded-xl border border-purple-500/30 overflow-hidden">
                  <button
                    onClick={() => handleTypeFilter('project')}
                    className={`w-full flex items-center gap-3 px-4 py-3 transition-all duration-300 border-b border-purple-500/30 ${
                      currentType === 'project'
                        ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white'
                        : 'text-purple-200 hover:text-white hover:bg-purple-700/50'
                    }`}
                  >
                    <RocketLaunchIcon className="h-5 w-5" />
                    Project
                  </button>
                  <button
                    onClick={() => handleTypeFilter('mirror')}
                    className={`w-full flex items-center gap-3 px-4 py-3 transition-all duration-300 ${
                      currentType === 'mirror'
                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white'
                        : 'text-purple-200 hover:text-white hover:bg-purple-700/50'
                    }`}
                  >
                    <ArrowsRightLeftIcon className="h-5 w-5" />
                    Mirror
                  </button>
                </div>
              </div>
            )}

            {/* Mobile Auth Section */}
            <div className="space-y-2 border-t border-purple-500/20 pt-4">
              {user ? (
                <>
                  <div className="px-4 py-3 bg-purple-600/20 rounded-lg border border-purple-500/30">
                    <p className="text-sm text-purple-300 font-medium">{user.nama}</p>
                    <p className="text-xs text-purple-400/70">@{user.username}</p>
                    {isAdmin() && (
                      <span className="inline-block mt-2 px-2 py-0.5 bg-purple-500 text-xs rounded-full">Admin</span>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      router.push('/favorit');
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-purple-300 hover:text-white hover:bg-purple-500/20 transition-all duration-300 rounded-lg"
                  >
                    <BookmarkIcon className="h-5 w-5" />
                    Favorit
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-300 hover:bg-red-500/20 transition-all duration-300 rounded-lg"
                  >
                    <ArrowRightOnRectangleIcon className="h-5 w-5" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleLogin}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white transition-all duration-300 rounded-lg shadow-lg"
                  >
                    <ArrowRightOnRectangleIcon className="h-5 w-5" />
                    Login
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;