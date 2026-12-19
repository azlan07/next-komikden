'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowDownTrayIcon, TrashIcon } from '@heroicons/react/24/outline';
import localforage from 'localforage';
import SiteHeader from '../components/SiteHeader';
import ComicArtwork from '../components/ComicArtwork';
import { LoadingState } from '../components/LoadingState';
import { useToast } from '../contexts/ToastContext';
import { chapterHref } from '../utils/catalog.mjs';
import { buildPdfBlob, cacheOfflineReader } from '../utils/pdfDownloader.js';

function savePdf(item, blob) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${item.mangaTitle} - ${item.chapterTitle}.pdf`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Retries reader pages that could not be cached while downloading.
async function repairOfflineReaders(ids) {
  if (!navigator.onLine || !('caches' in window)) return;
  const cache = await caches.open('komikden-offline-readers-v1');
  for (const id of ids) {
    if (!(await cache.match(chapterHref(id, true), { ignoreVary: true }))) await cacheOfflineReader(id);
  }
}

export default function Downloads() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const store = useMemo(() => localforage.createInstance({ name: 'komikden', storeName: 'downloads' }), []);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    const entries = [];
    store.iterate((item, key) => {
      if (key.startsWith('chapter_')) entries.push({
        id: item.id, mangaTitle: item.mangaTitle, chapterTitle: item.chapterTitle,
        coverUrl: item.coverUrl, downloadedAt: item.downloadedAt, hasPdf: Boolean(item.blob || item.images?.length),
      });
    }).then(() => {
      if (!active) return;
      setItems(entries.sort((a, b) => Date.parse(b.downloadedAt) - Date.parse(a.downloadedAt)));
      repairOfflineReaders(entries.map(entry => entry.id)).catch(() => {});
    }).catch(() => {
      if (active) { setItems([]); setError(true); }
    });
    return () => { active = false; };
  }, [store]);

  async function exportPdf(id) {
    try {
      const item = await store.getItem(`chapter_${id}`);
      if (!item) throw new Error('Unduhan tidak ditemukan.');
      savePdf(item, await buildPdfBlob(item));
    } catch {
      showToast('PDF gagal disimpan.', 'error');
    }
  }

  async function remove(item) {
    if (!window.confirm(`Hapus unduhan ${item.chapterTitle}?`)) return;
    setDeleting(item.id);
    try {
      await store.removeItem(`chapter_${item.id}`);
      setItems(previous => previous.filter(row => row.id !== item.id));
      if ('caches' in window) {
        const cache = await caches.open('komikden-offline-readers-v1');
        await cache.delete(chapterHref(item.id, true));
      }
    } catch {
      showToast('Unduhan gagal diperbarui.', 'error');
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="kd-app">
      <SiteHeader active="Unduhan" />
      <main id="main" className="kd-wrap kd-main" tabIndex={-1}>
        <div className="kd-section-heading"><h1>Unduhan</h1><span>Disimpan di perangkat</span></div>
        {!items && <LoadingState label="Memuat unduhan…" />}
        {error && <p className="kd-state" role="alert">Penyimpanan unduhan tidak bisa dibuka.</p>}
        {items?.length === 0 && !error && <p className="kd-state">Belum ada chapter unduhan.</p>}
        <ul className="kd-library">
          {items?.map(item => (
            <li key={item.id}>
              <a href={chapterHref(item.id, true)}>
                <ComicArtwork src={item.coverUrl} />
                <span><strong>{item.mangaTitle}</strong><small>{item.chapterTitle}</small></span>
              </a>
              {item.hasPdf && <button className="kd-button kd-icon" type="button" aria-label={`Simpan PDF ${item.chapterTitle}`} onClick={() => exportPdf(item.id)}><ArrowDownTrayIcon aria-hidden="true" /></button>}
              <button className="kd-button kd-icon" type="button" aria-label={`Hapus ${item.chapterTitle}`} disabled={deleting !== null}
                onClick={() => remove(item)}><TrashIcon aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
