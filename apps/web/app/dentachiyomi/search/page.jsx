'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { LoadingState } from '../../components/LoadingState';
import DentaShell from '../components/DentaShell';
import MangaGrid from '../components/MangaGrid';
import ServerProblem from '../components/ServerProblem';
import useQuery from '../components/useQuery';
import { SOURCES, SOURCE_MANGA } from '../lib/operations.mjs';

const BATCH = 8;

function SourceRow({ source, query }) {
  const { data, error, loading, reload } = useQuery(SOURCE_MANGA, { source: source.id, type: 'SEARCH', page: 1, query });
  const mangas = data?.fetchSourceManga.mangas || [];
  return (
    <section className="kd-detail-section">
      <h2><Link href={`/dentachiyomi/source/?id=${source.id}&q=${encodeURIComponent(query)}`} prefetch={false}>{source.displayName}</Link></h2>
      {loading && <LoadingState label="Mencari…" />}
      {error && <ServerProblem error={error} onRetry={reload} />}
      {data && !mangas.length && <p className="kd-muted">Tidak ada hasil.</p>}
      <MangaGrid mangas={mangas.slice(0, 12)} />
    </section>
  );
}

function Search() {
  const query = useSearchParams().get('q') || '';
  const router = useRouter();
  const [input, setInput] = useState(query);
  const [lang, setLang] = useState('');
  // Sources are searched in batches so one query does not hit every site at once.
  const [limit, setLimit] = useState(BATCH);
  const { data, error, reload } = useQuery(SOURCES);
  const all = data?.sources.nodes || [];
  const sources = all.filter(source => !lang || source.lang === lang);

  return (
    <>
      <form className="kd-toolbar" onSubmit={event => { event.preventDefault(); setLimit(BATCH); router.replace(`/dentachiyomi/search/?q=${encodeURIComponent(input.trim())}`); }}>
        <label className="kd-search"><input type="search" aria-label="Cari di semua sumber" placeholder="Cari di semua sumber…" autoFocus value={input} onChange={event => setInput(event.target.value)} /></label>
        <select className="kd-button kd-sort" aria-label="Bahasa" value={lang} onChange={event => setLang(event.target.value)}>
          <option value="">Semua bahasa</option>
          {[...new Set(all.map(source => source.lang))].sort().map(code => <option key={code} value={code}>{code.toUpperCase()}</option>)}
        </select>
        <button className="kd-button" type="submit">Cari</button>
      </form>
      {error && <ServerProblem error={error} onRetry={reload} />}
      {!query && <p className="kd-state">Ketik judul lalu tekan Cari. Pintasan: Ctrl+K.</p>}
      {query && data && !sources.length && <p className="kd-state">Belum ada sumber.</p>}
      {query && sources.slice(0, limit).map(source => <SourceRow key={`${source.id}:${query}`} source={source} query={query} />)}
      {query && sources.length > limit && <div className="kd-more"><button className="kd-button" type="button" onClick={() => setLimit(limit + BATCH)}>Cari di sumber lain ({sources.length - limit})</button></div>}
    </>
  );
}

export default function SearchPage() {
  return (
    <DentaShell active="Cari">
      <div className="kd-section-heading"><h1>Cari</h1></div>
      <Suspense fallback={<LoadingState label="Memuat…" />}><Search /></Suspense>
    </DentaShell>
  );
}
