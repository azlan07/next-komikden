'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { ArrowLeftIcon, BookmarkIcon, PlayIcon } from '@heroicons/react/24/outline';
import ComicArtwork from '../components/ComicArtwork';
import CommentsPanel from '../components/CommentsPanel';
import { LoadingState, Skeleton } from '../components/LoadingState';
import SiteHeader from '../components/SiteHeader';
import { useToast } from '../contexts/ToastContext';
import { useBookmarks } from '../hooks/useBookmarks';
import useComicsData from '../hooks/useComicsData';
import useDiscussion from '../hooks/useDiscussion';
import { getSimilarManga } from '../utils/api';
import { chapterHref, chapterIdOf, mangaIdOf, seriesHref } from '../utils/catalog.mjs';
import { coverOf, formatOf, formatStat, isKomikcast, plainText, statusLabel } from '../utils/comicDisplay';
import SeriesSections from './SeriesSections';

function SimilarSeries({ mangaId }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    getSimilarManga(mangaId, controller.signal).then(({ data }) => {
      if (!controller.signal.aborted && Array.isArray(data?.mangas)) setItems(data.mangas);
    }).catch(() => {});
    return () => controller.abort();
  }, [mangaId]);

  if (!items.length) return null;
  return (
    <section className="kd-detail-section" aria-labelledby="similar-title">
      <h2 id="similar-title">Komik Serupa</h2>
      <div className="kd-similar">
        {items.map(comic => (
          <Link href={seriesHref(mangaIdOf(comic))} key={mangaIdOf(comic)}>
            <ComicArtwork src={coverOf(comic)} />
            <strong>{comic.title}</strong>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Series({ mangaId }) {
  const [sort, setSort] = useState('desc');
  const [expandSynopsis, setExpandSynopsis] = useState(false);
  const chapterData = useComicsData(mangaId, sort);
  const { manga, mangaError, first, retryDetails } = chapterData;
  const { showToast } = useToast();
  const { addBookmark, removeBookmark, isBookmarked } = useBookmarks();
  const bookmarked = isBookmarked(mangaId);
  const local = isKomikcast(mangaId);
  const discussion = useDiscussion(mangaId);
  const firstId = chapterIdOf(first);
  const authors = manga?.taxonomy?.Author?.map(person => person.name).filter(Boolean).join(', ') || manga?.author;
  const artists = manga?.taxonomy?.Artist?.map(person => person.name).filter(Boolean).join(', ');

  function toggleBookmark() {
    const result = bookmarked ? removeBookmark(mangaId) : addBookmark({
      manga_id: mangaId,
      title: manga.title,
      cover_image_url: coverOf(manga),
    });
    showToast(result.success ? (bookmarked ? 'Dihapus dari pustaka.' : 'Tersimpan di perangkat.') : 'Pustaka gagal diperbarui.', result.success ? 'success' : 'error');
  }

  return (
    <div className="kd-app">
      <SiteHeader />
      <main id="main" tabIndex={-1} className="kd-wrap kd-detail">
        <Link href="/" className="kd-link kd-return"><ArrowLeftIcon aria-hidden="true" />Kembali ke katalog</Link>
        {mangaError && !manga && <div className="kd-state" role="alert"><p>{mangaError}</p><button className="kd-button" onClick={retryDetails}>Coba lagi</button></div>}
        {!manga && !mangaError && <LoadingState label="Memuat detail komik…">
          <div className="kd-series kd-series-skeleton">
            <Skeleton className="kd-series-cover" />
            <div className="kd-series-copy">
              <Skeleton className="kd-skeleton-line kd-skeleton-mid" />
              <Skeleton className="kd-skeleton-line kd-skeleton-short" />
              <Skeleton className="kd-skeleton-line" />
            </div>
          </div>
        </LoadingState>}
        {manga && (
          <>
            <section className="kd-series">
              <ComicArtwork className="kd-series-cover" src={coverOf(manga)} alt={`Cover ${manga.title}`} priority />
              <div className="kd-series-copy">
                <p className="kd-kicker">{[formatOf(manga), manga.taxonomy?.Type?.[0]?.name, statusLabel(manga.status)].filter(Boolean).join(' · ')}</p>
                <h1>{manga.title}</h1>
                {manga.alternative_title && <p className="kd-series-alt line-clamp-2">{manga.alternative_title}</p>}
                {(authors || artists) && <p className="kd-series-credits">{[authors && `Penulis · ${authors}`, artists && `Artis · ${artists}`].filter(Boolean).join(' / ')}</p>}
                <dl className="kd-stats">
                  <div><dt>Rating</dt><dd>{manga.user_rate > 0 ? formatStat(manga.user_rate) : '—'}</dd></div>
                  <div><dt>Bookmark</dt><dd>{formatStat(manga.bookmark_count)}</dd></div>
                  <div><dt>Dibaca</dt><dd>{formatStat(manga.view_count ?? manga.views)}</dd></div>
                  <div><dt>Peringkat</dt><dd>{manga.rank ? `#${manga.rank}` : '—'}</dd></div>
                </dl>
                <div className="kd-actions">
                  {firstId && <Link href={chapterHref(firstId)} className="kd-button kd-primary"><PlayIcon aria-hidden="true" />Mulai baca</Link>}
                  <button type="button" className="kd-button" aria-pressed={bookmarked} onClick={toggleBookmark}>
                    <BookmarkIcon aria-hidden="true" />{bookmarked ? 'Tersimpan' : 'Simpan'}
                  </button>
                </div>
                {manga.description && (
                  <div className="kd-synopsis">
                    <p className={expandSynopsis ? undefined : 'line-clamp-3'}>{plainText(manga.description)}</p>
                    {plainText(manga.description).length > 220 && (
                      <button type="button" className="kd-link" aria-expanded={expandSynopsis} onClick={() => setExpandSynopsis(!expandSynopsis)}>
                        {expandSynopsis ? 'Ringkas sinopsis' : 'Baca sinopsis lengkap'}
                      </button>
                    )}
                  </div>
                )}
                <div className="kd-chips kd-series-tags">
                  {['Genre', 'Theme', 'Subformat'].flatMap(group => (manga.taxonomy?.[group] || []).map(tag =>
                    tag.slug && !local ? <Link className="kd-chip" key={`${group}-${tag.slug}`} href={`/?${group.toLowerCase()}=${encodeURIComponent(tag.slug)}#komik`}>{tag.name}</Link>
                      : <span className="kd-chip" key={`${group}-${tag.name}`}>{tag.name}</span>,
                  ))}
                </div>
              </div>
            </section>
            <SeriesSections manga={manga} mangaId={mangaId} sort={sort} setSort={setSort}
              chapterData={chapterData} discussion={discussion} showReviews={!local} />
            {!local && <SimilarSeries mangaId={mangaId} />}
          </>
        )}
      </main>
      <CommentsPanel discussion={discussion} />
    </div>
  );
}

function SeriesRoute() {
  const pathname = usePathname();
  const mangaId = useSearchParams().get('id') || pathname.split('/')[2];
  return mangaId ? <Series key={mangaId} mangaId={mangaId} /> : (
    <div className="kd-app"><SiteHeader /><main id="main" className="kd-wrap kd-state">
      <p>ID komik tidak ditemukan.</p><Link href="/" className="kd-link">Buka katalog</Link>
    </main></div>
  );
}

export default function Comics() {
  return <Suspense fallback={<main className="kd-app"><LoadingState label="Memuat detail komik…" /></main>}><SeriesRoute /></Suspense>;
}
