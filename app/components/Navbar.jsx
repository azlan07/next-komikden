'use client';

import { useState, memo } from 'react';
import {
  Bars3Icon,
  XMarkIcon,
  MagnifyingGlassIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  BookmarkIcon,
  HomeIcon
} from '@heroicons/react/24/outline';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';

/**
 * Clean Navbar Component - Professional Minimal Design
 */
const Navbar = memo(({ currentType, onTypeChange, onSearchClick }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuth();

  const handleTypeFilter = (type) => {
    if (onTypeChange) {
      onTypeChange(type);
    }
    setIsMenuOpen(false);
  };

  const handleLogin = () => {
    router.push('/login');
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
  };

  const handleLogoClick = () => {
    router.push('/');
    setIsMenuOpen(false);
  };

  const handleSearchClick = () => {
    if (onSearchClick) {
      onSearchClick();
      setIsMenuOpen(false);
    }
  };

  return (
    <>
      <nav className="bg-gray-950/95 backdrop-blur-md sticky top-0 z-50 border-b border-gray-800">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          {/* Logo */}
          <button onClick={handleLogoClick} className="flex items-center gap-2">
            <span className="text-xl font-bold text-white">KomikDen</span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            {pathname === '/' && (
              <>
                <button
                  onClick={handleSearchClick}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <MagnifyingGlassIcon className="w-5 h-5" />
                </button>

                {/* Type Toggle */}
                <div className="flex bg-gray-800 rounded-lg p-1">
                  <button
                    onClick={() => handleTypeFilter('project')}
                    className={`px-3 py-1.5 text-sm rounded-md transition-all ${currentType === 'project'
                      ? 'bg-purple-600 text-white'
                      : 'text-gray-400 hover:text-white'
                      }`}
                  >
                    Project
                  </button>
                  <button
                    onClick={() => handleTypeFilter('mirror')}
                    className={`px-3 py-1.5 text-sm rounded-md transition-all ${currentType === 'mirror'
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-400 hover:text-white'
                      }`}
                  >
                    Mirror
                  </button>
                </div>
              </>
            )}

            {/* Auth */}
            {user ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => router.push('/favorit')}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <BookmarkIcon className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-300">{user.nama}</span>
                  {isAdmin() && (
                    <span className="px-1.5 py-0.5 bg-purple-600 text-[10px] rounded">Admin</span>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="text-sm text-gray-400 hover:text-white transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded-lg transition-colors"
              >
                Login
              </button>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-2">
            {pathname === '/' && (
              <button
                onClick={handleSearchClick}
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                <MagnifyingGlassIcon className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              {isMenuOpen ? (
                <XMarkIcon className="w-6 h-6" />
              ) : (
                <Bars3Icon className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 top-14 z-40 bg-gray-950/98 backdrop-blur-md">
          <div className="p-4 space-y-4">
            {/* Type Filter - Mobile */}
            {pathname === '/' && (
              <div className="space-y-2">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Filter</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleTypeFilter('project')}
                    className={`flex-1 py-2.5 text-sm rounded-lg transition-all ${currentType === 'project'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-800 text-gray-400'
                      }`}
                  >
                    Project
                  </button>
                  <button
                    onClick={() => handleTypeFilter('mirror')}
                    className={`flex-1 py-2.5 text-sm rounded-lg transition-all ${currentType === 'mirror'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-400'
                      }`}
                  >
                    Mirror
                  </button>
                </div>
              </div>
            )}

            {/* User Section */}
            <div className="space-y-2 pt-4 border-t border-gray-800">
              {user ? (
                <>
                  <div className="p-3 bg-gray-800/50 rounded-lg">
                    <p className="text-white font-medium">{user.nama}</p>
                    <p className="text-gray-500 text-sm">@{user.username}</p>
                  </div>
                  <button
                    onClick={() => {
                      router.push('/favorit');
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 p-3 text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
                  >
                    <BookmarkIcon className="w-5 h-5" />
                    <span>Favorit</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 p-3 text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
                  >
                    <ArrowRightOnRectangleIcon className="w-5 h-5" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={handleLogin}
                  className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded-lg transition-colors"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
});

Navbar.displayName = 'Navbar';

export default Navbar;