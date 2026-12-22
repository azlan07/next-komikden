'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { ArrowPathIcon, BookmarkIcon, PlayIcon } from '@heroicons/react/24/outline';
import { LoadingState, Spinner } from '../../components/LoadingState';
import { plainText } from '../../utils/comicDisplay';
import DentaShell from '../components/DentaShell';
import ServerImage from '../components/ServerImage';
import ServerProblem from '../components/ServerProblem';
import useAction from '../components/useAction';
import useQuery from '../components/useQuery';
import ChapterList from './ChapterList';
import { gql } from '../lib/client.mjs';
import { FETCH_MANGA, MANGA, SET_CATEGORIES, SET_LIBRARY } from '../lib/operations.mjs';

const STATUS = { ONGOING: 'Ongoing', COMPLETED: 'Tamat', ON_HIATUS: 'Hiatus', CANCELLED: 'Dibatalkan', LICENSED: 'Berlisensi', PUBLISHING_FINISHED: 'Selesai terbit' };

function Manga({ id }) {
  const { data, error, loading, reload } = useQuery(MANGA, { id });
  const [refresh, setRefresh] = useState({ pending: false });
  const [fullText, setFullText] = useState(false);
  const [busy, run] = useAction();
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

  // Resume at the oldest unread chapter.
  const unread = [...chapters].sort((a, b) => a.sourceOrder - b.sourceOrder).find(chapter => !chapter.isRead);
  const first = unread || chapters.at(-1);
  const started = chapters.some(chapter => chapter.isRead || chapter.lastPageRead > 0);
  const inCategories = manga.categories.nodes.map(node => node.id);
  const categories = data.categories.nodes.filter(category => category.id !== 0).sort((a, b) => a.order - b.order);
  const change = async (operation, variables) => { if (await run([operation, variables])) reload(); };
  return (
    <>
      <section className="kd-series">
        <ServerImage className="kd-series-cover" path={manga.thumbnailUrl} alt={`Cover ${manga.title}`} eager />
        <div className="kd-series-copy">
          <p className="kd-kicker">{[manga.source?.displayName, STATUS[manga.status]].filter(Boolean).join(' · ')}</p>
          <h1>{manga.title}</h1>
          <p className="kd-series-credits">{[manga.author && `Penulis · ${manga.author}`, manga.artist && `Artis · ${manga.artist}`].filter(Boolean).join(' / ')}</p>
          <div className="kd-actions">
            {first && <Link href={`/dentachiyomi/read/?chapter=${first.id}`} className="kd-button kd-primary"><PlayIcon aria-hidden="true" />{started ? 'Lanjut baca' : 'Mulai baca'}</Link>}
            <button type="button" className={`kd-button${manga.inLibrary ? ' kd-primary' : ''}`} aria-pressed={manga.inLibrary} disabled={busy}
              onClick={() => change(SET_LIBRARY, { id, inLibrary: !manga.inLibrary })}>
              <BookmarkIcon aria-hidden="true" />{manga.inLibrary ? 'Di library' : 'Tambah ke library'}
            </button>
            {manga.inLibrary && <Link className="kd-button" href={`/dentachiyomi/migrate/?id=${id}`}>Pindah sumber</Link>}
            <button type="button" className="kd-button" disabled={refresh.pending} onClick={fetchFromSource}>
              {refresh.pending ? <Spinner /> : <ArrowPathIcon aria-hidden="true" />}Segarkan
            </button>
          </div>
          {manga.inLibrary && categories.length > 0 && (
            <div className="kd-chips kd-filters" role="group" aria-label="Kategori">
              {categories.map(category => {
                const active = inCategories.includes(category.id);
                return <button key={category.id} type="button" className={`kd-button kd-chip${active ? ' kd-primary' : ''}`} aria-pressed={active} disabled={busy}
                  onClick={() => change(SET_CATEGORIES, { id, categories: active ? inCategories.filter(item => item !== category.id) : [...inCategories, category.id] })}>{category.name}</button>;
              })}
            </div>
          )}
          {manga.description && (
            <div className="kd-synopsis">
              <p className={fullText ? undefined : 'kd-clamp'}>{plainText(manga.description).replace(/\*\*/g, '')}</p>
              <button type="button" className="kd-link-button" onClick={() => setFullText(!fullText)}>{fullText ? 'Ringkas' : 'Selengkapnya'}</button>
            </div>
          )}
          <div className="kd-chips kd-series-tags">{manga.genre.map(genre => <span className="kd-chip" key={genre}>{genre}</span>)}</div>
        </div>
      </section>
      {refresh.error && <ServerProblem error={refresh.error} onRetry={fetchFromSource} />}
      <section className="kd-detail-section" aria-labelledby="chapter-title">
        <h2 id="chapter-title">Chapter <span className="kd-muted">({chapters.length})</span></h2>
        <ChapterList chapters={chapters} onChange={reload} emptyText={refresh.pending ? 'Mengambil chapter dari sumber…' : 'Belum ada chapter.'} />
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
