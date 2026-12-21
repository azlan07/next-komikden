'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, BookmarkIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';
import { BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid';
import { LoadingState } from '../../components/LoadingState';
import ThemeToggle from '../../components/ThemeToggle';
import { useToast } from '../../contexts/ToastContext';
import ClientOnly from '../components/ClientOnly';
import ServerImage from '../components/ServerImage';
import ServerProblem from '../components/ServerProblem';
import useQuery from '../components/useQuery';
import { gql } from '../lib/client.mjs';
import { neighbors } from '../lib/lists.mjs';
import { CHAPTER_PAGES, MANGA, UPDATE_CHAPTERS } from '../lib/operations.mjs';
import { stepPage, tapAction } from '../lib/reader.mjs';
import { loadPrefs, savePrefs } from './prefs';
import ReaderSettings from './ReaderSettings';

const chapterHref = id => `/dentachiyomi/read/?chapter=${id}`;

function Page({ path, index, eager }) {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const fail = useCallback(() => setFailed(true), []);
  return (
    <div className="kd-reader-page" data-page={index}>
      {failed ? (
        <div className="kd-state">
          <p>Gambar halaman {index + 1} gagal dimuat.</p>
          <button className="kd-button" type="button" onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Muat ulang gambar</button>
        </div>
      ) : <ServerImage key={attempt} className="kd-page" path={path} alt={`Halaman ${index + 1}`} eager={eager} onFail={fail} />}
    </div>
  );
}

function NavButton({ chapter, label, children }) {
  return chapter
    ? <Link className="kd-button kd-icon" href={chapterHref(chapter.id)} aria-label={label}>{children}</Link>
    : <button className="kd-button kd-icon" type="button" disabled aria-label={label}>{children}</button>;
}

function Content({ chapter, images, mangaTitle, chapters }) {
  const router = useRouter();
  const id = chapter.id;
  const { prev, next } = neighbors(chapters, id);
  const [prefs, setPrefs] = useState(loadPrefs);
  const [bookmarked, setBookmarked] = useState(chapter.isBookmarked);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Resume where the chapter was left, unless it was finished.
  const [index, setIndex] = useState(() => (chapter.isRead ? 0 : Math.min(chapter.lastPageRead, Math.max(images.length - 1, 0))));
  const scroller = useRef(null);
  const resume = useRef(index);

  const mode = prefs.manga[chapter.mangaId] || prefs.mode;
  const paged = mode.startsWith('single');
  const horizontal = mode.includes('Horizontal');
  const rtl = mode.endsWith('RTL');

  const change = patch => {
    const nextPrefs = { ...prefs, ...patch };
    savePrefs(nextPrefs);
    setPrefs(nextPrefs);
  };
  const setMangaMode = value => {
    const manga = { ...prefs.manga };
    if (value) manga[chapter.mangaId] = value; else delete manga[chapter.mangaId];
    resume.current = index;
    change({ manga });
  };

  const { showToast } = useToast();
  const update = useCallback(patch => gql(UPDATE_CHAPTERS, { ids: [id], patch }).then(
    () => true,
    failure => { showToast(failure.message, 'error'); return false; },
  ), [id, showToast]);
  const pending = useRef(null);

  // Save progress; reaching the last page marks the chapter read.
  useEffect(() => {
    if (!images.length) return undefined;
    if (index === images.length - 1) {
      pending.current = null;
      update({ isRead: true, lastPageRead: index });
      return undefined;
    }
    pending.current = { lastPageRead: index };
    const timer = setTimeout(() => { pending.current = null; update({ lastPageRead: index }); }, 700);
    return () => clearTimeout(timer);
  }, [index, images.length, update]);

  // Leaving the chapter before the delay ran out must not lose the position.
  useEffect(() => () => { if (pending.current) update(pending.current); }, [update]);

  // In continuous modes the page crossing the middle of the viewport is the current one.
  useEffect(() => {
    if (paged || !scroller.current) return undefined;
    const pages = scroller.current.querySelectorAll('[data-page]');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setIndex(Number(entry.target.dataset.page));
    }, horizontal ? { root: scroller.current, rootMargin: '0px -50% 0px -50%' } : { rootMargin: '-50% 0px -50% 0px' });
    const start = resume.current;
    const timer = setTimeout(() => {
      if (start > 0) pages[start]?.scrollIntoView({ block: 'start', inline: 'start' });
      pages.forEach(page => observer.observe(page));
    }, 150);
    return () => { clearTimeout(timer); observer.disconnect(); };
  }, [paged, horizontal, mode, images.length]);

  const move = useCallback(delta => {
    if (!paged) {
      const box = scroller.current;
      if (horizontal) box.scrollBy({ left: delta * (rtl ? -1 : 1) * box.clientWidth * 0.8, behavior: 'smooth' });
      else window.scrollBy({ top: delta * window.innerHeight * 0.8, behavior: 'smooth' });
      return;
    }
    const target = stepPage(index, delta, images.length);
    if (target === 'prev') { if (prev) router.push(chapterHref(prev.id)); }
    else if (target === 'next') { if (next) router.push(chapterHref(next.id)); }
    else { setIndex(target); window.scrollTo(0, 0); }
  }, [paged, horizontal, rtl, index, images.length, prev, next, router]);

  useEffect(() => {
    const keys = paged || horizontal
      ? { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, PageDown: 1, PageUp: -1 }
      : {};
    const onKey = event => {
      if (event.target.closest('input, select, textarea') || !keys[event.key]) return;
      event.preventDefault();
      move(keys[event.key]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paged, horizontal, rtl, move]);

  function tap(event) {
    if (event.target.closest('a, button, input, select, label, nav')) return;
    let action = tapAction(prefs.layout, event.clientX / window.innerWidth, event.clientY / window.innerHeight, prefs.invert);
    if (!action) return;
    // In right-to-left reading the left side moves forward.
    if (rtl) action = action === 'next' ? 'prev' : 'next';
    move(action === 'next' ? 1 : -1);
  }

  async function toggleBookmark() {
    setBookmarked(!bookmarked);
    if (!await update({ isBookmarked: !bookmarked })) setBookmarked(bookmarked);
  }

  return (
    <div className="kd-app kd-reader">
      <a className="kd-skip" href="#main">Lewati ke halaman baca</a>
      <header className="kd-reader-header">
        <Link className="kd-button kd-icon" aria-label="Kembali ke detail komik" href={`/dentachiyomi/manga/?id=${chapter.mangaId}`}><ArrowLeftIcon aria-hidden="true" /></Link>
        <div className="kd-reader-title">
          {mangaTitle && <p>{mangaTitle}</p>}
          <h1>{chapter.name}</h1>
        </div>
        <button className="kd-button kd-icon" type="button" aria-label="Tandai chapter" aria-pressed={bookmarked} onClick={toggleBookmark}>
          {bookmarked ? <BookmarkSolidIcon aria-hidden="true" /> : <BookmarkIcon aria-hidden="true" />}
        </button>
        <button className="kd-button kd-icon" type="button" aria-label="Pengaturan reader" aria-expanded={settingsOpen} onClick={() => setSettingsOpen(!settingsOpen)}><Cog6ToothIcon aria-hidden="true" /></button>
        <ThemeToggle />
      </header>
      {settingsOpen && <div className="kd-wrap"><ReaderSettings prefs={prefs} onChange={change} mangaMode={prefs.manga[chapter.mangaId]} onMode={setMangaMode} /></div>}
      {/* Tap zones span the whole width. Keyboard users have the arrow keys and the buttons below. */}
      <div className="kd-reader-content" onClick={tap}>
        <main id="main" tabIndex={-1} className="kd-reader-main" style={{ paddingInline: `${prefs.padding}%` }}>
          {!images.length && <p className="kd-state">Chapter ini belum memiliki gambar.</p>}
          {paged ? images.length > 0 && <>
            <Page key={images[index]} path={images[index]} index={index} eager />
            {/* Preload the next page. */}
            {images[index + 1] && <div hidden><ServerImage path={images[index + 1]} eager /></div>}
          </> : (
            <div ref={scroller} key={mode} dir={rtl ? 'rtl' : 'ltr'} className={horizontal ? 'kd-strip' : `kd-stack${mode === 'continuousVertical' ? ' kd-gapped' : ''}`}>
              {images.map((path, page) => <Page key={path} path={path} index={page} eager={page === 0} />)}
            </div>
          )}
          {images.length > 0 && (!paged || index === images.length - 1) && (
            <section className="kd-reader-end">
              <h2>Selesai baca {chapter.name}</h2>
              <div className="kd-actions">
                {next && <Link className="kd-button kd-primary" href={chapterHref(next.id)}>{next.name}<ArrowRightIcon aria-hidden="true" /></Link>}
              </div>
            </section>
          )}
        </main>
        <nav className="kd-reader-nav" aria-label="Navigasi chapter">
          <NavButton chapter={prev} label="Chapter sebelumnya"><ArrowLeftIcon aria-hidden="true" /></NavButton>
          <div className="kd-reader-select">
            <select aria-label="Pilih chapter" value={id} onChange={event => router.push(chapterHref(event.target.value))}>
              {!chapters.some(item => item.id === id) && <option value={id}>{chapter.name}</option>}
              {chapters.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </div>
          {images.length > 1 && <label className="kd-slider">
            <span>{index + 1}/{images.length}</span>
            <input type="range" min="0" max={images.length - 1} value={index} aria-label="Halaman" onChange={event => {
              const page = Number(event.target.value);
              setIndex(page);
              if (!paged) scroller.current.querySelector(`[data-page="${page}"]`)?.scrollIntoView({ block: 'start', inline: 'start' });
            }} />
          </label>}
          <NavButton chapter={next} label="Chapter selanjutnya"><ArrowRightIcon aria-hidden="true" /></NavButton>
        </nav>
      </div>
    </div>
  );
}

function Reader({ id }) {
  const pages = useQuery(CHAPTER_PAGES, { id });
  const chapter = pages.data?.fetchChapterPages.chapter;
  const detail = useQuery(chapter ? MANGA : null, chapter && { id: chapter.mangaId });
  if (!chapter) {
    return (
      <main className="kd-app kd-state">
        {pages.loading ? <LoadingState label="Memuat chapter…" /> : <ServerProblem error={pages.error} onRetry={pages.reload} />}
        <Link href="/dentachiyomi/" className="kd-link">Buka Dentachiyomi</Link>
      </main>
    );
  }
  return <Content chapter={chapter} images={pages.data.fetchChapterPages.pages} mangaTitle={detail.data?.manga.title} chapters={detail.data?.chapters.nodes || []} />;
}

function ReaderRoute() {
  const id = Number(useSearchParams().get('chapter'));
  return Number.isSafeInteger(id) && id > 0
    ? <ClientOnly><Reader key={id} id={id} /></ClientOnly>
    : <main className="kd-app kd-state"><p>Chapter tidak ditemukan.</p><Link href="/dentachiyomi/" className="kd-link">Buka Dentachiyomi</Link></main>;
}

export default function ReadPage() {
  return <Suspense fallback={<main className="kd-app"><LoadingState label="Memuat reader…" /></main>}><ReaderRoute /></Suspense>;
}
