'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';

/**
 * Mobile Bottom Navigation Bar
 * Persistent 5-tab bottom nav - only visible on mobile (md:hidden)
 */
const MobileBottomNav = ({ onSearchClick }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuth();

  const tabs = [
    {
      id: 'home',
      label: 'Home',
      href: '/',
      icon: (active) => (
        <svg className="w-5 h-5" fill={active ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
        </svg>
      ),
      action: () => router.push('/'),
    },
    {
      id: 'search',
      label: 'Cari',
      href: null,
      icon: (active) => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={active ? 2.2 : 1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      ),
      action: () => {
        if (onSearchClick) onSearchClick();
      },
    },
    {
      id: 'favorit',
      label: 'Koleksi',
      href: '/favorit',
      icon: (active) => (
        <svg className="w-5 h-5" fill={active ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
        </svg>
      ),
      action: () => router.push('/favorit'),
    },
    {
      id: 'downloads',
      label: 'Unduh',
      href: '/downloads',
      icon: (active) => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={active ? 2.2 : 1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
      ),
      action: () => router.push('/downloads'),
    },
    {
      id: 'profile',
      label: 'Profil',
      href: user ? '/profile' : '/login',
      icon: (active) => (
        <svg className="w-5 h-5" fill={active ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      action: () => router.push(user ? '/profile' : '/login'),
    },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 safe-area-bottom"
      style={{
        background: 'rgba(26, 26, 40, 0.96)',
        backdropFilter: 'blur(16px)',
        borderTop: '1px solid rgba(127, 119, 221, 0.2)',
        boxShadow: '0 -4px 24px rgba(0,0,0,0.4)',
      }}
    >
      <div className="flex items-stretch h-14">
        {tabs.map((tab) => {
          const isActive =
            tab.id === 'home'
              ? pathname === '/'
              : tab.href
              ? pathname.startsWith(tab.href)
              : false;

          if (tab.id === 'profile' && user) {
            return (
              <div key={tab.id} className="flex-1 flex flex-col items-center justify-center dropdown dropdown-top dropdown-end relative">
                <label
                  tabIndex={0}
                  className="w-full h-full flex flex-col items-center justify-center gap-1 relative transition-all duration-200 active:scale-90 cursor-pointer"
                  style={{ color: isActive ? '#7f77dd' : 'rgba(156, 163, 175, 0.7)' }}
                >
                  {isActive && <span className="absolute top-2 w-1 h-1 rounded-full" style={{ background: '#7f77dd' }} />}
                  <span className="transition-transform duration-200" style={{ transform: isActive ? 'translateY(2px)' : 'none' }}>
                    {tab.icon(isActive)}
                  </span>
                  <span className="text-[9px] font-medium leading-none" style={{ color: isActive ? '#7f77dd' : 'rgba(156, 163, 175, 0.6)', fontWeight: isActive ? 600 : 400 }}>
                    {tab.label}
                  </span>
                </label>
                <ul tabIndex={0} className="dropdown-content z-50 p-2 mb-3 shadow menu bg-gray-900 rounded-box w-52 border border-gray-800">
                  <li className="menu-title px-4 py-2 mb-1">
                    <span className="text-white font-semibold flex items-center justify-between">
                      {user.nama}
                      {isAdmin() && <span className="px-1.5 py-0.5 bg-red-600/20 border border-red-600/50 text-red-500 text-[10px] rounded">Admin</span>}
                    </span>
                  </li>
                  <li>
                    <button onClick={() => { document.activeElement?.blur(); router.push('/profile'); }} className="py-2.5 text-gray-300 hover:text-white">
                      Profil Saya
                    </button>
                  </li>
                  <li>
                    <button onClick={() => { document.activeElement?.blur(); router.push('/favorit'); }} className="py-2.5 text-gray-300 hover:text-white">
                      Koleksi Favorit
                    </button>
                  </li>
                  <li>
                    <button onClick={() => { document.activeElement?.blur(); router.push('/downloads'); }} className="py-2.5 text-gray-300 hover:text-white">
                      Unduhan Saya
                    </button>
                  </li>
                  {isAdmin() && (
                    <li>
                      <button onClick={() => { document.activeElement?.blur(); router.push('/admin/users'); }} className="py-2.5 text-red-400 hover:text-red-300">
                        Admin Dashboard
                      </button>
                    </li>
                  )}
                  <div className="divider my-0 opacity-50"></div>
                  <li>
                    <button onClick={() => { document.activeElement?.blur(); logout(); }} className="py-2.5 text-gray-500 hover:text-gray-300">
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            );
          }

          return (
            <button
              key={tab.id}
              onClick={tab.action}
              className="flex-1 flex flex-col items-center justify-center gap-1 relative transition-all duration-200 active:scale-90"
              style={{
                color: isActive ? '#7f77dd' : 'rgba(156, 163, 175, 0.7)',
              }}
            >
              {/* Active indicator dot */}
              {isActive && (
                <span
                  className="absolute top-2 w-1 h-1 rounded-full"
                  style={{ background: '#7f77dd' }}
                />
              )}

              <span
                className="transition-transform duration-200"
                style={{ transform: isActive ? 'translateY(2px)' : 'none' }}
              >
                {tab.icon(isActive)}
              </span>

              <span
                className="text-[9px] font-medium leading-none"
                style={{
                  color: isActive ? '#7f77dd' : 'rgba(156, 163, 175, 0.6)',
                  fontWeight: isActive ? 600 : 400,
                }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
