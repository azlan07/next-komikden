'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { downloadChapterToPDF } from '../utils/pdfDownloader';
import { useDownloads } from '../hooks/useDownloads';
import { ArrowDownTrayIcon, DocumentCheckIcon } from '@heroicons/react/24/outline';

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
  children, // chapter images content
}) => {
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

      // Estimate page number
      const images = document.querySelectorAll('[data-chapter-page]');
      if (images.length > 0) {
        setTotalPages(images.length);
        let current = 1;
        images.forEach((img, i) => {
          const rect = img.getBoundingClientRect();
          if (rect.top <= window.innerHeight / 2) {
            current = i + 1;
          }
        });
        setCurrentPageNum(current);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
      className="relative"
      onClick={handleTap}
    >
      {/* ─── Top Overlay Bar ─── */}
      <div
        className="fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ease-in-out"
        style={{
          transform: topBarTranslate,
          background: 'rgba(18, 18, 26, 0.85)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(127, 119, 221, 0.15)',
        }}
      >
        <div className="flex items-center justify-between px-3 h-10">
          {/* Back */}
          <button
            onClick={(e) => { e.stopPropagation(); onBack(); }}
            className="flex items-center gap-2 text-white active:opacity-70 transition-opacity"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Title + Chapter */}
          <div className="flex-1 mx-3 text-center min-w-0">
            <p className="text-white text-xs font-semibold truncate leading-tight">
              {comicTitle}
            </p>
            <p className="text-[10px] leading-none" style={{ color: 'rgba(127,119,221,0.9)' }}>
              Chapter {currentChapterNum}
            </p>
          </div>

          <div className="flex items-center gap-1">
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
                  setTimeout(() => setDownloadSuccess(false), 3000);
                } catch (err) {
                  alert('Gagal mengunduh chapter');
                } finally {
                  setDownloading(false);
                  setDownloadProgress(0);
                }
                resetHideTimer();
              }}
              disabled={downloaded}
              className={`p-1 active:opacity-70 transition-all flex items-center justify-center relative ${downloaded ? 'text-green-500/80 cursor-default opacity-80' : 'text-white'}`}
              title={downloaded ? "Sudah diunduh" : "Unduh PDF"}
            >
              {downloading ? (
                <div className="radial-progress text-purple-400" style={{"--value":downloadProgress, "--size": "1.2rem", "--thickness": "2px"}} role="progressbar"><span className="text-[7px]">{downloadProgress}%</span></div>
              ) : downloadSuccess || downloaded ? (
                <DocumentCheckIcon className="w-5 h-5" />
              ) : (
                <ArrowDownTrayIcon className="w-5 h-5" />
              )}
            </button>

            {/* Chapter list icon */}
            <button
              onClick={(e) => { e.stopPropagation(); onToggleChapterList(); resetHideTimer(); }}
              className="p-1 px-2 text-white active:opacity-70 transition-opacity"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* ─── Chapter Content ─── */}
      <div className="pt-12 pb-36">
        {children}
      </div>

      {/* ─── Bottom Navigation Bar ─── */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 transition-transform duration-300 ease-in-out"
        style={{
          transform: bottomBarTranslate,
          background: 'rgba(18, 18, 26, 0.95)',
          backdropFilter: 'blur(16px)',
          borderTop: '1px solid rgba(127, 119, 221, 0.2)',
          boxShadow: '0 -4px 32px rgba(0,0,0,0.5)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Draggable pill handle */}
        <div
          className="flex justify-center pt-2 pb-1 cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            resetHideTimer();
            e.stopPropagation();
          }}
        >
          <div
            className="w-10 h-1 rounded-full"
            style={{ background: 'rgba(127,119,221,0.5)' }}
          />
        </div>

        {/* Main nav row: Prev | Title+Info | Next | More */}
        <div className="flex items-center px-3 pb-2 gap-2">
          {/* Previous chapter */}
          <button
            onClick={() => {
              if (previousChapter) onNavigate(previousChapter);
              resetHideTimer();
            }}
            disabled={!previousChapter}
            className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-xl transition-all active:scale-90 disabled:opacity-30"
            style={{ background: 'rgba(127,119,221,0.15)' }}
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Center: Title + chapter info */}
          <div className="flex-1 text-center min-w-0">
            <p className="text-white text-xs font-semibold truncate leading-tight">
              {comicTitle}
            </p>
            <p className="text-[9px] leading-snug" style={{ color: 'rgba(156,163,175,0.8)' }}>
              Chapter {currentChapterNum}{totalChapters > 0 ? ` / ${totalChapters}` : ''}
            </p>
          </div>

          {/* Next chapter */}
          <button
            onClick={() => {
              if (nextChapter) onNavigate(nextChapter);
              resetHideTimer();
            }}
            disabled={!nextChapter}
            className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-xl transition-all active:scale-90 disabled:opacity-30"
            style={{ background: 'rgba(127,119,221,0.15)' }}
          >
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Action menu toggle */}
          <button
            onClick={() => { setExpandActions(!expandActions); resetHideTimer(); }}
            className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-xl transition-all active:scale-90"
            style={{
              background: expandActions ? 'rgba(127,119,221,0.35)' : 'rgba(127,119,221,0.15)',
            }}
          >
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="5" r="1.5" />
              <circle cx="12" cy="12" r="1.5" />
              <circle cx="12" cy="19" r="1.5" />
            </svg>
          </button>
        </div>

        {/* Reading Progress Bar */}
        <div className="px-3 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-[9px] flex-shrink-0" style={{ color: 'rgba(156,163,175,0.7)' }}>
              {totalPages > 0 ? `Hal ${currentPageNum} / ${totalPages}` : `${scrollProgress}%`}
            </span>
            <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(127,119,221,0.15)' }}>
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${scrollProgress}%`,
                  background: 'linear-gradient(90deg, #7f77dd, #a78bf2)',
                }}
              />
            </div>
            <span className="text-[9px] flex-shrink-0 font-medium" style={{ color: 'rgba(127,119,221,0.9)' }}>
              {scrollProgress}%
            </span>
          </div>
        </div>

        {/* Expandable Quick Actions */}
        <div
          className="overflow-hidden transition-all duration-300 ease-in-out"
          style={{
            maxHeight: expandActions ? '72px' : '0px',
            opacity: expandActions ? 1 : 0,
          }}
        >
          <div
            className="flex items-center justify-around px-4 py-2"
            style={{ borderTop: '1px solid rgba(127,119,221,0.12)' }}
          >
            {/* Komentar */}
            <button
              onClick={() => { document.querySelector('#comments-section')?.scrollIntoView({ behavior: 'smooth' }); resetHideTimer(); }}
              className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-xl" style={{ background: 'rgba(127,119,221,0.15)' }}>
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <span className="text-[8px]" style={{ color: 'rgba(156,163,175,0.7)' }}>Komentar</span>
            </button>

            {/* Daftar Bab */}
            <button
              onClick={() => { onToggleChapterList(); resetHideTimer(); }}
              className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-xl" style={{ background: 'rgba(127,119,221,0.15)' }}>
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </div>
              <span className="text-[8px]" style={{ color: 'rgba(156,163,175,0.7)' }}>Daftar Bab</span>
            </button>

            {/* Unduh */}
            <button
              onClick={() => resetHideTimer()}
              className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-xl" style={{ background: 'rgba(127,119,221,0.15)' }}>
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
              </div>
              <span className="text-[8px]" style={{ color: 'rgba(156,163,175,0.7)' }}>Unduh</span>
            </button>

            {/* Settings */}
            <button
              onClick={() => resetHideTimer()}
              className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-xl" style={{ background: 'rgba(127,119,221,0.15)' }}>
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <span className="text-[8px]" style={{ color: 'rgba(156,163,175,0.7)' }}>Settings</span>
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
