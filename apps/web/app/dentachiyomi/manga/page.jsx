'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { ArrowPathIcon, ChevronLeftIcon, ChevronRightIcon, PlayIcon } from '@heroicons/react/24/outline';
import { LoadingState, Spinner } from '../../components/LoadingState';
import { chapterWindow } from '../../utils/catalog.mjs';
import { plainText } from '../../utils/comicDisplay';
import DentaShell from '../components/DentaShell';
import ServerImage from '../components/ServerImage';
import ServerProblem from '../components/ServerProblem';
import useQuery from '../components/useQuery';
import { gql } from '../lib/client.mjs';
import { FETCH_MANGA, MANGA } from '../lib/operations.mjs';

const STATUS = { ONGOING: 'Ongoing', COMPLETED: 'Tamat', ON_HIATUS: 'Hiatus', CANCELLED: 'Dibatalkan', LICENSED: 'Berlisensi', PUBLISHING_FINISHED: 'Selesai terbit' };
const date = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

function Manga({ id }) {
  const { data, error, loading, reload } = useQuery(MANGA, { id });
  const [refresh, setRefresh] = useState({ pending: false });
  const [requestedPage, setRequestedPage] = useState(1);
  const fetched = useRef(false);
  const manga = data?.manga;
  const chapters = data?.chapters.nodes || [];
  const stale = Boolean(manga) && (!manga.initialized || !chapters.length);

  async function fetchFromSource() {
    setRefresh({ pending: true });
    try {
      await gql(FETCH_MANGA, { id }, { timeout: 180000 });
      setRefresh({ pending: false });
      reload();
    } catch (failure) {
      setRefresh({ pending: false, error: failure });
    }
  }

  useEffect(() => {
    if (!stale || fetched.current) return;
    fetched.current = true;
    gql(FETCH_MANGA, { id }, { timeout: 180000 }).then(reload, failure => setRefresh({ pending: false, error: failure }));
  }, [stale, id, reload]);

  if (loading) return <LoadingState label="Memuat detail komik…" />;
  if (!manga) return <ServerProblem error={error} onRetry={reload} />;

  const { page, loadedPages, items } = chapterWindow(chapters, requestedPage);
  const first = chapters.at(-1);
  return (
    <>
      <section className="kd-series">
        <ServerImage className="kd-series-cover" path={manga.thumbnailUrl} alt={`Cover ${manga.title}`} eager />
        <div className="kd-series-copy">
          <p className="kd-kicker">{[manga.source?.displayName, STATUS[manga.status]].filter(Boolean).join(' · ')}</p>
          <h1>{manga.title}</h1>
          <p className="kd-series-credits">{[manga.author && `Penulis · ${manga.author}`, manga.artist && `Artis · ${manga.artist}`].filter(Boolean).join(' / ')}</p>
          <div className="kd-actions">
            {first && <Link href={`/dentachiyomi/read/?chapter=${first.id}`} className="kd-button kd-primary"><PlayIcon aria-hidden="true" />Mulai baca</Link>}
            <button type="button" className="kd-button" disabled={refresh.pending} onClick={fetchFromSource}>
              {refresh.pending ? <Spinner /> : <ArrowPathIcon aria-hidden="true" />}Segarkan
            </button>
          </div>
          {manga.description && <div className="kd-synopsis"><p>{plainText(manga.description)}</p></div>}
          <div className="kd-chips kd-series-tags">{manga.genre.map(genre => <span className="kd-chip" key={genre}>{genre}</span>)}</div>
        </div>
      </section>
      {refresh.error && <ServerProblem error={refresh.error} onRetry={fetchFromSource} />}
      <section className="kd-detail-section" aria-labelledby="chapter-title">
        <h2 id="chapter-title">Chapter <span className="kd-muted">({chapters.length})</span></h2>
        {!chapters.length && <p className="kd-state">{refresh.pending ? 'Mengambil chapter dari sumber…' : 'Belum ada chapter.'}</p>}
        <ul className="kd-chapter-list">
          {items.map(chapter => (
            <li className="kd-chapter-card" key={chapter.id}>
              <Link className="kd-chapter-card-link" href={`/dentachiyomi/read/?chapter=${chapter.id}`} prefetch={false}>
                <span className="kd-chapter-copy">
                  <strong>{chapter.name}</strong>
                  <small>{[Number(chapter.uploadDate) > 0 && date.format(Number(chapter.uploadDate)), chapter.scanlator].filter(Boolean).join(' · ')}</small>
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
      </section>
    </>
  );
}

function MangaRoute() {
  const id = Number(useSearchParams().get('id'));
  return Number.isSafeInteger(id) && id > 0 ? <Manga key={id} id={id} /> : <p className="kd-state">Komik tidak ditemukan.</p>;
}

export default function MangaPage() {
  return (
    <DentaShell active="Sumber">
      <Suspense fallback={<LoadingState label="Memuat detail komik…" />}><MangaRoute /></Suspense>
    </DentaShell>
  );
}
