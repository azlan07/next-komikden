'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, BookmarkIcon, MagnifyingGlassIcon, PlayIcon } from '@heroicons/react/24/outline';
import ComicArtwork from '../components/ComicArtwork';
import CommentsPanel, { CommentsButton } from '../components/CommentsPanel';
import DownloadChapterButton from '../components/DownloadChapterButton';
import { LoadingState, Skeleton, Spinner } from '../components/LoadingState';
import SiteHeader from '../components/SiteHeader';
import { useToast } from '../contexts/ToastContext';
import { useBookmarks } from '../hooks/useBookmarks';
import useComicsData from '../hooks/useComicsData';
import useDiscussion from '../hooks/useDiscussion';
import { useDownloads } from '../hooks/useDownloads';
import { useReadChapters } from '../hooks/useReadChapters';
import { getReviews, getSimilarManga } from '../utils/api';
import { chapterHref, chapterIdOf, mangaIdOf, seriesHref } from '../utils/catalog.mjs';
import { coverOf, formatOf, formatStat, formatUpdate, isKomikcast, plainText, statusLabel } from '../utils/comicDisplay';

function SeriesExtras({ mangaId }) {
  const [data, setData] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    const requests = [
      getSimilarManga(mangaId, controller.signal),
      getReviews(mangaId, controller.signal),
    ];
    Promise.allSettled(requests).then(([similar, reviews]) => {
      if (!controller.signal.aborted) setData({
        similar: similar.value?.data?.mangas || [],
        reviews: reviews.value?.data || [],
        reviewError: reviews.status === 'rejected',
      });
    });
    return () => controller.abort();
  }, [mangaId]);

  return (
    <>
      {data.similar?.length > 0 && (
        <section className="kd-detail-section" aria-labelledby="similar-title">
          <h2 id="similar-title">Komik serupa</h2>
          <div className="kd-similar">
            {data.similar.map(comic => (
              <Link href={seriesHref(mangaIdOf(comic))} key={mangaIdOf(comic)}>
                <ComicArtwork src={coverOf(comic)} />
                <strong>{comic.title}</strong>
              </Link>
            ))}
          </div>
        </section>
      )}
      {data.reviews && (
        <section className="kd-detail-section" aria-labelledby="review-title">
          <h2 id="review-title">Ulasan pembaca</h2>
          {data.reviewError ? <p className="kd-muted">Ulasan gagal dimuat.</p> : !data.reviews.length ? <p className="kd-muted">Belum ada ulasan.</p> : (
            <ul className="kd-reviews">
              {data.reviews.map(review => (
                <li key={review.post_id}>
                  <strong>{review.author_name || review.author_username}</strong>
                  {review.review?.score != null && <span> · {review.review.score}</span>}
                  {review.title && <h3>{review.title}</h3>}
                  <p>{review.is_spoiler ? 'Ulasan ini mengandung spoiler.' : plainText(review.content)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}

function Series({ mangaId }) {
  const [sort, setSort] = useState('desc');
  const [query, setQuery] = useState('');
  const [expandSynopsis, setExpandSynopsis] = useState(false);
  const { manga, mangaError, first, chapters, loading, error, hasMore, loadMore, retryList, retryDetails } = useComicsData(mangaId, sort);
  const { isChapterRead } = useReadChapters();
  const downloads = useDownloads();
  const { showToast } = useToast();
  const { addBookmark, removeBookmark, isBookmarked } = useBookmarks();
  const bookmarked = isBookmarked(mangaId);
  const local = isKomikcast(mangaId);
  const discussion = useDiscussion(mangaId);
  const firstId = chapterIdOf(first);
  const authors = manga?.taxonomy?.Author?.map(person => person.name).filter(Boolean).join(', ') || manga?.author;
  const artists = manga?.taxonomy?.Artist?.map(person => person.name).filter(Boolean).join(', ');
  const visibleChapters = chapters.filter(chapter => {
    const title = chapter.chapter_title || chapter.title || '';
    return `chapter ${chapter.chapter_number} ${title}`.toLowerCase().includes(query.trim().toLowerCase());
  });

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
                  <div><dt>Rating</dt><dd>{formatStat(manga.user_rate)}</dd></div>
                  <div><dt>Bookmark</dt><dd>{formatStat(manga.bookmark_count)}</dd></div>
                  <div><dt>Dibaca</dt><dd>{formatStat(manga.view_count ?? manga.views)}</dd></div>
                  <div><dt>Peringkat</dt><dd>{manga.rank ? `#${manga.rank}` : '—'}</dd></div>
                </dl>
                <div className="kd-actions">
                  {firstId && <Link href={chapterHref(firstId)} className="kd-button kd-primary"><PlayIcon aria-hidden="true" />Mulai baca</Link>}
                  <button type="button" className="kd-button" aria-pressed={bookmarked} onClick={toggleBookmark}>
                    <BookmarkIcon aria-hidden="true" />{bookmarked ? 'Tersimpan' : 'Simpan'}
                  </button>
                  {discussion.scope && <CommentsButton onClick={discussion.openComments} sourceHref={discussion.scope.sourceHref} />}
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
            <section className="kd-detail-section" aria-labelledby="chapter-title">
              <div className="kd-section-heading">
                <h2 id="chapter-title">Daftar chapter</h2>
                <span>{chapters.length}{manga.total_chapters != null ? ` / ${manga.total_chapters}` : ''} chapter dimuat</span>
              </div>
              <div className="kd-toolbar">
                <label className="kd-search"><MagnifyingGlassIcon aria-hidden="true" /><input aria-label="Cari chapter yang dimuat" placeholder="Cari chapter yang dimuat" value={query} onChange={event => setQuery(event.target.value)} /></label>
                <select className="kd-button kd-sort" aria-label="Urutkan chapter" value={sort} onChange={event => setSort(event.target.value)}>
                  <option value="desc">Terbaru dahulu</option><option value="asc">Terlama dahulu</option>
                </select>
              </div>
              {loading && !chapters.length && <LoadingState label="Memuat daftar chapter…">
                <div className="kd-chapter-skeletons">
                  {[1, 2, 3].map(row => <Skeleton className="kd-chapter-skeleton" key={row} />)}
                </div>
              </LoadingState>}
              {!loading && !error && !visibleChapters.length && <p className="kd-state">Tidak ada chapter yang cocok.</p>}
              {!!visibleChapters.length && <ul className="kd-chapter-list" aria-busy={loading}>
                {visibleChapters.map(chapter => {
                  const id = chapterIdOf(chapter);
                  const update = formatUpdate(chapter.release_date);
                  const caption = chapter.chapter_title || chapter.title;
                  return (
                    <li key={id}>
                      <Link href={chapterHref(id)}>
                        <span><strong>Chapter {chapter.chapter_number}</strong>{caption && <small>{caption}</small>}</span>
                        {isChapterRead(id) && <span className="kd-read-tag">Sudah dibaca</span>}
                        {update && <small>{update}</small>}
                        <ArrowRightIcon aria-hidden="true" />
                      </Link>
                      <DownloadChapterButton mangaInfo={manga} chapter={chapter} downloads={downloads} />
                    </li>
                  );
                })}
              </ul>}
              {error && <div className="kd-state" role="alert"><p>{error}</p><button className="kd-button" onClick={retryList}>Coba lagi</button></div>}
              {hasMore && !error && <div className="kd-more"><button className="kd-button" disabled={loading} onClick={loadMore}>
                {loading ? <><Spinner />Memuat…</> : <>Muat lebih banyak<ArrowDownIcon aria-hidden="true" /></>}
              </button></div>}
            </section>
            {!local && <SeriesExtras mangaId={mangaId} />}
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
