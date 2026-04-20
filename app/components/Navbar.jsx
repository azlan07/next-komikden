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
              <div className="dropdown dropdown-end">
                <label tabIndex={0} className="btn btn-ghost btn-circle avatar text-gray-400 hover:text-white transition-colors border border-gray-800">
                  <UserCircleIcon className="w-6 h-6" />
                </label>
                <ul tabIndex={0} className="mt-3 z-[1] p-2 shadow menu menu-sm dropdown-content bg-gray-900 rounded-box w-52 border border-gray-800">
                  <li className="menu-title px-4 py-2 mb-1">
                    <span className="text-white font-semibold flex items-center justify-between">
                      {user.nama}
                      {isAdmin() && <span className="px-1.5 py-0.5 bg-red-600/20 border border-red-600/50 text-red-500 text-[10px] rounded">Admin</span>}
                    </span>
                  </li>
                  <li>
                    <button onClick={() => router.push('/profile')} className="py-2.5 text-gray-300 hover:text-white">
                      Profil Saya
                    </button>
                  </li>
                  <li>
                    <button onClick={() => router.push('/favorit')} className="py-2.5 text-gray-300 hover:text-white">
                      Koleksi Favorit
                    </button>
                  </li>
                  <li>
                    <button onClick={() => router.push('/downloads')} className="py-2.5 text-gray-300 hover:text-white">
                      Unduhan Saya
                    </button>
                  </li>
                  {isAdmin() && (
                    <li>
                      <button onClick={() => router.push('/admin/users')} className="py-2.5 text-red-400 hover:text-red-300">
                        Admin Dashboard
                      </button>
                    </li>
                  )}
                  <div className="divider my-0 opacity-50"></div>
                  <li>
                    <button onClick={handleLogout} className="py-2.5 text-gray-500 hover:text-gray-300">
                      Logout
                    </button>
                  </li>
                </ul>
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
            {isAdmin() && (
              <button
                onClick={() => router.push('/admin/users')}
                className="px-2.5 py-1.5 bg-red-600 hover:bg-red-500 text-white text-[10.5px] font-bold rounded-lg transition-colors cursor-pointer"
              >
                ADMIN
              </button>
            )}
          </div>
        </div>
      </nav>

    </>
  );
});

Navbar.displayName = 'Navbar';

export default Navbar;