'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { downloadChapterToPDF } from '../utils/pdfDownloader';
import { useDownloads } from '../hooks/useDownloads';
import { ArrowDownTrayIcon, DocumentCheckIcon } from '@heroicons/react/24/outline';
import { useToast } from '../contexts/ToastContext';

/**
 * MobileChapterReader
 * Full-screen vertical scroll reader for mobile.
 * - Semi-transparent top overlay (auto-hides after 3s)
 * - Collapsible bottom nav bar (hides after 4s inactivity, re-appears on tap)
 * - Draggable pill handle
 * - Reading progress bar
 * - Quick action buttons
 */
const MobileChapterReader = ({
  mangaInfo,
  chapterData,
  chapterList = [],
  previousChapter,
  nextChapter,
  onNavigate,
  onBack,
  onToggleChapterList,
  chapterImages,
  children,
}) => {
  const { showToast } = useToast();
  const [uiVisible, setUiVisible] = useState(true);
  const [topVisible, setTopVisible] = useState(true);
  const [expandActions, setExpandActions] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentPageNum, setCurrentPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  // Download state
  const { isDownloaded, markAsDownloaded } = useDownloads();
  const chapterId = chapterData?.chapter_id || chapterData?.id || chapterData?._id;
  const downloaded = isDownloaded(chapterId);

  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const hideTimerRef = useRef(null);
  const topHideTimerRef = useRef(null);
  const containerRef = useRef(null);

  const totalChapters = chapterList.length || 0;
  const currentChapterNum = chapterData?.chapter_number ?? '?';
  const comicTitle = mangaInfo?.title ?? '';

  // Schedule auto-hide bottom bar after 4s
  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setUiVisible(false);
      setExpandActions(false);
    }, 4000);
  }, []);

  // Schedule auto-hide top bar after 3s
  const scheduleTopHide = useCallback(() => {
    if (topHideTimerRef.current) clearTimeout(topHideTimerRef.current);
    topHideTimerRef.current = setTimeout(() => {
      setTopVisible(false);
    }, 3000);
  }, []);

  // Show UI on tap
  const handleTap = useCallback((e) => {
    // Don't toggle if clicking a button inside the bars
    if (e.target.closest('button') || e.target.closest('a')) return;

    setUiVisible(true);
    setTopVisible(true);
    scheduleHide();
    scheduleTopHide();
  }, [scheduleHide, scheduleTopHide]);

  // Initial show + schedule hide
  useEffect(() => {
    scheduleHide();
    scheduleTopHide();
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (topHideTimerRef.current) clearTimeout(topHideTimerRef.current);
    };
  }, [scheduleHide, scheduleTopHide]);

  // Track scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Track current page number with IntersectionObserver
  useEffect(() => {
    const elements = document.querySelectorAll('[data-chapter-page]');
    if (elements.length === 0) return;

    setTotalPages(elements.length);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const pageNum = parseInt(entry.target.getAttribute('data-chapter-page'), 10);
            if (!isNaN(pageNum)) {
              setCurrentPageNum(pageNum);
            }
          }
        });
      },
      {
        root: null,
        rootMargin: '-25% 0px -45% 0px', // Focus middle section of screen
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [chapterImages, children]);

  // Keep action buttons interaction from triggering hide
  const resetHideTimer = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    scheduleHide();
  }, [scheduleHide]);

  const bottomBarTranslate = uiVisible ? 'translateY(0)' : 'translateY(100%)';
  const topBarTranslate = topVisible ? 'translateY(0)' : 'translateY(-100%)';

  return (
    <div
      ref={containerRef}
      className="relative bg-brutal-bg"
      onClick={handleTap}
    >
      {/* ─── Top Overlay Bar ─── */}
      <div
        className="fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ease-in-out border-b-4 border-brutal-dark bg-white shadow-[0_4px_0_rgba(0,0,0,1)]"
        style={{ transform: topBarTranslate }}
      >
        <div className="flex items-center justify-between px-2 h-14">
          {/* Back */}
          <button
            onClick={(e) => { e.stopPropagation(); onBack(); }}
            className="flex items-center justify-center p-2 bg-brutal-lime border-2 border-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)] hover:translate-y-[1px] hover:translate-x-[1px] hover:shadow-none transition-all mr-2"
          >
            <svg className="w-5 h-5 text-brutal-dark stroke-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Title + Chapter */}
          <div className="flex-1 text-center min-w-0 flex flex-col justify-center border-x-2 border-brutal-dark px-2 h-full">
            <p className="text-brutal-dark font-black text-sm uppercase truncate leading-tight">
              {comicTitle}
            </p>
            <p className="text-[10px] font-bold font-mono text-brutal-dark uppercase bg-brutal-cyan inline-block px-1 border border-brutal-dark mx-auto mt-0.5">
              CH {currentChapterNum}
            </p>
          </div>

          <div className="flex items-center gap-2 ml-2">
            {/* Download icon */}
            <button
              onClick={async (e) => {
                e.stopPropagation();
                if (downloading || downloadSuccess || downloaded) return;
                
                try {
                  setDownloading(true);
                  await downloadChapterToPDF(mangaInfo, chapterData, chapterImages, (p) => setDownloadProgress(p));
                  markAsDownloaded(chapterId);
                  setDownloadSuccess(true);
                  showToast('CHAPTER BERHASIL DIUNDUH!', 'success');
                  setTimeout(() => setDownloadSuccess(false), 3000);
                } catch (err) {
                  showToast('Gagal mengunduh chapter', 'error');
                } finally {
                  setDownloading(false);
                  setDownloadProgress(0);
                }
                resetHideTimer();
              }}
              disabled={downloaded}
              className={`p-2 border-2 border-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)] hover:translate-y-[1px] hover:translate-x-[1px] hover:shadow-none transition-all flex items-center justify-center ${downloaded ? 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-80' : 'bg-brutal-cyan text-brutal-dark'}`}
              title={downloaded ? "SUDAH DIUNDUH" : "UNDUH PDF"}
            >
              {downloading ? (
                <div className="radial-progress text-brutal-dark" style={{"--value":downloadProgress, "--size": "1.2rem", "--thickness": "2px"}} role="progressbar"><span className="text-[7px]">{downloadProgress}%</span></div>
              ) : downloadSuccess || downloaded ? (
                <DocumentCheckIcon className="w-5 h-5 stroke-2" />
              ) : (
                <ArrowDownTrayIcon className="w-5 h-5 stroke-2" />
              )}
            </button>

            {/* Chapter list icon */}
            <button
              onClick={(e) => { e.stopPropagation(); onToggleChapterList(); resetHideTimer(); }}
              className="p-2 bg-brutal-pink border-2 border-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)] text-brutal-dark hover:translate-y-[1px] hover:translate-x-[1px] hover:shadow-none transition-all"
            >
              <svg className="w-5 h-5 stroke-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* ─── Chapter Content ─── */}
      <div className="pt-14 pb-40">
        {children}
      </div>

      {/* ─── Bottom Navigation Bar ─── */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 transition-transform duration-300 ease-in-out border-t-4 border-brutal-dark bg-white shadow-[0_-4px_0_rgba(0,0,0,1)]"
        style={{ transform: bottomBarTranslate }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Draggable pill handle */}
        <div
          className="flex justify-center pt-2 pb-2 cursor-grab active:cursor-grabbing bg-brutal-bg border-b-2 border-brutal-dark"
          onPointerDown={(e) => {
            resetHideTimer();
            e.stopPropagation();
          }}
        >
          <div className="w-12 h-1.5 border-2 border-brutal-dark bg-brutal-gray" />
        </div>

        {/* Main nav row */}
        <div className="flex items-center px-2 py-3 gap-2 bg-white">
          {/* Previous chapter */}
          <button
            onClick={() => {
              if (previousChapter) onNavigate(previousChapter);
              resetHideTimer();
            }}
            disabled={!previousChapter}
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-brutal-lime border-2 border-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)] transition-all active:translate-y-[1px] active:translate-x-[1px] active:shadow-none disabled:opacity-50 disabled:bg-brutal-gray"
          >
            <svg className="w-6 h-6 text-brutal-dark stroke-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Center: Title + chapter info */}
          <div className="flex-1 text-center min-w-0 border-x-2 border-brutal-dark px-2 py-1">
            <p className="text-brutal-dark text-xs font-black uppercase truncate leading-tight">
              {comicTitle}
            </p>
            <p className="text-[10px] font-bold font-mono text-brutal-dark">
              CH {currentChapterNum}{totalChapters > 0 ? ` / ${totalChapters}` : ''}
            </p>
          </div>

          {/* Next chapter */}
          <button
            onClick={() => {
              if (nextChapter) onNavigate(nextChapter);
              resetHideTimer();
            }}
            disabled={!nextChapter}
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-brutal-cyan border-2 border-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)] transition-all active:translate-y-[1px] active:translate-x-[1px] active:shadow-none disabled:opacity-50 disabled:bg-brutal-gray"
          >
            <svg className="w-6 h-6 text-brutal-dark stroke-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Action menu toggle */}
          <button
            onClick={() => { setExpandActions(!expandActions); resetHideTimer(); }}
            className={`flex-shrink-0 w-10 h-10 flex items-center justify-center border-2 border-brutal-dark transition-all ${expandActions ? 'bg-brutal-pink shadow-none translate-y-[1px] translate-x-[1px]' : 'bg-brutal-lime shadow-[2px_2px_0_rgba(0,0,0,1)]'}`}
          >
            <svg className="w-6 h-6 text-brutal-dark" fill="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="5" r="1.5" />
              <circle cx="12" cy="12" r="1.5" />
              <circle cx="12" cy="19" r="1.5" />
            </svg>
          </button>
        </div>

        {/* Reading Progress Bar */}
        <div className="px-3 pb-3 bg-white border-t-2 border-brutal-dark pt-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold text-brutal-dark flex-shrink-0 bg-brutal-lime border border-brutal-dark px-1">
              {totalPages > 0 ? `P ${currentPageNum}/${totalPages}` : `${scrollProgress}%`}
            </span>
            <div className="flex-1 h-3 border-2 border-brutal-dark bg-brutal-bg relative">
              <div
                className="absolute top-0 left-0 bottom-0 bg-brutal-pink border-r-2 border-brutal-dark transition-all duration-200"
                style={{ width: `${scrollProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Expandable Quick Actions */}
        <div
          className="overflow-hidden transition-all duration-300 ease-in-out bg-brutal-bg"
          style={{
            maxHeight: expandActions ? '80px' : '0px',
            opacity: expandActions ? 1 : 0,
            borderTop: expandActions ? '2px solid #000' : 'none'
          }}
        >
          <div className="flex items-center justify-around px-2 py-3">
            {/* Komentar */}
            <button
              onClick={() => { document.querySelector('#comments-section')?.scrollIntoView({ behavior: 'smooth' }); resetHideTimer(); }}
              className="flex flex-col items-center gap-1 active:translate-y-1 transition-transform"
            >
              <div className="w-10 h-10 flex items-center justify-center bg-white border-2 border-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)]">
                <svg className="w-5 h-5 text-brutal-dark stroke-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <span className="text-[9px] font-black uppercase text-brutal-dark mt-1">KOMENTAR</span>
            </button>

            {/* Daftar Bab */}
            <button
              onClick={() => { onToggleChapterList(); resetHideTimer(); }}
              className="flex flex-col items-center gap-1 active:translate-y-1 transition-transform"
            >
              <div className="w-10 h-10 flex items-center justify-center bg-brutal-lime border-2 border-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)]">
                <svg className="w-5 h-5 text-brutal-dark stroke-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </div>
              <span className="text-[9px] font-black uppercase text-brutal-dark mt-1">CHAPTERS</span>
            </button>

            {/* Unduh */}
            <button
              onClick={() => resetHideTimer()}
              className="flex flex-col items-center gap-1 active:translate-y-1 transition-transform"
            >
              <div className="w-10 h-10 flex items-center justify-center bg-brutal-cyan border-2 border-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)]">
                <svg className="w-5 h-5 text-brutal-dark stroke-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
              </div>
              <span className="text-[9px] font-black uppercase text-brutal-dark mt-1">UNDUH</span>
            </button>

            {/* Settings */}
            <button
              onClick={() => resetHideTimer()}
              className="flex flex-col items-center gap-1 active:translate-y-1 transition-transform"
            >
              <div className="w-10 h-10 flex items-center justify-center bg-brutal-pink border-2 border-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)]">
                <svg className="w-5 h-5 text-brutal-dark stroke-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <span className="text-[9px] font-black uppercase text-brutal-dark mt-1">SETTINGS</span>
            </button>
          </div>
        </div>

        {/* Safe area spacer */}
        <div className="safe-area-bottom" />
      </div>
    </div>
  );
};

export default MobileChapterReader;
