'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { BookOpenIcon, ChevronLeftIcon, ChevronRightIcon, MagnifyingGlassIcon, PencilSquareIcon } from '@heroicons/react/24/outline';
import ComicArtwork from '../components/ComicArtwork';
import { CommentsButton } from '../components/CommentsPanel';
import DownloadChapterButton from '../components/DownloadChapterButton';
import { LoadingState, Skeleton, Spinner } from '../components/LoadingState';
import { useDownloads } from '../hooks/useDownloads';
import { useReadChapters } from '../hooks/useReadChapters';
import { getReviews } from '../utils/api';
import { CHAPTERS_PER_PAGE, chapterHref, chapterIdOf, chapterWindow } from '../utils/catalog.mjs';
import { coverOf, formatUpdate, plainText } from '../utils/comicDisplay';

function SeriesReviews({ mangaId }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const current = result?.attempt === attempt ? result : null;

  useEffect(() => {
    const controller = new AbortController();
    getReviews(mangaId, controller.signal).then(({ data }) => {
      if (!controller.signal.aborted) setResult({ attempt, reviews: Array.isArray(data) ? data : [] });
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ attempt, error: true });
    });
    return () => controller.abort();
  }, [attempt, mangaId]);

  return (
    <section aria-labelledby="review-title">
      <h2 id="review-title" className="sr-only">Review</h2>
      {!current && <LoadingState label="Memuat review…" />}
      {current?.error && <div className="kd-state" role="alert">
        <p>Review gagal dimuat.</p>
        <button className="kd-button" type="button" onClick={() => setAttempt(value => value + 1)}>Coba lagi</button>
      </div>}
      {current?.reviews && (current.reviews.length ? (
        <ul className="kd-reviews">
          {current.reviews.map(review => (
            <li key={review.post_id}>
              <strong>{review.author_name || review.author_username}</strong>
              {review.review?.score != null && <span> · {review.review.score}</span>}
              {review.title && <h3>{review.title}</h3>}
              {review.is_spoiler ? (
                  <details className="kd-comment-spoiler">
                    <summary className="kd-link">Tampilkan spoiler</summary>
                    <p>{plainText(review.content)}</p>
                  </details>
                ) : <p>{plainText(review.content)}</p>}
            </li>
          ))}
        </ul>
      ) : <p className="kd-state">Belum ada review.</p>)}
    </section>
  );
}

function ChapterCard({ chapter, manga, read, downloads }) {
  const update = formatUpdate(chapter.release_date);
  const title = chapter.chapter_title || chapter.title;
  return (
    <li className="kd-chapter-card">
      <Link className="kd-chapter-card-link" href={chapterHref(chapterIdOf(chapter))} prefetch={false}>
        <ComicArtwork className="kd-chapter-thumb" src={chapter.thumbnail_image_url || coverOf(manga)} />
        <span className="kd-chapter-copy">
          <strong>Chapter {chapter.chapter_number}</strong>
          {title && <small>{title}</small>}
          {update && <small>Rilis {update}</small>}
          {read && <span className="kd-read-tag">Sudah dibaca</span>}
        </span>
      </Link>
      <DownloadChapterButton mangaInfo={manga} chapter={chapter} downloads={downloads} />
    </li>
  );
}

export default function SeriesSections({ manga, mangaId, sort, setSort, chapterData, discussion, showReviews }) {
  const [section, setSection] = useState('chapters');
  const [search, setSearch] = useState('');
  const [requestedPage, setRequestedPage] = useState(1);
  const chapterList = useRef(null);
  const pendingScroll = useRef(false);
  const { isChapterRead } = useReadChapters();
  const downloads = useDownloads();
  const { chapters, loading, error, hasMore, loadMore, retryList } = chapterData;
  const isChapters = section === 'chapters';
  const query = search.trim().toLowerCase();
  const filtered = query ? chapters.filter(chapter => {
    const title = chapter.chapter_title || chapter.title || '';
    return `chapter ${chapter.chapter_number} ${title}`.toLowerCase().includes(query);
  }) : chapters;
  const { page, loadedPages, items } = chapterWindow(filtered, requestedPage);
  const canNext = page < loadedPages || (!query && hasMore);
  const pageTotal = !query && hasMore && Number(manga.total_chapters) > chapters.length
    ? Math.ceil(manga.total_chapters / CHAPTERS_PER_PAGE)
    : !hasMore ? loadedPages : null;

  useEffect(() => {
    if (!isChapters || !pendingScroll.current || page !== requestedPage) return;
    pendingScroll.current = false;
    chapterList.current?.scrollIntoView({ block: 'start' });
    chapterList.current?.querySelector('a')?.focus({ preventScroll: true });
  }, [isChapters, page, requestedPage]);

  function navigate(next) {
    pendingScroll.current = true;
    setRequestedPage(next);
    if (next > loadedPages) loadMore();
  }

  function resetPage() {
    pendingScroll.current = false;
    setRequestedPage(1);
  }

  return (
    <div className="kd-series-sections">
      <div className="kd-series-toolbar">
        <div className="kd-series-controls" role="group" aria-label="Konten komik">
          <button className={`kd-button${isChapters ? ' kd-primary' : ''}`} type="button"
            aria-pressed={isChapters} onClick={() => setSection('chapters')}>
            <BookOpenIcon aria-hidden="true" />Chapter
            {Number(manga.total_chapters) > 0 && <span className="kd-section-count">{manga.total_chapters}</span>}
          </button>
          {showReviews && <button className={`kd-button${!isChapters ? ' kd-primary' : ''}`} type="button"
            aria-pressed={!isChapters} onClick={() => setSection('reviews')}>
            <PencilSquareIcon aria-hidden="true" />Review
          </button>}
          {discussion.scope && <CommentsButton onClick={discussion.openComments} sourceHref={discussion.scope.sourceHref} compact />}
        </div>
        {isChapters && <div className="kd-series-filters">
          <label className="kd-search">
            <MagnifyingGlassIcon aria-hidden="true" />
            <input type="search" aria-label="Cari chapter yang dimuat" placeholder="Cari chapter…"
              value={search} onChange={event => { setSearch(event.target.value); resetPage(); }} />
          </label>
          <select className="kd-button kd-sort" aria-label="Urutkan chapter"
            value={sort} onChange={event => { setSort(event.target.value); resetPage(); }}>
            <option value="desc">Terbaru</option><option value="asc">Terlama</option>
          </select>
        </div>}
      </div>
      {isChapters ? (
        <section aria-labelledby="chapter-title">
          <h2 id="chapter-title" className="sr-only">Daftar chapter</h2>
          {loading && !chapters.length && <LoadingState label="Memuat daftar chapter…">
            <div className="kd-chapter-list">
              {[1, 2, 3, 4].map(row => <Skeleton className="kd-chapter-skeleton" key={row} />)}
            </div>
          </LoadingState>}
          {error && <div className="kd-state" role="alert">
            <p>{error}</p><button className="kd-button" type="button" onClick={retryList}>Coba lagi</button>
          </div>}
          {!loading && !error && !items.length && <p className="kd-state">
            {!query ? 'Belum ada chapter.' : hasMore ? 'Belum ada kecocokan di chapter yang dimuat.' : 'Tidak ada chapter yang cocok.'}
          </p>}
          {!!items.length && <ul className="kd-chapter-list" aria-busy={loading} ref={chapterList}>
            {items.map(chapter => <ChapterCard key={chapterIdOf(chapter)} chapter={chapter}
              manga={manga} read={isChapterRead(chapterIdOf(chapter))} downloads={downloads} />)}
          </ul>}
          {(page > 1 || canNext) && (
            <nav className="kd-chapter-pagination" aria-label="Paginasi chapter">
              <button className="kd-button kd-icon" type="button" aria-label="Halaman sebelumnya"
                disabled={page === 1 || loading} onClick={() => navigate(page - 1)}><ChevronLeftIcon aria-hidden="true" /></button>
              <span role="status">{loading ? <><Spinner />Memuat…</> : `Halaman ${page}${pageTotal ? ` dari ${pageTotal}` : ''}`}</span>
              <button className="kd-button kd-icon" type="button" aria-label="Halaman berikutnya"
                disabled={!canNext || loading || Boolean(error && page === loadedPages)} onClick={() => navigate(page + 1)}><ChevronRightIcon aria-hidden="true" /></button>
            </nav>
          )}
          {query && hasMore && !error && <div className="kd-more">
            <button className="kd-button" type="button" disabled={loading} onClick={loadMore}>
              {loading ? <><Spinner />Memuat…</> : 'Cari di chapter lainnya'}
            </button>
          </div>}
        </section>
      ) : <SeriesReviews mangaId={mangaId} />}
    </div>
  );
}
