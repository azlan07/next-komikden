'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowDownTrayIcon, BookOpenIcon, BookmarkIcon } from '@heroicons/react/24/outline';
import PwaInstallButton from './PwaInstallButton';

const links = [
  { href: '/#komik', label: 'Katalog', Icon: BookOpenIcon },
  { href: '/favorit/', label: 'Pustaka', Icon: BookmarkIcon },
  { href: '/downloads/', label: 'Unduhan', Icon: ArrowDownTrayIcon },
];

export default function SiteHeader({ active = 'Katalog' }) {
  return (
    <header className="kd-header">
      <a className="kd-skip" href="#main">Lewati ke konten</a>
      <div className="kd-wrap kd-header-inner">
        <Link href="/" className="kd-brand" aria-label="KomikDen v2 new, beranda">
          <Image className="kd-brand-mark" src="/icons/komikden.svg" alt="" width={37} height={37} />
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
        <div className="kd-header-actions"><PwaInstallButton /></div>
      </div>
    </header>
  );
}
