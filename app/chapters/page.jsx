'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, ChevronUpDownIcon, PauseIcon, PlayIcon, ShareIcon } from '@heroicons/react/24/outline';
import CommentsPanel, { CommentsButton } from '../components/CommentsPanel';
import DownloadChapterButton from '../components/DownloadChapterButton';
import { LoadingState } from '../components/LoadingState';
import PageReactions from '../components/PageReactions';
import RefreshButton from '../components/RefreshButton';
import ThemeToggle from '../components/ThemeToggle';
import TouchGestures from '../components/TouchGestures';
import { useToast } from '../contexts/ToastContext';
import { useChapterData } from '../hooks/useChapterData';
import { useDownloads } from '../hooks/useDownloads';
import useDiscussion from '../hooks/useDiscussion';
import { useReadChapters } from '../hooks/useReadChapters';
import { addChapterView } from '../utils/api';
import { chapterHref, chapterIdOf, seriesHref } from '../utils/catalog.mjs';

/* eslint-disable @next/next/no-img-element */
function ReaderImage({ url, index }) {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  return failed ? (
    <div className="kd-state">
      <p>Gambar halaman {index + 1} gagal dimuat.</p>
      <button className="kd-button" onClick={() => { setFailed(false); setAttempt(value => value + 1); }}>Muat ulang gambar</button>
    </div>
  ) : <img key={attempt} className="kd-page" src={url} alt={`Halaman ${index + 1}`} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} />;
}

function Reader({ chapterId, offline }) {
  const { manga, chapter, images, list, previous, next, loading, error, listError, retry } = useChapterData(chapterId, offline);
  const { markChapterAsRead } = useReadChapters();
  const downloads = useDownloads();
  const { showToast } = useToast();
  const router = useRouter();
  const [auto, setAuto] = useState(false);
  const reported = useRef(false);
  const endCard = useRef(null);

  const mangaId = chapter?.manga_id;
  const discussion = useDiscussion(offline ? null : mangaId, chapterId);
  const canDiscuss = Boolean(discussion.scope);
  const { available: inlineDiscussion, enableReactions } = discussion;
  const chapterUrl = id => chapterHref(id, offline);
  const ChapterLink = offline ? 'a' : Link;
  const previousId = chapterIdOf(previous);
  const nextId = chapterIdOf(next);
  const title = chapter ? `Chapter ${chapter.chapter_number}` : 'Reader';

  useEffect(() => {
    if (listError) showToast('Daftar chapter gagal dimuat.', 'error');
  }, [listError, showToast]);

  useEffect(() => {
    if (!chapter) return;
    markChapterAsRead(chapterId);
  }, [chapterId, chapter, markChapterAsRead]);

  useEffect(() => {
    if (!canDiscuss || !images.length || reported.current) return;
    reported.current = true;
    addChapterView(mangaId, chapterId).catch(() => {});
  }, [canDiscuss, mangaId, chapterId, images.length]);

  useEffect(() => {
    if (!inlineDiscussion || !canDiscuss || !images.length || !endCard.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      enableReactions(true);
      observer.disconnect();
    }, { rootMargin: '200px' });
    observer.observe(endCard.current);
    return () => observer.disconnect();
  }, [inlineDiscussion, canDiscuss, images.length, enableReactions]);

  useEffect(() => {
    if (!auto) return;
    const interval = setInterval(() => {
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (end) setAuto(false);
      else window.scrollBy(0, 1);
    }, 24);
    return () => clearInterval(interval);
  }, [auto]);

  function navigate(id) {
    if (!id) return;
    if (offline) window.location.assign(chapterUrl(id));
    else router.push(chapterUrl(id));
  }

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: manga?.title ? `${manga.title} · ${title}` : title, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Tautan chapter disalin.', 'success');
      }
    } catch (failure) {
      if (failure.name !== 'AbortError') showToast('Tautan gagal dibagikan.', 'error');
    }
  }

  function openComments(event) {
    setAuto(false);
    discussion.openComments(event);
  }

  return (
    <div className="kd-app kd-reader">
      <a className="kd-skip" href="#main">Lewati ke halaman baca</a>
      <header className="kd-reader-header">
        <ChapterLink className="kd-button kd-icon" aria-label={offline ? 'Kembali ke Unduhan' : 'Kembali ke detail komik'}
          href={offline ? '/downloads/' : (chapter?.manga_id ? seriesHref(chapter.manga_id) : '/')}>
          <ArrowLeftIcon aria-hidden="true" />
        </ChapterLink>
        <div className="kd-reader-title">
          {manga && <p>{manga.title}</p>}
          <h1>{title}{chapter?.chapter_title ? ` · ${chapter.chapter_title}` : ''}</h1>
        </div>
        <RefreshButton />
        <ThemeToggle />
        {!offline && chapter && (
          <>
            <button className="kd-button kd-icon" type="button" aria-label="Bagikan chapter" onClick={share}><ShareIcon aria-hidden="true" /></button>
            {manga && images.length > 0 && <DownloadChapterButton mangaInfo={manga} chapter={chapter} images={images} downloads={downloads} />}
          </>
        )}
      </header>
      <div className="kd-reader-content">
        <main id="main" tabIndex={-1} className="kd-reader-main">
          {loading && <LoadingState label="Memuat chapter…" />}
          {error && <div className="kd-state" role="alert"><p>{error}</p><button className="kd-button" onClick={retry}>Coba lagi</button></div>}
          {chapter && images.length === 0 && <p className="kd-state">Chapter ini belum memiliki gambar.</p>}
          <TouchGestures onPrevChapter={() => navigate(previousId)} onNextChapter={() => navigate(nextId)}>
            {images.map(({ url, index }) => <ReaderImage key={index} url={url} index={index} />)}
          </TouchGestures>
          {chapter && images.length > 0 && (
            <section className="kd-reader-end" ref={endCard}>
              <h2>Selesai baca {title}</h2>
              {canDiscuss && <PageReactions reactions={discussion.reactions} sourceHref={discussion.scope.sourceHref} />}
              <div className="kd-actions">
                {nextId && <ChapterLink className="kd-button kd-primary" href={chapterUrl(nextId)}>Chapter {next.chapter_number}<ArrowRightIcon aria-hidden="true" /></ChapterLink>}
                {canDiscuss && <CommentsButton onClick={openComments} sourceHref={discussion.scope.sourceHref} />}
              </div>
            </section>
          )}
        </main>
        {chapter && (
          <nav className="kd-reader-nav" aria-label="Navigasi chapter">
            {previousId
              ? <ChapterLink className="kd-button kd-icon" href={chapterUrl(previousId)} aria-label="Chapter sebelumnya"><ArrowLeftIcon aria-hidden="true" /></ChapterLink>
              : <button className="kd-button kd-icon" type="button" disabled aria-label="Chapter sebelumnya"><ArrowLeftIcon aria-hidden="true" /></button>}
            <div className="kd-reader-select">
              <ChevronUpDownIcon aria-hidden="true" />
              <select aria-label="Pilih chapter" value={chapterId} onChange={event => navigate(event.target.value)}>
                {!list.some(item => chapterIdOf(item) === chapterId) && <option value={chapterId}>{title}</option>}
                {list.map(item => <option key={chapterIdOf(item)} value={chapterIdOf(item)}>Chapter {item.chapter_number}</option>)}
              </select>
            </div>
            {images.length > 0 && <button className="kd-button kd-icon" type="button" aria-label="Gulir otomatis" aria-pressed={auto} onClick={() => setAuto(!auto)}>
              {auto ? <PauseIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
            </button>}
            {canDiscuss && <CommentsButton onClick={openComments} sourceHref={discussion.scope.sourceHref} iconOnly />}
            {nextId
              ? <ChapterLink className="kd-button kd-icon" href={chapterUrl(nextId)} aria-label="Chapter selanjutnya"><ArrowRightIcon aria-hidden="true" /></ChapterLink>
              : <button className="kd-button kd-icon" type="button" disabled aria-label="Chapter selanjutnya"><ArrowRightIcon aria-hidden="true" /></button>}
          </nav>
        )}
      </div>
      <CommentsPanel discussion={discussion} />
    </div>
  );
}

function ReaderRoute() {
  const pathname = usePathname();
  const search = useSearchParams();
  const chapterId = search.get('id') || pathname.split('/')[2];
  const offline = search.get('offline') === 'true';
  return chapterId ? <Reader key={`${chapterId}:${offline}`} chapterId={chapterId} offline={offline} /> : (
    <main className="kd-app kd-state"><p>ID chapter tidak ditemukan.</p><Link href="/" className="kd-link">Buka katalog</Link></main>
  );
}

export default function Chapters() {
  return (
    <Suspense fallback={<main className="kd-app"><LoadingState label="Memuat reader…" /></main>}>
      <ReaderRoute />
    </Suspense>
  );
}
