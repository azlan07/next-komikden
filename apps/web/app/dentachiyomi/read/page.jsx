'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { LoadingState } from '../../components/LoadingState';
import ThemeToggle from '../../components/ThemeToggle';
import ServerImage from '../components/ServerImage';
import ServerProblem from '../components/ServerProblem';
import useQuery from '../components/useQuery';
import { neighbors } from '../lib/lists.mjs';
import { CHAPTER_PAGES, MANGA } from '../lib/operations.mjs';

const chapterHref = id => `/dentachiyomi/read/?chapter=${id}`;

function Page({ path, index }) {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const fail = useCallback(() => setFailed(true), []);
  return failed ? (
    <div className="kd-state">
      <p>Gambar halaman {index + 1} gagal dimuat.</p>
      <button className="kd-button" type="button" onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Muat ulang gambar</button>
    </div>
  ) : <ServerImage key={attempt} className="kd-page" path={path} alt={`Halaman ${index + 1}`} eager={index === 0} onFail={fail} />;
}

function NavButton({ chapter, label, children }) {
  return chapter
    ? <Link className="kd-button kd-icon" href={chapterHref(chapter.id)} aria-label={label}>{children}</Link>
    : <button className="kd-button kd-icon" type="button" disabled aria-label={label}>{children}</button>;
}

function Reader({ id }) {
  const router = useRouter();
  const pages = useQuery(CHAPTER_PAGES, { id });
  const chapter = pages.data?.fetchChapterPages.chapter;
  const images = pages.data?.fetchChapterPages.pages || [];
  const detail = useQuery(chapter ? MANGA : null, chapter && { id: chapter.mangaId });
  const chapters = detail.data?.chapters.nodes || [];
  const { prev, next } = neighbors(chapters, id);

  return (
    <div className="kd-app kd-reader">
      <a className="kd-skip" href="#main">Lewati ke halaman baca</a>
      <header className="kd-reader-header">
        <Link className="kd-button kd-icon" aria-label="Kembali ke detail komik" href={chapter ? `/dentachiyomi/manga/?id=${chapter.mangaId}` : '/dentachiyomi/'}>
          <ArrowLeftIcon aria-hidden="true" />
        </Link>
        <div className="kd-reader-title">
          {detail.data && <p>{detail.data.manga.title}</p>}
          <h1>{chapter?.name || 'Reader'}</h1>
        </div>
        <ThemeToggle />
      </header>
      <div className="kd-reader-content">
        <main id="main" tabIndex={-1} className="kd-reader-main">
          {pages.loading && <LoadingState label="Memuat chapter…" />}
          {pages.error && <ServerProblem error={pages.error} onRetry={pages.reload} />}
          {chapter && !images.length && <p className="kd-state">Chapter ini belum memiliki gambar.</p>}
          {images.map((path, index) => <Page key={path} path={path} index={index} />)}
          {images.length > 0 && (
            <section className="kd-reader-end">
              <h2>Selesai baca {chapter.name}</h2>
              <div className="kd-actions">
                {next && <Link className="kd-button kd-primary" href={chapterHref(next.id)}>{next.name}<ArrowRightIcon aria-hidden="true" /></Link>}
              </div>
            </section>
          )}
        </main>
        {chapter && (
          <nav className="kd-reader-nav" aria-label="Navigasi chapter">
            <NavButton chapter={prev} label="Chapter sebelumnya"><ArrowLeftIcon aria-hidden="true" /></NavButton>
            <div className="kd-reader-select">
              <select aria-label="Pilih chapter" value={id} onChange={event => router.push(chapterHref(event.target.value))}>
                {!chapters.some(item => item.id === id) && <option value={id}>{chapter.name}</option>}
                {chapters.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </div>
            <NavButton chapter={next} label="Chapter selanjutnya"><ArrowRightIcon aria-hidden="true" /></NavButton>
          </nav>
        )}
      </div>
    </div>
  );
}

function ReaderRoute() {
  const id = Number(useSearchParams().get('chapter'));
  return Number.isSafeInteger(id) && id > 0
    ? <Reader key={id} id={id} />
    : <main className="kd-app kd-state"><p>Chapter tidak ditemukan.</p><Link href="/dentachiyomi/" className="kd-link">Buka Dentachiyomi</Link></main>;
}

export default function ReadPage() {
  return <Suspense fallback={<main className="kd-app"><LoadingState label="Memuat reader…" /></main>}><ReaderRoute /></Suspense>;
}
