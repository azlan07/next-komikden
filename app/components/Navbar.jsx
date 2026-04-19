'use client';

import { memo } from 'react';
import {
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
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuth();

  const handleTypeFilter = (type) => {
    if (onTypeChange) {
      onTypeChange(type);
    }
  };

  const handleLogin = () => {
    router.push('/login');
  };

  const handleLogout = () => {
    logout();
  };

  const handleLogoClick = () => {
    router.push('/');
  };

  const handleSearchClick = () => {
    if (onSearchClick) {
      onSearchClick();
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


          {/* Mobile Actions - Only search icon, no hamburger */}
          <div className="flex md:hidden items-center gap-1">
            <button
              onClick={handleSearchClick}
              className="p-2 rounded-xl text-gray-400 active:text-white transition-colors"
              aria-label="Cari komik"
            >
              <MagnifyingGlassIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

    </>
  );
});

Navbar.displayName = 'Navbar';

export default Navbar;