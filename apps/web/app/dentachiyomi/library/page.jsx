'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LoadingState } from '../../components/LoadingState';
import ClientOnly from '../components/ClientOnly';
import DentaShell from '../components/DentaShell';
import MangaGrid from '../components/MangaGrid';
import ServerProblem from '../components/ServerProblem';
import useAction from '../components/useAction';
import usePoll from '../components/usePoll';
import useQuery from '../components/useQuery';
import { SORT_LABELS, viewLibrary } from '../lib/library.mjs';
import { LIBRARY, STOP_UPDATE, UPDATE_LIBRARY, UPDATE_STATUS } from '../lib/operations.mjs';

const FLAGS = [['unread', 'Belum dibaca'], ['downloaded', 'Diunduh'], ['completed', 'Tamat']];
const NEXT_FLAG = new Map([[null, true], [true, false], [false, null]]);
const DEFAULTS = { category: null, q: '', unread: null, downloaded: null, completed: null, sort: 'alphabetical', desc: false };

function loadView() {
  try {
    return { ...DEFAULTS, ...JSON.parse(window.localStorage.getItem('dentachiyomi.library')), q: '' };
  } catch {
    return DEFAULTS;
  }
}

function Updater({ onDone }) {
  const status = useQuery(UPDATE_STATUS);
  const [busy, run] = useAction();
  const info = status.data?.libraryUpdateStatus.jobsInfo;
  const running = Boolean(info?.isRunning);
  usePoll(running, () => { status.reload(); onDone(); }, 3000);

  return (
    <div className="kd-actions">
      {running && <span role="status">Memeriksa {info.finishedJobs}/{info.totalJobs}</span>}
      <button className="kd-button" type="button" disabled={busy}
        onClick={async () => { if (await run([running ? STOP_UPDATE : UPDATE_LIBRARY])) status.reload(); }}>
        {running ? 'Hentikan' : 'Periksa chapter baru'}
      </button>
    </div>
  );
}

function Library() {
  const { data, error, loading, reload } = useQuery(LIBRARY);
  const [view, setView] = useState(loadView);
  const change = patch => {
    const next = { ...view, ...patch };
    window.localStorage.setItem('dentachiyomi.library', JSON.stringify(next));
    setView(next);
  };

  if (loading) return <LoadingState label="Memuat library…" />;
  if (!data) return <ServerProblem error={error} onRetry={reload} />;

  const all = data.mangas.nodes;
  // Id 0 is the server's built-in "Default" category: manga without a category.
  const categories = [...data.categories.nodes].filter(category => category.id !== 0).sort((a, b) => a.order - b.order);
  const category = view.category === null || view.category === 0 || categories.some(item => item.id === view.category) ? view.category : null;
  const shown = viewLibrary(all, { ...view, category });
  const chip = (value, label) => (
    <button key={label} className={`kd-button kd-chip${category === value ? ' kd-primary' : ''}`} type="button" aria-pressed={category === value} onClick={() => change({ category: value })}>{label}</button>
  );

  return (
    <>
      <div className="kd-section-heading"><h1>Library</h1><Updater onDone={reload} /></div>
      {categories.length > 0 && <div className="kd-chips kd-subnav">{chip(null, 'Semua')}{chip(0, 'Tanpa kategori')}{categories.map(item => chip(item.id, item.name))}</div>}
      <div className="kd-toolbar">
        <label className="kd-search"><input type="search" aria-label="Cari di library" placeholder="Cari di library…" value={view.q} onChange={event => change({ q: event.target.value })} /></label>
        <select className="kd-button kd-sort" aria-label="Urutkan" value={view.sort} onChange={event => change({ sort: event.target.value })}>
          {Object.entries(SORT_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <button className="kd-button" type="button" aria-label={view.desc ? 'Urutan menurun' : 'Urutan menaik'} onClick={() => change({ desc: !view.desc })}>{view.desc ? '↓' : '↑'}</button>
      </div>
      <div className="kd-chips kd-filters">
        {FLAGS.map(([key, label]) => (
          <button key={key} className={`kd-button kd-chip${view[key] === null ? '' : ' kd-primary'}`} type="button" onClick={() => change({ [key]: NEXT_FLAG.get(view[key]) })}>
            {view[key] === false ? `Bukan: ${label}` : label}
          </button>
        ))}
      </div>
      <MangaGrid mangas={shown} badge={manga => manga.unreadCount || null} />
      {!all.length && <div className="kd-state"><p>Library masih kosong.</p><Link className="kd-button" href="/dentachiyomi/">Jelajahi sumber</Link></div>}
      {all.length > 0 && !shown.length && <p className="kd-state">Tidak ada judul yang cocok.</p>}
    </>
  );
}

export default function LibraryPage() {
  return <DentaShell active="Library"><ClientOnly><Library /></ClientOnly></DentaShell>;
}
