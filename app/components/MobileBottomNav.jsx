'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';

const MobileBottomNav = ({ onSearchClick }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuth();

  const tabs = [
    {
      id: 'home',
      label: 'HOME',
      href: '/',
      icon: (active) => (
        <svg className="w-6 h-6" fill={active ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="square" strokeLinejoin="miter" d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline strokeLinecap="square" strokeLinejoin="miter" points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
      action: () => router.push('/'),
    },
    {
      id: 'search',
      label: 'CARI',
      href: null,
      icon: (active) => (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={active ? 3 : 2}>
          <circle cx="11" cy="11" r="8" strokeLinecap="square" strokeLinejoin="miter" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" strokeLinecap="square" strokeLinejoin="miter" />
        </svg>
      ),
      action: () => {
        if (onSearchClick) onSearchClick();
      },
    },
    {
      id: 'favorit',
      label: 'KOLEKSI',
      href: '/favorit',
      icon: (active) => (
        <svg className="w-6 h-6" fill={active ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="square" strokeLinejoin="miter" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      ),
      action: () => router.push('/favorit'),
    },
    {
      id: 'downloads',
      label: 'UNDUH',
      href: '/downloads',
      icon: (active) => (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={active ? 3 : 2}>
          <path strokeLinecap="square" strokeLinejoin="miter" d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline strokeLinecap="square" strokeLinejoin="miter" points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" strokeLinecap="square" strokeLinejoin="miter" />
        </svg>
      ),
      action: () => router.push('/downloads'),
    },
    {
      id: 'profile',
      label: 'PROFIL',
      href: user ? '/profile' : '/login',
      icon: (active) => (
        <svg className="w-6 h-6" fill={active ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="square" strokeLinejoin="miter" d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" strokeLinecap="square" strokeLinejoin="miter" />
        </svg>
      ),
      action: () => router.push(user ? '/profile' : '/login'),
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-brutal-bg border-t-4 border-brutal-dark">
      <div className="flex h-16">
        {tabs.map((tab, index) => {
          const isActive =
            tab.id === 'home'
              ? pathname === '/'
              : tab.href
              ? pathname.startsWith(tab.href)
              : false;

          const isLast = index === tabs.length - 1;

          if (tab.id === 'profile' && user) {
            return (
              <div key={tab.id} className={`flex-1 flex flex-col items-center justify-center dropdown dropdown-top dropdown-end relative ${!isLast ? 'border-r-4 border-brutal-dark' : ''} ${isActive ? 'bg-brutal-lime' : 'bg-white'}`}>
                <label
                  tabIndex={0}
                  className="w-full h-full flex flex-col items-center justify-center gap-1 cursor-pointer"
                >
                  <span className={`${isActive ? 'text-brutal-dark' : 'text-brutal-dark opacity-70'}`}>
                    {tab.icon(isActive)}
                  </span>
                  <span className={`text-[10px] font-black font-mono leading-none ${isActive ? 'text-brutal-dark' : 'text-brutal-dark opacity-70'}`}>
                    {tab.label}
                  </span>
                </label>
                <ul tabIndex={0} className="dropdown-content z-50 p-0 mb-2 shadow-brutal bg-white w-52 border-4 border-brutal-dark rounded-none">
                  <li className="px-4 py-3 border-b-4 border-brutal-dark bg-brutal-pink">
                    <span className="text-brutal-dark font-black uppercase flex items-center justify-between">
                      {user.nama}
                      {isAdmin() && <span className="px-2 py-1 bg-brutal-dark text-brutal-lime text-[10px] font-bold">ADMIN</span>}
                    </span>
                  </li>
                  <li>
                    <button onClick={() => { document.activeElement?.blur(); router.push('/profile'); }} className="py-3 px-4 font-bold text-brutal-dark hover:bg-brutal-lime rounded-none border-b-2 border-brutal-dark">
                      PROFIL SAYA
                    </button>
                  </li>
                  <li>
                    <button onClick={() => { document.activeElement?.blur(); router.push('/favorit'); }} className="py-3 px-4 font-bold text-brutal-dark hover:bg-brutal-cyan rounded-none border-b-2 border-brutal-dark">
                      KOLEKSI FAVORIT
                    </button>
                  </li>
                  <li>
                    <button onClick={() => { document.activeElement?.blur(); router.push('/downloads'); }} className="py-3 px-4 font-bold text-brutal-dark hover:bg-brutal-lime rounded-none border-b-2 border-brutal-dark">
                      UNDUHAN SAYA
                    </button>
                  </li>
                  {isAdmin() && (
                    <li>
                      <button onClick={() => { document.activeElement?.blur(); router.push('/admin/users'); }} className="py-3 px-4 font-bold text-white bg-brutal-dark hover:bg-red-600 rounded-none border-b-2 border-brutal-dark">
                        ADMIN DASHBOARD
                      </button>
                    </li>
                  )}
                  <li>
                    <button onClick={() => { document.activeElement?.blur(); logout(); }} className="py-3 px-4 font-bold text-brutal-dark hover:bg-red-500 hover:text-white rounded-none">
                      LOGOUT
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
              className={`flex-1 flex flex-col items-center justify-center gap-1 active:bg-brutal-gray transition-colors ${!isLast ? 'border-r-4 border-brutal-dark' : ''} ${isActive ? 'bg-brutal-lime' : 'bg-white'}`}
            >
              <span className={`${isActive ? 'text-brutal-dark' : 'text-brutal-dark opacity-70'}`}>
                {tab.icon(isActive)}
              </span>
              <span className={`text-[10px] font-black font-mono leading-none ${isActive ? 'text-brutal-dark' : 'text-brutal-dark opacity-70'}`}>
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
