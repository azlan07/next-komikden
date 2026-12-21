'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { LoadingState } from '../../components/LoadingState';
import DentaShell from '../components/DentaShell';
import ServerImage from '../components/ServerImage';
import ServerProblem from '../components/ServerProblem';
import useAction from '../components/useAction';
import useQuery from '../components/useQuery';
import { matchChapters } from '../lib/migrate.mjs';
import { FETCH_MANGA, MANGA, SET_CATEGORIES, SET_LIBRARY, SOURCES, SOURCE_MANGA, UPDATE_CHAPTERS } from '../lib/operations.mjs';

function Candidates({ source, query, onPick, busy }) {
  const { data, error, loading, reload } = useQuery(SOURCE_MANGA, { source, type: 'SEARCH', page: 1, query });
  if (loading) return <LoadingState label="Mencari di sumber tujuan…" />;
  if (!data) return <ServerProblem error={error} onRetry={reload} />;
  const { mangas } = data.fetchSourceManga;
  if (!mangas.length) return <p className="kd-state">Tidak ada hasil. Coba judul atau sumber lain.</p>;
  return (
    <ul className="kd-library">
      {mangas.map(manga => (
        <li key={manga.id}>
          <ServerImage path={manga.thumbnailUrl} />
          <span className="kd-grow"><strong>{manga.title}</strong></span>
          <button className="kd-button" type="button" disabled={busy} onClick={() => onPick(manga)}>Pindah ke sini</button>
        </li>
      ))}
    </ul>
  );
}

function Migrate({ id }) {
  const router = useRouter();
  const current = useQuery(MANGA, { id });
  const sources = useQuery(SOURCES);
  const [source, setSource] = useState('');
  const [query, setQuery] = useState(null);
  const [keep, setKeep] = useState({ chapters: true, categories: true, remove: true });
  const [busy, run] = useAction();

  if (current.loading || sources.loading) return <LoadingState label="Memuat…" />;
  if (!current.data) return <ServerProblem error={current.error} onRetry={current.reload} />;
  if (!sources.data) return <ServerProblem error={sources.error} onRetry={sources.reload} />;
  const manga = current.data.manga;
  const title = query ?? manga.title;

  async function pick(target) {
    if (target.id === id || !window.confirm(`Pindahkan "${manga.title}" ke "${target.title}"?`)) return;
    const done = await run(async gql => {
      await gql(FETCH_MANGA, { id: target.id }, { timeout: 180000 });
      // Add the new entry and its data first, so a failure leaves the old one intact.
      await gql(SET_LIBRARY, { id: target.id, inLibrary: true });
      if (keep.categories) await gql(SET_CATEGORIES, { id: target.id, categories: manga.categories.nodes.map(node => node.id) });
      if (keep.chapters) {
        const next = await gql(MANGA, { id: target.id });
        const { read, bookmarked } = matchChapters(current.data.chapters.nodes, next.chapters.nodes);
        if (read.length) await gql(UPDATE_CHAPTERS, { ids: read, patch: { isRead: true } });
        if (bookmarked.length) await gql(UPDATE_CHAPTERS, { ids: bookmarked, patch: { isBookmarked: true } });
      }
      if (keep.remove) await gql(SET_LIBRARY, { id, inLibrary: false });
    }, 'Komik dipindahkan.');
    if (done) router.push(`/dentachiyomi/manga/?id=${target.id}`);
  }

  return (
    <>
      <p>Memindahkan <Link className="kd-link" href={`/dentachiyomi/manga/?id=${id}`}>{manga.title}</Link> dari {manga.source?.displayName}.</p>
      <div className="kd-form">
        <label>Sumber tujuan<select className="kd-input" value={source} onChange={event => setSource(event.target.value)}>
          <option value="">Pilih sumber…</option>
          {sources.data.sources.nodes.map(item => <option key={item.id} value={item.id}>{item.displayName}</option>)}
        </select></label>
        <label>Judul yang dicari<input className="kd-input" value={title} onChange={event => setQuery(event.target.value)} /></label>
        {[['chapters', 'Salin status baca dan tanda'], ['categories', 'Salin kategori'], ['remove', 'Keluarkan entri lama dari library']].map(([key, label]) => (
          <label className="kd-inline" key={key}><input type="checkbox" className="kd-check" checked={keep[key]} onChange={event => setKeep({ ...keep, [key]: event.target.checked })} />{label}</label>
        ))}
      </div>
      {busy && <LoadingState label="Memindahkan…" />}
      {source && title.trim() && <Candidates source={source} query={title.trim()} onPick={pick} busy={busy} />}
    </>
  );
}

function MigrateRoute() {
  const id = Number(useSearchParams().get('id'));
  return Number.isSafeInteger(id) && id > 0 ? <Migrate key={id} id={id} /> : <p className="kd-state">Komik tidak ditemukan.</p>;
}

export default function MigratePage() {
  return (
    <DentaShell active="Library">
      <div className="kd-section-heading"><h1>Pindah sumber</h1></div>
      <Suspense fallback={<LoadingState label="Memuat…" />}><MigrateRoute /></Suspense>
    </DentaShell>
  );
}
