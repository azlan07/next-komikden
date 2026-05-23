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
      <nav className="bg-brutal-bg sticky top-0 z-50 border-b-4 border-brutal-dark shadow-brutal">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <button onClick={handleLogoClick} className="flex items-center gap-2 group">
            <span className="text-3xl font-black text-brutal-dark tracking-tighter uppercase group-hover:text-brutal-pink transition-colors">
              KomikDen
            </span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            {pathname === '/' && (
              <>
                <button
                  onClick={handleSearchClick}
                  className="p-2 border-2 border-brutal-dark bg-brutal-lime shadow-brutal-sm hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all"
                >
                  <MagnifyingGlassIcon className="w-6 h-6 text-brutal-dark stroke-2" />
                </button>

                {/* Type Toggle */}
                <div className="flex border-2 border-brutal-dark shadow-brutal-sm">
                  <button
                    onClick={() => handleTypeFilter('project')}
                    className={`px-4 py-2 font-mono font-bold text-sm uppercase transition-all border-r-2 border-brutal-dark ${currentType === 'project'
                      ? 'bg-brutal-pink text-white'
                      : 'bg-white text-brutal-dark hover:bg-brutal-gray'
                      }`}
                  >
                    Project
                  </button>
                  <button
                    onClick={() => handleTypeFilter('mirror')}
                    className={`px-4 py-2 font-mono font-bold text-sm uppercase transition-all border-r-2 border-brutal-dark ${currentType === 'mirror'
                      ? 'bg-brutal-cyan text-brutal-dark'
                      : 'bg-white text-brutal-dark hover:bg-brutal-gray'
                      }`}
                  >
                    Mirror
                  </button>
                  <button
                    onClick={() => handleTypeFilter('komikcast')}
                    className={`px-4 py-2 font-mono font-bold text-sm uppercase transition-all ${
                      isAdmin() ? 'border-r-2 border-brutal-dark' : ''
                    } ${currentType === 'komikcast'
                      ? 'bg-brutal-lime text-brutal-dark'
                      : 'bg-white text-brutal-dark hover:bg-brutal-gray'
                      }`}
                  >
                    KomikCast
                  </button>
                  {isAdmin() && (
                    <button
                      onClick={() => handleTypeFilter('doujindesu')}
                      className={`px-4 py-2 font-mono font-bold text-sm uppercase transition-all ${currentType === 'doujindesu'
                        ? 'bg-brutal-pink text-white'
                        : 'bg-white text-brutal-dark hover:bg-brutal-gray'
                        }`}
                    >
                      Doujindesu
                    </button>
                  )}
                </div>
              </>
            )}

            {/* Auth */}
            {user ? (
              <div className="dropdown dropdown-end">
                <label tabIndex={0} className={`px-3 py-2 border-2 border-brutal-dark shadow-brutal-sm hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all cursor-pointer flex items-center gap-2 ${
                  isAdmin() ? 'bg-brutal-lime' : 'bg-white'
                }`}>
                  <UserCircleIcon className="w-6 h-6 text-brutal-dark stroke-2" />
                  <span className="font-mono font-black text-sm uppercase text-brutal-dark">
                    {user.nama}
                  </span>
                  {isAdmin() && (
                    <span className="px-1.5 py-0.5 bg-brutal-dark text-brutal-lime text-[10px] font-black">
                      ADMIN
                    </span>
                  )}
                </label>
                <ul tabIndex={0} className="mt-3 z-[1] p-0 shadow-brutal dropdown-content bg-white w-52 border-4 border-brutal-dark rounded-none">
                  <li className="px-4 py-3 border-b-4 border-brutal-dark bg-brutal-lime">
                    <span className="text-brutal-dark font-black uppercase flex items-center justify-between">
                      {user.nama}
                      {isAdmin() && <span className="px-2 py-1 bg-brutal-dark text-brutal-lime text-[10px] font-bold">ADMIN</span>}
                    </span>
                  </li>
                  <li>
                    <button onClick={() => router.push('/profile')} className="py-3 px-4 font-bold text-brutal-dark hover:bg-brutal-pink hover:text-white rounded-none border-b-2 border-brutal-dark">
                      PROFIL SAYA
                    </button>
                  </li>
                  <li>
                    <button onClick={() => router.push('/favorit')} className="py-3 px-4 font-bold text-brutal-dark hover:bg-brutal-cyan hover:text-brutal-dark rounded-none border-b-2 border-brutal-dark">
                      KOLEKSI FAVORIT
                    </button>
                  </li>
                  <li>
                    <button onClick={() => router.push('/downloads')} className="py-3 px-4 font-bold text-brutal-dark hover:bg-brutal-lime hover:text-brutal-dark rounded-none border-b-2 border-brutal-dark">
                      UNDUHAN SAYA
                    </button>
                  </li>
                  {isAdmin() && (
                    <li>
                      <button onClick={() => router.push('/admin/users')} className="py-3 px-4 font-bold text-white bg-brutal-dark hover:bg-red-600 rounded-none border-b-2 border-brutal-dark">
                        ADMIN DASHBOARD
                      </button>
                    </li>
                  )}
                  <li>
                    <button onClick={handleLogout} className="py-3 px-4 font-bold text-brutal-dark hover:bg-red-500 hover:text-white rounded-none">
                      LOGOUT
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="px-6 py-2 bg-brutal-cyan border-2 border-brutal-dark shadow-brutal-sm font-black uppercase text-brutal-dark hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all"
              >
                Login
              </button>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-2">
            {user && (
              <div className={`px-2.5 py-1 border-2 border-brutal-dark font-mono font-black text-xs uppercase flex items-center gap-1 shadow-brutal-sm ${
                isAdmin() ? 'bg-brutal-lime text-brutal-dark' : 'bg-white text-brutal-dark'
              }`}>
                <span>{user.nama?.split(' ')[0]}</span>
                {isAdmin() && <span className="bg-brutal-dark text-brutal-lime text-[9px] px-1 font-bold">ADM</span>}
              </div>
            )}
            {isAdmin() && (
              <button
                onClick={() => router.push('/admin/users')}
                className="px-3 py-2 bg-brutal-dark text-white border-2 border-brutal-dark shadow-brutal-sm text-[10px] font-black uppercase hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all"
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