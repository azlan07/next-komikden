'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import SiteHeader from '../../components/SiteHeader';

const tabs = [
  { href: '/dentachiyomi/library/', label: 'Library' },
  { href: '/dentachiyomi/updates/', label: 'Update' },
  { href: '/dentachiyomi/history/', label: 'Riwayat' },
  { href: '/dentachiyomi/', label: 'Sumber' },
  { href: '/dentachiyomi/search/', label: 'Cari' },
  { href: '/dentachiyomi/downloads/', label: 'Antrean' },
  { href: '/dentachiyomi/extensions/', label: 'Extension' },
  { href: '/dentachiyomi/settings/', label: 'Pengaturan' },
];

export default function DentaShell({ active, children }) {
  const router = useRouter();

  // Quick search.
  useEffect(() => {
    const open = event => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      router.push('/dentachiyomi/search/');
    };
    window.addEventListener('keydown', open);
    return () => window.removeEventListener('keydown', open);
  }, [router]);

  return (
    <div className="kd-app">
      <SiteHeader active="Dentachiyomi" />
      <main id="main" tabIndex={-1} className="kd-wrap kd-main">
        <nav className="kd-chips kd-subnav" aria-label="Menu Dentachiyomi">
          {tabs.map(({ href, label }) => (
            <Link className={`kd-button kd-chip${active === label ? ' kd-primary' : ''}`} href={href} key={href}
              aria-current={active === label ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        {children}
      </main>
    </div>
  );
}
