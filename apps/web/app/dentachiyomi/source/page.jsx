'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { LoadingState } from '../../components/LoadingState';
import DentaShell from '../components/DentaShell';
import MangaGrid from '../components/MangaGrid';
import ServerProblem from '../components/ServerProblem';
import useQuery from '../components/useQuery';
import { gql } from '../lib/client.mjs';
import { mergePage } from '../lib/lists.mjs';
import { SOURCES, SOURCE_MANGA } from '../lib/operations.mjs';

// The caller keys this component by source, type, and query, so a change drops old results.
function Results({ source, type, query }) {
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ mangas: [], hasNext: false, page: 0 });

  useEffect(() => {
    const controller = new AbortController();
    gql(SOURCE_MANGA, { source, type, page, query: query || null }, { signal: controller.signal }).then(
      ({ fetchSourceManga: result }) => {
        if (controller.signal.aborted) return;
        setState(previous => ({ mangas: mergePage(previous.mangas, result.mangas), hasNext: result.hasNextPage, page }));
      },
      error => { if (!controller.signal.aborted) setState(previous => ({ ...previous, error, failedAttempt: attempt })); },
    );
    return () => controller.abort();
  }, [source, type, query, page, attempt]);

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
  const type = query ? 'SEARCH' : params.get('type') === 'LATEST' ? 'LATEST' : 'POPULAR';
  const [input, setInput] = useState(query);
  const sources = useQuery(SOURCES);
  const source = sources.data?.sources.nodes.find(item => item.id === id);
  const go = next => router.replace(`/dentachiyomi/source/?${new URLSearchParams({ id, ...next })}`);

  if (!/^\d+$/.test(id)) return <p className="kd-state">Sumber tidak ditemukan.</p>;
  return (
    <>
      <div className="kd-section-heading"><h1>{source?.displayName || 'Sumber'}</h1></div>
      <form className="kd-toolbar" onSubmit={event => { event.preventDefault(); go(input.trim() ? { q: input.trim() } : {}); }}>
        <label className="kd-search"><input type="search" aria-label="Cari judul" placeholder="Cari judul…" value={input} onChange={event => setInput(event.target.value)} /></label>
        <button className="kd-button" type="submit">Cari</button>
      </form>
      <div className="kd-chips kd-subnav">
        <button className={`kd-button kd-chip${type === 'POPULAR' ? ' kd-primary' : ''}`} type="button" aria-pressed={type === 'POPULAR'} onClick={() => { setInput(''); go({}); }}>Populer</button>
        {source?.supportsLatest && <button className={`kd-button kd-chip${type === 'LATEST' ? ' kd-primary' : ''}`} type="button" aria-pressed={type === 'LATEST'} onClick={() => { setInput(''); go({ type: 'LATEST' }); }}>Terbaru</button>}
      </div>
      <Results key={`${id}:${type}:${query}`} source={id} type={type} query={query} />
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
