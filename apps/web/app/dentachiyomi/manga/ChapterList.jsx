'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowDownTrayIcon, BookmarkIcon, ChevronLeftIcon, ChevronRightIcon, TrashIcon } from '@heroicons/react/24/outline';
import { chapterWindow } from '../../utils/catalog.mjs';
import useAction from '../components/useAction';
import { DELETE_DOWNLOADS, ENQUEUE, UPDATE_CHAPTERS } from '../lib/operations.mjs';

const date = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const FILTERS = [['isRead', 'Belum dibaca', false], ['isDownloaded', 'Diunduh', true], ['isBookmarked', 'Ditandai', true]];
const SORTS = { sourceOrder: 'Urutan sumber', uploadDate: 'Tanggal unggah', chapterNumber: 'Nomor chapter' };

export default function ChapterList({ chapters, onChange, emptyText }) {
  const [requestedPage, setRequestedPage] = useState(1);
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState('sourceOrder');
  const [ascending, setAscending] = useState(false);
  const [selected, setSelected] = useState(() => new Set());
  const [busy, run] = useAction();

  const shown = chapters
    .filter(chapter => FILTERS.every(([key, , wanted]) => !filters[key] || chapter[key] === wanted))
    .sort((a, b) => (ascending ? 1 : -1) * (Number(a[sort]) - Number(b[sort])));
  const { page, loadedPages, items } = chapterWindow(shown, requestedPage);
  // Actions never touch chapters that a filter has hidden.
  const ids = shown.filter(chapter => selected.has(chapter.id)).map(chapter => chapter.id);

  const toggle = id => setSelected(previous => {
    const next = new Set(previous);
    if (!next.delete(id)) next.add(id);
    return next;
  });

  async function apply(operation, variables) {
    if (await run([operation, variables])) {
      setSelected(new Set());
      onChange();
    }
  }
  // Never send lastPageRead here: the server would stamp the chapters as just read.
  const mark = patch => apply(UPDATE_CHAPTERS, { ids, patch });
  // "Previous" means every chapter older than the oldest selected one.
  const oldest = Math.min(...shown.filter(chapter => selected.has(chapter.id)).map(chapter => chapter.sourceOrder));
  const earlier = chapters.filter(chapter => chapter.sourceOrder < oldest).map(chapter => chapter.id);

  return (
    <>
      <div className="kd-chips kd-filters">
        {FILTERS.map(([key, label]) => (
          <button key={key} type="button" className={`kd-button kd-chip${filters[key] ? ' kd-primary' : ''}`} aria-pressed={Boolean(filters[key])}
            onClick={() => { setFilters({ ...filters, [key]: !filters[key] }); setRequestedPage(1); }}>{label}</button>
        ))}
        <select className="kd-button kd-sort" aria-label="Urutkan chapter" value={sort} onChange={event => setSort(event.target.value)}>
          {Object.entries(SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <button className="kd-button" type="button" aria-label={ascending ? 'Terlama dulu' : 'Terbaru dulu'} onClick={() => setAscending(!ascending)}>{ascending ? '↑' : '↓'}</button>
      </div>
      {ids.length > 0 && (
        <div className="kd-chips kd-selection" role="group" aria-label="Aksi chapter terpilih">
          <span>{ids.length} dipilih</span>
          <button className="kd-button" type="button" disabled={busy} onClick={() => mark({ isRead: true })}>Tandai dibaca</button>
          <button className="kd-button" type="button" disabled={busy} onClick={() => mark({ isRead: false })}>Belum dibaca</button>
          <button className="kd-button" type="button" disabled={busy || !earlier.length} onClick={() => apply(UPDATE_CHAPTERS, { ids: earlier, patch: { isRead: true } })}>Sebelumnya dibaca</button>
          <button className="kd-button" type="button" disabled={busy} onClick={() => mark({ isBookmarked: true })}><BookmarkIcon aria-hidden="true" />Tandai</button>
          <button className="kd-button" type="button" disabled={busy} onClick={() => mark({ isBookmarked: false })}>Lepas tanda</button>
          <button className="kd-button" type="button" disabled={busy} onClick={() => apply(ENQUEUE, { ids })}><ArrowDownTrayIcon aria-hidden="true" />Unduh</button>
          <button className="kd-button" type="button" disabled={busy} onClick={() => { if (window.confirm('Hapus file unduhan chapter terpilih?')) apply(DELETE_DOWNLOADS, { ids }); }}><TrashIcon aria-hidden="true" />Hapus unduhan</button>
          <button className="kd-button" type="button" onClick={() => setSelected(new Set(shown.map(chapter => chapter.id)))}>Pilih semua</button>
          <button className="kd-button" type="button" onClick={() => setSelected(new Set())}>Batal</button>
        </div>
      )}
      {!shown.length && <p className="kd-state">{chapters.length ? 'Tidak ada chapter yang cocok.' : emptyText}</p>}
      <ul className="kd-chapter-list">
        {items.map(chapter => (
          <li className="kd-chapter-card" key={chapter.id}>
            <input type="checkbox" className="kd-check" aria-label={`Pilih ${chapter.name}`} checked={selected.has(chapter.id)} onChange={() => toggle(chapter.id)} />
            <Link className="kd-chapter-card-link" href={`/dentachiyomi/read/?chapter=${chapter.id}`} prefetch={false}>
              <span className="kd-chapter-copy">
                <strong className={chapter.isRead ? 'kd-muted' : undefined}>{chapter.name}</strong>
                <small>{[Number(chapter.uploadDate) > 0 && date.format(Number(chapter.uploadDate)), chapter.scanlator].filter(Boolean).join(' · ')}</small>
                {(chapter.isRead || chapter.isBookmarked || chapter.isDownloaded) && <span className="kd-read-tag">
                  {[chapter.isRead && 'Sudah dibaca', chapter.isBookmarked && 'Ditandai', chapter.isDownloaded && 'Terunduh'].filter(Boolean).join(' · ')}
                </span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {loadedPages > 1 && (
        <nav className="kd-chapter-pagination" aria-label="Paginasi chapter">
          <button className="kd-button kd-icon" type="button" aria-label="Halaman sebelumnya" disabled={page === 1} onClick={() => setRequestedPage(page - 1)}><ChevronLeftIcon aria-hidden="true" /></button>
          <span role="status">Halaman {page} dari {loadedPages}</span>
          <button className="kd-button kd-icon" type="button" aria-label="Halaman berikutnya" disabled={page === loadedPages} onClick={() => setRequestedPage(page + 1)}><ChevronRightIcon aria-hidden="true" /></button>
        </nav>
      )}
    </>
  );
}
