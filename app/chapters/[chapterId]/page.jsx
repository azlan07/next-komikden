'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, ArrowDownIcon, Bars3Icon, ArrowDownTrayIcon, DocumentCheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import Navbar from '../../components/Navbar.jsx';
import { useChapterData } from '../../hooks/useChapterData.jsx';
import { useReadChapters } from '../../hooks/useReadChapters.jsx';
import { useComments } from '../../hooks/useComments.jsx';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import ErrorMessage from '../../components/ErrorMessage.jsx';
import BackButton from '../../components/BackButton.jsx';
import { downloadChapterToPDF } from '../../utils/pdfDownloader.js';
import { useDownloads } from '../../hooks/useDownloads.jsx';

const CommentsSection = lazy(() => import('../../components/CommentsSection.jsx'));
const MobileChapterReader = lazy(() => import('../../components/MobileChapterReader.jsx'));
const ChapterImageViewer = lazy(() => import('../../components/ChapterImageViewer.jsx'));
const TouchGestures = lazy(() => import('../../components/TouchGestures.jsx'));

export default function Chapters() {
  const router = useRouter();
  const { chapterId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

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
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-brutal-cyan flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error && !chapterData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-brutal-cyan flex items-center justify-center">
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
          <div className="fixed inset-0 bg-brutal-dark/80 z-[60] flex items-end justify-center p-0 sm:p-4">
            <div className="w-full bg-white border-t-8 border-brutal-dark flex flex-col max-h-[75vh] shadow-[0_-10px_0_rgba(0,0,0,1)]">
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 bg-brutal-lime border-b-4 border-brutal-dark">
                <h3 className="text-2xl font-black text-brutal-dark uppercase tracking-tight">DAFTAR CHAPTER</h3>
                <button 
                  onClick={toggleChapterList} 
                  className="p-1 bg-white border-4 border-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)] hover:bg-brutal-pink transition-all active:translate-y-0.5 active:translate-x-0.5 active:shadow-none"
                >
                  <XMarkIcon className="w-6 h-6 stroke-3 text-brutal-dark" />
                </button>
              </div>

              {/* Modal Body / Chapter List */}
              <div className="overflow-y-auto divide-y-4 divide-brutal-dark bg-white" style={{ maxHeight: 'calc(75vh - 68px)' }}>
                {chapterList.map((chapter, index) => {
                  const chapterKey = getChapterId(chapter) || `chapter-${index}`;
                  const chapterIdCmp = getChapterId(chapter);
                  const isCurrent = chapterIdCmp === chapterId;
                  const isRead = isChapterRead(chapterIdCmp);

                  return (
                    <div
                      key={chapterKey}
                      className={`flex items-center justify-between px-6 py-4 cursor-pointer transition-all duration-150 ${
                        isCurrent
                          ? 'bg-brutal-cyan text-brutal-dark font-black'
                          : isRead
                            ? 'bg-brutal-gray text-brutal-dark/60 opacity-80'
                            : 'bg-white text-brutal-dark hover:bg-brutal-pink'
                      }`}
                      onClick={() => {
                        handleChapterNavigation(chapterIdCmp);
                        setShowChapterList(false);
                      }}
                    >
                      <span className={`text-base font-bold font-mono uppercase ${
                        isCurrent ? 'font-black' : ''
                      } ${
                        isRead ? 'line-through' : ''
                      }`}>
                        CHAPTER {chapter.chapter_number}
                        {chapter.title && ` - ${chapter.title}`}
                      </span>

                      <div className="flex items-center gap-2">
                        {isCurrent && (
                          <span className="px-2 py-0.5 bg-brutal-dark text-brutal-cyan text-[10px] font-black uppercase border-2 border-brutal-dark">
                            BACAING
                          </span>
                        )}
                        {isRead && !isCurrent && (
                          <span className="px-2 py-0.5 bg-brutal-dark text-brutal-lime text-[10px] font-black uppercase border-2 border-brutal-dark">
                            DIBACA
                          </span>
                        )}
                      </div>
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
      <div className="hidden md:block min-h-screen bg-brutal-bg">
        {/* Navbar */}
        <Navbar />

        <div className="min-h-screen bg-brutal-bg text-brutal-dark">
          <TouchGestures
            onPrevChapter={() => handleChapterNavigation(getChapterId(previousChapter))}
            onNextChapter={() => handleChapterNavigation(getChapterId(nextChapter))}
          >
            {/* Header with manga and chapter info */}
            {mangaInfo && chapterData && (
              <div className="bg-white shadow-[0_8px_0_rgba(0,0,0,1)] sticky top-0 z-40 border-b-8 border-brutal-dark">
                <div className="container mx-auto px-4 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-6 min-w-0 flex-1">
                      <BackButton onClick={handleBackToManga} />
                      <div className="min-w-0 flex-1 border-l-4 border-brutal-dark pl-4">
                        <h1 className="text-xl font-black text-brutal-dark uppercase truncate">
                          {mangaInfo.title}
                        </h1>
                        <p className="text-lg font-mono font-bold text-brutal-dark bg-brutal-lime inline-block px-2 border-2 border-brutal-dark mt-1">
                          CHAPTER {chapterData.chapter_number}
                          {chapterData.title && ` : ${chapterData.title}`}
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
                            showToast('CHAPTER BERHASIL DIUNDUH!', 'success');
                            setTimeout(() => setDownloadSuccess(false), 3000);
                          } catch (err) {
                            showToast('GAGAL MENGUNDUH CHAPTER', 'error');
                          } finally {
                            setDownloading(false);
                            setDownloadProgress(0);
                          }
                        }}
                        disabled={downloaded}
                        className={`flex items-center justify-center px-4 py-2 font-black uppercase border-4 border-brutal-dark transition-all ${
                          downloaded 
                            ? 'bg-brutal-gray text-brutal-dark cursor-not-allowed opacity-50' 
                            : 'bg-white text-brutal-dark hover:bg-brutal-cyan hover:translate-y-1 hover:translate-x-1 hover:shadow-none shadow-[4px_4px_0_rgba(0,0,0,1)]'
                        }`}
                        title={downloaded ? "SUDAH DIUNDUH" : "UNDUH PDF"}
                      >
                        {downloading ? (
                          <div className="radial-progress text-brutal-dark mr-2" style={{"--value":downloadProgress, "--size": "1.2rem", "--thickness": "2px"}} role="progressbar"><span className="text-[7px]">{downloadProgress}%</span></div>
                        ) : downloadSuccess || downloaded ? (
                          <DocumentCheckIcon className="w-5 h-5 mr-2 stroke-2" />
                        ) : (
                          <ArrowDownTrayIcon className="w-5 h-5 mr-2 stroke-2" />
                        )}
                        <span className="hidden sm:inline">UNDUH</span>
                      </button>

                      <button
                        onClick={toggleChapterList}
                        className="flex items-center justify-center px-4 py-2 bg-brutal-pink text-brutal-dark font-black uppercase border-4 border-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all flex-shrink-0"
                      >
                        <svg className="w-5 h-5 mr-2 stroke-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                        <span className="hidden sm:inline">CHAPTERS</span>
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
              <div className="bg-white border-y-8 border-brutal-dark shadow-[0_-8px_0_rgba(0,0,0,1)] py-8 mt-12">
                <div className="container mx-auto px-4">
                  <div className="flex justify-between items-center gap-4">
                    <button
                      onClick={() => {
                        const prevId = getChapterId(previousChapter);
                        if (prevId) handleChapterNavigation(prevId);
                      }}
                      disabled={!previousChapter}
                      className={`flex-1 flex items-center justify-center py-4 px-6 font-black text-xl uppercase border-4 border-brutal-dark transition-all ${
                        previousChapter 
                          ? 'bg-brutal-lime text-brutal-dark shadow-[8px_8px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none cursor-pointer' 
                          : 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50 shadow-none'
                      }`}
                    >
                      <ArrowLeftIcon className="w-6 h-6 mr-3 stroke-2" />
                      {previousChapter ? `CHAPTER ${previousChapter.chapter_number}` : 'NO PREVIOUS'}
                    </button>

                    <button
                      onClick={() => {
                        const nextId = getChapterId(nextChapter);
                        if (nextId) handleChapterNavigation(nextId);
                      }}
                      disabled={!nextChapter}
                      className={`flex-1 flex items-center justify-center py-4 px-6 font-black text-xl uppercase border-4 border-brutal-dark transition-all ${
                        nextChapter 
                          ? 'bg-brutal-cyan text-brutal-dark shadow-[8px_8px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none cursor-pointer' 
                          : 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50 shadow-none'
                      }`}
                    >
                      {nextChapter ? `CHAPTER ${nextChapter.chapter_number}` : 'NO NEXT'}
                      <ArrowRightIcon className="w-6 h-6 ml-3 stroke-2" />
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
                  className="w-14 h-14 bg-brutal-lime border-4 border-brutal-dark text-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all flex items-center justify-center"
                  title="BACK TO COMICS"
                >
                  <ArrowLeftIcon className="w-6 h-6 stroke-2" />
                </button>
              </div>
            )}

            {/* Floating Chapter List Button - Show when header is hidden */}
            {!isHeaderVisible && (
              <div className="fixed bottom-6 left-6 z-40">
                <button
                  onClick={toggleChapterList}
                  className="w-14 h-14 bg-brutal-pink border-4 border-brutal-dark text-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all flex items-center justify-center"
                  title="CHAPTER LIST"
                >
                  <Bars3Icon className="w-6 h-6 stroke-2" />
                </button>
              </div>
            )}

            <div className="fixed bottom-6 right-6 flex flex-col gap-4 z-40">
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="w-14 h-14 bg-white border-4 border-brutal-dark text-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] hover:bg-brutal-lime hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all flex items-center justify-center"
                title="SCROLL TO TOP"
              >
                <ArrowUpIcon className="w-6 h-6 stroke-2" />
              </button>

              <button
                onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
                className="w-14 h-14 bg-white border-4 border-brutal-dark text-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] hover:bg-brutal-pink hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all flex items-center justify-center"
                title="SCROLL TO BOTTOM"
              >
                <ArrowDownIcon className="w-6 h-6 stroke-2" />
              </button>

              <button
                onClick={() => {
                  const nextCh = getNextChapter();
                  if (nextCh) {
                    router.push(`/chapters/${getChapterId(nextCh)}`);
                  }
                }}
                className={`w-14 h-14 flex items-center justify-center border-4 border-brutal-dark transition-all ${
                  getNextChapter() 
                    ? 'bg-brutal-cyan text-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none' 
                    : 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50'
                }`}
                disabled={!getNextChapter()}
                title="NEXT CHAPTER"
              >
                <ArrowRightIcon className="w-6 h-6 stroke-2" />
              </button>

              <button
                onClick={() => {
                  const prevCh = getPreviousChapter();
                  if (prevCh) {
                    router.push(`/chapters/${getChapterId(prevCh)}`);
                  }
                }}
                className={`w-14 h-14 flex items-center justify-center border-4 border-brutal-dark transition-all ${
                  getPreviousChapter() 
                    ? 'bg-brutal-cyan text-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none' 
                    : 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50'
                }`}
                disabled={!getPreviousChapter()}
                title="PREVIOUS CHAPTER"
              >
                <ArrowLeftIcon className="w-6 h-6 stroke-2" />
              </button>
            </div>

            {showChapterList && (
              <div className="fixed inset-0 bg-brutal-bg/95 z-50 flex items-center justify-center p-4">
                <div className="bg-white border-8 border-brutal-dark w-full max-w-2xl max-h-[85vh] overflow-hidden shadow-[16px_16px_0_rgba(0,0,0,1)] flex flex-col">
                  <div className="p-6 border-b-8 border-brutal-dark bg-brutal-lime">
                    <div className="flex justify-between items-center">
                      <h3 className="text-3xl font-black text-brutal-dark uppercase">CHAPTER LIST</h3>
                      <button
                        onClick={toggleChapterList}
                        className="p-2 bg-white border-4 border-brutal-dark hover:bg-brutal-pink transition-colors shadow-[4px_4px_0_rgba(0,0,0,1)] active:translate-y-1 active:translate-x-1 active:shadow-none"
                      >
                        <XMarkIcon className="w-8 h-8 stroke-2 text-brutal-dark" />
                      </button>
                    </div>
                  </div>

                  <div className="overflow-y-auto p-6 bg-white" ref={chapterListRef}>
                    {chapterList.map((chapter, index) => {
                      const chapterKey = getChapterId(chapter) || `chapter-${index}`;
                      const chapterIdForComparison = getChapterId(chapter);

                      return (
                        <div
                          key={chapterKey}
                          className={`p-4 mb-4 cursor-pointer transition-all duration-200 border-4 border-brutal-dark ${chapterIdForComparison === chapterId
                            ? 'bg-brutal-cyan text-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] translate-y-[-2px] translate-x-[-2px]'
                            : isChapterRead(chapterIdForComparison)
                              ? 'bg-brutal-gray text-brutal-dark opacity-70 hover:opacity-100 hover:bg-white'
                              : 'bg-white text-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] hover:bg-brutal-pink hover:translate-y-1 hover:translate-x-1 hover:shadow-none'
                            }`}
                          onClick={() => {
                            const targetChapterId = chapterIdForComparison;
                            handleChapterNavigation(targetChapterId);
                            setShowChapterList(false);
                          }}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-black text-lg uppercase">
                              CHAPTER {chapter.chapter_number}
                              {chapter.title && ` : ${chapter.title}`}
                            </span>
                            {isChapterRead(chapterIdForComparison) && (
                              <span className="px-3 py-1 bg-brutal-dark text-brutal-lime font-black text-xs uppercase border-2 border-brutal-dark">
                                READ
                              </span>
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
            <div id="comments-section" className="border-t-8 border-brutal-dark bg-white py-12">
              <div className="container mx-auto px-4">
                <CommentsSection
                  comments={comments}
                  commentsLoading={commentsLoading}
                  commentsError={commentsError}
                  hasMoreComments={hasMoreComments}
                  onLoadMoreComments={handleLoadMoreComments}
                  onRefreshComments={refetchComments}
                />
              </div>
            </div>
          </TouchGestures>
        </div>
      </div>
    </>
  );
}