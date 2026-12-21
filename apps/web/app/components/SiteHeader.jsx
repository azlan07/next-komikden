'use client';

import Link from 'next/link';
import { ArrowDownTrayIcon, BookOpenIcon, BookmarkIcon, PuzzlePieceIcon } from '@heroicons/react/24/outline';
import PwaInstallButton from './PwaInstallButton';
import RefreshButton from './RefreshButton';
import ThemeToggle from './ThemeToggle';

const links = [
  { href: '/#komik', label: 'Katalog', Icon: BookOpenIcon },
  { href: '/favorit/', label: 'Pustaka', Icon: BookmarkIcon },
  { href: '/downloads/', label: 'Unduhan', Icon: ArrowDownTrayIcon },
  { href: '/dentachiyomi/', label: 'Dentachiyomi', Icon: PuzzlePieceIcon },
];

export default function SiteHeader({ active = 'Katalog' }) {
  return (
    <header className="kd-header">
      <a className="kd-skip" href="#main">Lewati ke konten</a>
      <div className="kd-wrap kd-header-inner">
        <Link href="/" className="kd-brand" aria-label="KomikDen v2 new, beranda">
          <svg className="kd-brand-mark" viewBox="0 0 64 64" aria-hidden="true">
            <use href="/icons/komikden.svg?v=3#kd-mark" />
          </svg>
          <span className="kd-brand-name">Komik<span>Den</span></span>
          <span className="du-badge kd-brand-version">v2 new</span>
        </Link>
        <nav className="kd-nav" aria-label="Navigasi utama">
          {links.map(({ href, label, Icon }) => (
            <Link href={href} key={label} aria-current={active === label ? 'page' : undefined}>
              <Icon aria-hidden="true" />{label}
            </Link>
          ))}
        </nav>
        <div className="kd-header-actions"><PwaInstallButton /><RefreshButton /><ThemeToggle /></div>
      </div>
    </header>
  );
}
