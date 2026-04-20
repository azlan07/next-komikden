'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, ArrowDownIcon, Bars3Icon, ArrowDownTrayIcon, DocumentCheckIcon } from '@heroicons/react/24/outline';
import Navbar from '../../components/Navbar.jsx';
import { useChapterData, useReadChapters } from '../../hooks/useChapterData.jsx';
import { useComments } from '../../hooks/useComments.jsx';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import ErrorMessage from '../../components/ErrorMessage.jsx';
import ChapterImageViewer from '../../components/ChapterImageViewer.jsx';
import TouchGestures from '../../components/TouchGestures.jsx';
import CommentsSection from '../../components/CommentsSection.jsx';
import MobileChapterReader from '../../components/MobileChapterReader.jsx';
import BackButton from '../../components/BackButton.jsx';
import { downloadChapterToPDF } from '../../utils/pdfDownloader.js';
import { useDownloads } from '../../hooks/useDownloads.jsx';

export default function Chapters() {
  const router = useRouter();
  const { chapterId } = useParams();
  const { user } = useAuth();

  const [showChapterList, setShowChapterList] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);

  const chapterListRef = useRef(null);

  const {
    mangaInfo,
    chapterData,
    chapterImages,
    chapterList,
    loading,
    error,
    getNextChapter,
    getPreviousChapter,
    refetch
  } = useChapterData(chapterId);

  // Download Chapter State — must be AFTER chapterData is declared
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const { isDownloaded, markAsDownloaded } = useDownloads();
  const chapterIdValue = chapterData?.chapter_id || chapterData?.id || chapterData?._id;
  const downloaded = isDownloaded(chapterIdValue);

  // Comments Hook untuk chapter
  const {
    comments,
    commentsLoading,
    commentsError,
    hasMoreComments,
    handleLoadMoreComments,
    refetchComments
  } = useComments(chapterId);

  const {
    markChapterAsRead,
    isChapterRead
  } = useReadChapters(mangaInfo?.id);

  // Auto mark as read when chapter loads
  useEffect(() => {
    if (user && chapterData && mangaInfo) {
      // Mark in database
      markChapterAsRead(chapterId, chapterData.chapter_number);
    }
  }, [chapterId, chapterData, mangaInfo, user, markChapterAsRead]);

  // Track header visibility on scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const headerHeight = 80; // Approximate header height
      setIsHeaderVisible(scrollY < headerHeight);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Disable right-click, long-press, and image dragging
  useEffect(() => {
    const preventContextMenu = (e) => {
      e.preventDefault();
      return false;
    };

    const preventDragStart = (e) => {
      e.preventDefault();
      return false;
    };

    const preventSelection = (e) => {
      // Prevent text selection on long press
      if (e.target.tagName === 'IMG') {
        e.preventDefault();
        return false;
      }
    };

    // Add event listeners
    document.addEventListener('contextmenu', preventContextMenu);
    document.addEventListener('dragstart', preventDragStart);
    document.addEventListener('selectstart', preventSelection);

    // Add CSS to prevent user selection
    document.body.style.userSelect = 'none';
    document.body.style.webkitUserSelect = 'none';
    document.body.style.webkitTouchCallout = 'none';

    return () => {
      // Cleanup
      document.removeEventListener('contextmenu', preventContextMenu);
      document.removeEventListener('dragstart', preventDragStart);
      document.removeEventListener('selectstart', preventSelection);

      // Reset CSS
      document.body.style.userSelect = '';
      document.body.style.webkitUserSelect = '';
      document.body.style.webkitTouchCallout = '';
    };
  }, []);

  const isOfflineSearch = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('offline') === 'true';

  const handleChapterNavigation = (targetChapterId) => {
    if (targetChapterId) {
      if (isOfflineSearch) {
        router.push(`/chapters/${targetChapterId}?offline=true`);
      } else {
        router.push(`/chapters/${targetChapterId}`);
      }
    }
  };

  const handleBackToManga = () => {
    if (isOfflineSearch) {
      router.push('/downloads');
      return;
    }
    
    // Try different possible ID fields
    const mangaId = mangaInfo?.manga_id || mangaInfo?.id || mangaInfo?._id;

    if (mangaId) {
      router.push(`/comics/${mangaId}`);
    } else {
      router.push('/');
    }
  };

  const toggleChapterList = () => {
    setShowChapterList(!showChapterList);
  };

  const nextChapter = getNextChapter();
  const previousChapter = getPreviousChapter();

  if (loading && !chapterData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-purple-950 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error && !chapterData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-purple-950 flex items-center justify-center">
        <ErrorMessage
          message={error}
          onRetry={refetch}
        />
      </div>
    );
  }

  // Helper to get chapter id
  const getChapterId = (ch) => ch?.id || ch?.chapter_id || ch?._id;

  return (
    <>
      {/* ═══════════════════════════════════════════
          MOBILE LAYOUT: Full-screen reader, no Navbar
          Hidden on md+ screens
      ═══════════════════════════════════════════ */}
      <div className="md:hidden">
        <MobileChapterReader
          mangaInfo={mangaInfo}
          chapterData={chapterData}
          chapterList={chapterList}
          previousChapter={previousChapter}
          nextChapter={nextChapter}
          onNavigate={(chapter) => handleChapterNavigation(getChapterId(chapter))}
          onBack={handleBackToManga}
          onToggleChapterList={toggleChapterList}
          chapterImages={chapterImages}
        >
          <TouchGestures
            onPrevChapter={() => handleChapterNavigation(getChapterId(previousChapter))}
            onNextChapter={() => handleChapterNavigation(getChapterId(nextChapter))}
          >
            {/* Chapter Images */}
            <div className="px-0">
              <ChapterImageViewer
                chapterImages={chapterImages}
                loading={loading}
                error={error}
              />
            </div>

            {/* Comments */}
            <div id="comments-section">
              <CommentsSection
                comments={comments}
                commentsLoading={commentsLoading}
                commentsError={commentsError}
                hasMoreComments={hasMoreComments}
                onLoadMoreComments={handleLoadMoreComments}
                onRefreshComments={refetchComments}
              />
            </div>
          </TouchGestures>
        </MobileChapterReader>

        {/* Chapter List Modal (mobile) */}
        {showChapterList && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-end justify-center">
            <div
              className="w-full rounded-t-2xl overflow-hidden"
              style={{
                background: 'rgba(26, 26, 40, 0.98)',
                border: '1px solid rgba(127,119,221,0.2)',
                maxHeight: '75vh',
              }}
            >
              <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(127,119,221,0.15)' }}>
                <h3 className="text-white font-semibold">Daftar Chapter</h3>
                <button onClick={toggleChapterList} className="text-gray-400 active:text-white transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="overflow-y-auto" style={{ maxHeight: 'calc(75vh - 56px)' }}>
                {chapterList.map((chapter, index) => {
                  const chapterKey = getChapterId(chapter) || `chapter-${index}`;
                  const chapterIdCmp = getChapterId(chapter);
                  const isCurrent = chapterIdCmp === chapterId;

                  return (
                    <div
                      key={chapterKey}
                      className="flex items-center justify-between px-4 py-3 active:bg-white/5 transition-colors cursor-pointer"
                      style={{
                        background: isCurrent ? 'rgba(127,119,221,0.15)' : 'transparent',
                        borderBottom: '1px solid rgba(127,119,221,0.07)',
                      }}
                      onClick={() => {
                        handleChapterNavigation(chapterIdCmp);
                        setShowChapterList(false);
                      }}
                    >
                      <span className="text-sm" style={{ color: isCurrent ? '#a78bf2' : isChapterRead(chapterIdCmp) ? 'rgba(156,163,175,0.5)' : 'rgba(255,255,255,0.85)' }}>
                        Chapter {chapter.chapter_number}
                        {chapter.title && `: ${chapter.title}`}
                      </span>
                      {isChapterRead(chapterIdCmp) && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.2)', color: '#10b981' }}>Dibaca</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════
          DESKTOP LAYOUT: Original UI unchanged
          Hidden on mobile (< md)
      ═══════════════════════════════════════════ */}
      <div className="hidden md:block min-h-screen bg-gradient-to-br from-black via-gray-950 to-purple-950">
        {/* Navbar */}
        <Navbar />

        <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-purple-950 text-white">
          <TouchGestures
            onPrevChapter={() => handleChapterNavigation(getChapterId(previousChapter))}
            onNextChapter={() => handleChapterNavigation(getChapterId(nextChapter))}
          >
            {/* Header with manga and chapter info */}
            {mangaInfo && chapterData && (
              <div className="bg-gradient-to-r from-black/80 to-gray-950/80 backdrop-blur-sm shadow-lg sticky top-0 z-40 border-b border-purple-500/30">
                <div className="container mx-auto px-4 py-3 sm:py-4">
                  <div className="flex items-start sm:items-center justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
                      <BackButton onClick={handleBackToManga} />
                      <div className="min-w-0 flex-1">
                        <h1 className="text-base sm:text-lg font-bold text-white break-words leading-tight">
                          {mangaInfo.title}
                        </h1>
                        <p className="text-xs sm:text-sm text-gray-400 break-words leading-snug">
                          Chapter {chapterData.chapter_number}
                          {chapterData.title && `: ${chapterData.title}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          if (downloading || downloadSuccess || downloaded) return;
                          
                          try {
                            setDownloading(true);
                            await downloadChapterToPDF(mangaInfo, chapterData, chapterImages, (p) => setDownloadProgress(p));
                            markAsDownloaded(chapterIdValue);
                            setDownloadSuccess(true);
                            setTimeout(() => setDownloadSuccess(false), 3000);
                          } catch (err) {
                            alert('Gagal mengunduh chapter');
                          } finally {
                            setDownloading(false);
                            setDownloadProgress(0);
                          }
                        }}
                        disabled={downloaded}
                        className={`btn btn-sm flex-shrink-0 border-none ${downloaded ? 'bg-transparent text-green-500/80 cursor-default opacity-80 shadow-none hover:bg-transparent' : 'btn-ghost text-white'}`}
                        title={downloaded ? "Sudah diunduh" : "Unduh PDF"}
                      >
                        {downloading ? (
                          <div className="radial-progress text-purple-400 mr-1 sm:mr-2" style={{"--value":downloadProgress, "--size": "1.2rem", "--thickness": "2px"}} role="progressbar"><span className="text-[7px]">{downloadProgress}%</span></div>
                        ) : downloadSuccess || downloaded ? (
                          <DocumentCheckIcon className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
                        ) : (
                          <ArrowDownTrayIcon className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
                        )}
                        <span className="hidden sm:inline">Unduh</span>
                      </button>

                      <button
                        onClick={toggleChapterList}
                        className="btn btn-ghost btn-sm text-white flex-shrink-0"
                      >
                        <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                        <span className="hidden sm:inline">Chapters</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Chapter Images */}
            <div className="container mx-auto px-2 py-4">
              <ChapterImageViewer
                chapterImages={chapterImages}
                loading={loading}
                error={error}
              />
            </div>

            {/* Chapter Navigation */}
            {(previousChapter || nextChapter) && (
              <div className="bg-gradient-to-r from-black/60 to-gray-950/60 backdrop-blur-sm py-4 sm:py-6 border-t border-purple-500/30">
                <div className="container mx-auto px-4">
                  <div className="flex justify-between items-center">
                    <button
                      onClick={() => {
                        const prevId = getChapterId(previousChapter);
                        if (prevId) handleChapterNavigation(prevId);
                      }}
                      disabled={!previousChapter}
                      className={`btn ${previousChapter ? 'btn-primary' : 'btn-disabled'}`}
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      {previousChapter ? `Chapter ${previousChapter.chapter_number}` : 'No Previous'}
                    </button>

                    <button
                      onClick={() => {
                        const nextId = getChapterId(nextChapter);
                        if (nextId) handleChapterNavigation(nextId);
                      }}
                      disabled={!nextChapter}
                      className={`btn ${nextChapter ? 'btn-primary' : 'btn-disabled'}`}
                    >
                      {nextChapter ? `Chapter ${nextChapter.chapter_number}` : 'No Next'}
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Floating Back Button - Show when header is hidden */}
            {!isHeaderVisible && (
              <div className="fixed bottom-24 left-6 z-40">
                <button
                  onClick={handleBackToManga}
                  className="btn btn-circle bg-gradient-to-r from-purple-700 to-purple-600 border-none text-white shadow-2xl hover:from-purple-600 hover:to-purple-500 transition-all duration-300"
                  title="Back to Comics"
                >
                  <ArrowLeftIcon className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Floating Chapter List Button - Show when header is hidden */}
            {!isHeaderVisible && (
              <div className="fixed bottom-6 left-6 z-40">
                <button
                  onClick={toggleChapterList}
                  className="btn btn-circle bg-gradient-to-r from-purple-600 to-purple-500 border-none text-white shadow-2xl hover:from-purple-500 hover:to-purple-400 transition-all duration-300"
                  title="Chapter List"
                >
                  <Bars3Icon className="w-5 h-5" />
                </button>
              </div>
            )}

            <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-40">
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="btn btn-circle btn-primary shadow-lg"
                title="Scroll to top"
              >
                <ArrowUpIcon className="w-5 h-5" />
              </button>

              <button
                onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
                className="btn btn-circle btn-primary shadow-lg"
                title="Scroll to bottom"
              >
                <ArrowDownIcon className="w-5 h-5" />
              </button>

              <button
                onClick={() => {
                  const nextCh = getNextChapter();
                  if (nextCh) {
                    router.push(`/chapters/${getChapterId(nextCh)}`);
                  }
                }}
                className="btn btn-circle btn-secondary shadow-lg"
                disabled={!getNextChapter()}
                title="Next chapter"
              >
                <ArrowRightIcon className="w-5 h-5" />
              </button>

              <button
                onClick={() => {
                  const prevCh = getPreviousChapter();
                  if (prevCh) {
                    router.push(`/chapters/${getChapterId(prevCh)}`);
                  }
                }}
                className="btn btn-circle btn-secondary shadow-lg"
                disabled={!getPreviousChapter()}
                title="Previous chapter"
              >
                <ArrowLeftIcon className="w-5 h-5" />
              </button>
            </div>

            {showChapterList && (
              <div className="fixed inset-0 bg-gradient-to-br from-dark-purple-950/80 to-purple-midnight-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-gradient-to-br from-purple-900/90 to-purple-800/90 backdrop-blur-md rounded-2xl border border-purple-500/30 w-full max-w-2xl max-h-[80vh] overflow-hidden shadow-2xl">
                  <div className="p-6 border-b border-purple-500/30 bg-gradient-to-r from-purple-800/50 to-purple-700/50">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-bold text-white">Chapter List</h3>
                      <button
                        onClick={toggleChapterList}
                        className="btn btn-ghost btn-sm text-purple-300 hover:text-white hover:bg-purple-500/20"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="max-h-96 overflow-y-auto p-6 bg-gradient-to-b from-purple-900/20 to-purple-800/20" ref={chapterListRef}>
                    {chapterList.map((chapter, index) => {
                      const chapterKey = getChapterId(chapter) || `chapter-${index}`;
                      const chapterIdForComparison = getChapterId(chapter);

                      return (
                        <div
                          key={chapterKey}
                          className={`p-4 rounded-xl mb-3 cursor-pointer transition-all duration-300 border ${chapterIdForComparison === chapterId
                            ? 'bg-gradient-to-r from-purple-600/60 to-purple-500/60 text-white border-purple-400/50 shadow-lg'
                            : isChapterRead(chapterIdForComparison)
                              ? 'bg-purple-800/30 text-purple-300/70 border-purple-700/30 hover:bg-purple-700/40'
                              : 'bg-purple-800/40 text-purple-200 border-purple-600/30 hover:bg-purple-700/50 hover:border-purple-500/50'
                            }`}
                          onClick={() => {
                            const targetChapterId = chapterIdForComparison;
                            handleChapterNavigation(targetChapterId);
                            setShowChapterList(false);
                          }}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium">
                              Chapter {chapter.chapter_number}
                              {chapter.title && `: ${chapter.title}`}
                            </span>
                            {isChapterRead(chapterIdForComparison) && (
                              <span className="badge badge-success badge-sm">Read</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Comments Section */}
            <div id="comments-section">
              <CommentsSection
                comments={comments}
                commentsLoading={commentsLoading}
                commentsError={commentsError}
                hasMoreComments={hasMoreComments}
                onLoadMoreComments={handleLoadMoreComments}
                onRefreshComments={refetchComments}
              />
            </div>
          </TouchGestures>
        </div>
      </div>
    </>
  );
}