'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { LoadingState } from '../../components/LoadingState';
import DentaShell from '../components/DentaShell';
import MangaGrid from '../components/MangaGrid';
import ServerProblem from '../components/ServerProblem';
import useQuery from '../components/useQuery';
import Filters from './Filters';
import Preferences from './Preferences';
import { gql } from '../lib/client.mjs';
import { mergePage } from '../lib/lists.mjs';
import { SOURCE_DETAIL, SOURCE_MANGA } from '../lib/operations.mjs';

// The caller keys this component by source, type, and query, so a change drops old results.
function Results({ source, type, query, filters }) {
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ mangas: [], hasNext: false, page: 0 });

  useEffect(() => {
    const controller = new AbortController();
    gql(SOURCE_MANGA, { source, type, page, query: query || null, filters: JSON.parse(filters) }, { signal: controller.signal }).then(
      ({ fetchSourceManga: result }) => {
        if (controller.signal.aborted) return;
        setState(previous => ({ mangas: mergePage(previous.mangas, result.mangas), hasNext: result.hasNextPage, page }));
      },
      error => { if (!controller.signal.aborted) setState(previous => ({ ...previous, error, failedAttempt: attempt })); },
    );
    return () => controller.abort();
  }, [source, type, query, filters, page, attempt]);

  const error = state.failedAttempt === attempt ? state.error : null;
  const loading = !error && state.page < page;
  return (
    <>
      <MangaGrid mangas={state.mangas} />
      {loading && <LoadingState label="Memuat judul…" />}
      {error && <ServerProblem error={error} onRetry={() => setAttempt(attempt + 1)} />}
      {!loading && !error && !state.mangas.length && <p className="kd-state">Tidak ada judul.</p>}
      {!loading && !error && state.hasNext && <div className="kd-more"><button className="kd-button" type="button" onClick={() => setPage(page + 1)}>Muat lagi</button></div>}
    </>
  );
}

function Source() {
  const params = useSearchParams();
  const router = useRouter();
  const id = params.get('id') || '';
  const query = params.get('q') || '';
  const [filters, setFilters] = useState('[]');
  const [panel, setPanel] = useState(null);
  const type = query || filters !== '[]' ? 'SEARCH' : params.get('type') === 'LATEST' ? 'LATEST' : 'POPULAR';
  const [input, setInput] = useState(query);
  const detail = useQuery(/^\d+$/.test(id) ? SOURCE_DETAIL : null, { id });
  const source = detail.data?.source;
  const go = next => router.replace(`/dentachiyomi/source/?${new URLSearchParams({ id, ...next })}`);

  if (!/^\d+$/.test(id)) return <p className="kd-state">Sumber tidak ditemukan.</p>;
  return (
    <>
      <div className="kd-section-heading"><h1>{source?.displayName || 'Sumber'}</h1></div>
      <form className="kd-toolbar kd-search-row" onSubmit={event => { event.preventDefault(); go(input.trim() ? { q: input.trim() } : {}); }}>
        <label className="kd-search"><input type="search" aria-label="Cari judul" placeholder="Cari judul…" value={input} onChange={event => setInput(event.target.value)} /></label>
        <button className="kd-button" type="submit">Cari</button>
      </form>
      <div className="kd-chips kd-subnav">
        <button className={`kd-button kd-chip${type === 'POPULAR' ? ' kd-primary' : ''}`} type="button" aria-pressed={type === 'POPULAR'} onClick={() => { setInput(''); setFilters('[]'); go({}); }}>Populer</button>
        {source?.supportsLatest && <button className={`kd-button kd-chip${type === 'LATEST' ? ' kd-primary' : ''}`} type="button" aria-pressed={type === 'LATEST'} onClick={() => { setInput(''); setFilters('[]'); go({ type: 'LATEST' }); }}>Terbaru</button>}
        {source?.filters.length > 0 && <button className={`kd-button kd-chip${filters !== '[]' ? ' kd-primary' : ''}`} type="button" aria-expanded={panel === 'filters'} onClick={() => setPanel(panel === 'filters' ? null : 'filters')}>Filter</button>}
        {source?.isConfigurable && <button className="kd-button kd-chip" type="button" aria-expanded={panel === 'preferences'} onClick={() => setPanel(panel === 'preferences' ? null : 'preferences')}>Preferensi</button>}
      </div>
      {detail.error && <ServerProblem error={detail.error} onRetry={detail.reload} />}
      {/* Kept mounted while hidden so chosen values survive closing the panel. */}
      {source && <div hidden={panel !== 'filters'}><Filters filters={source.filters} onApply={changes => { setFilters(JSON.stringify(changes)); setPanel(null); }} /></div>}
      {panel === 'preferences' && source && <Preferences source={id} preferences={source.preferences} onChange={detail.reload} />}
      <Results key={`${id}:${type}:${query}:${filters}`} source={id} type={type} query={query} filters={filters} />
    </>
  );
}

export default function SourcePage() {
  return (
    <DentaShell active="Sumber">
      <Suspense fallback={<LoadingState label="Memuat sumber…" />}><Source /></Suspense>
    </DentaShell>
  );
}
