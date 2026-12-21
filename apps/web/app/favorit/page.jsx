'use client';

import Link from 'next/link';
import { TrashIcon } from '@heroicons/react/24/outline';
import SiteHeader from '../components/SiteHeader';
import ComicArtwork from '../components/ComicArtwork';
import { useBookmarks } from '../hooks/useBookmarks';
import { useToast } from '../contexts/ToastContext';
import { seriesHref } from '../utils/catalog.mjs';

export default function Favorites() {
  const { bookmarks, removeBookmark } = useBookmarks();
  const { showToast } = useToast();
  return (
    <div className="kd-app">
      <SiteHeader active="Pustaka" />
      <main id="main" className="kd-wrap kd-main" tabIndex={-1}>
        <div className="kd-section-heading"><h1>Pustaka</h1><span>Disimpan di perangkat</span></div>
        {bookmarks.length === 0 && <p className="kd-state">Belum ada komik tersimpan.</p>}
        <ul className="kd-library">
          {bookmarks.map(comic => (
            <li key={comic.mangaId}>
              <Link href={seriesHref(comic.mangaId)}><ComicArtwork src={comic.cover} /><strong>{comic.title}</strong></Link>
              <button className="kd-button kd-icon" type="button" aria-label={`Hapus ${comic.title}`} onClick={() => {
                if (!removeBookmark(comic.mangaId).success) showToast('Pustaka gagal diperbarui.', 'error');
              }}><TrashIcon aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
