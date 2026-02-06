'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, ArrowDownIcon, Bars3Icon } from '@heroicons/react/24/outline';
import Navbar from '../../components/Navbar.jsx';
import { useChapterData, useReadChapters } from '../../hooks/useChapterData.jsx';
import { useComments } from '../../hooks/useComments.jsx';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import ErrorMessage from '../../components/ErrorMessage.jsx';
import ChapterImageViewer from '../../components/ChapterImageViewer.jsx';
import TouchGestures from '../../components/TouchGestures.jsx';
import CommentsSection from '../../components/CommentsSection.jsx';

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

  const handleChapterNavigation = (targetChapterId) => {
    if (targetChapterId) {
      router.push(`/chapters/${targetChapterId}`);
    }
  };

  const handleBackToManga = () => {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-purple-950">
      {/* Navbar */}
      <Navbar />

      <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-purple-950 text-white">
        <TouchGestures
          onPrevChapter={() => handleChapterNavigation(previousChapter?.id || previousChapter?.chapter_id || previousChapter?._id)}
          onNextChapter={() => handleChapterNavigation(nextChapter?.id || nextChapter?.chapter_id || nextChapter?._id)}
        >
          {/* Header with manga and chapter info */}
          {mangaInfo && chapterData && (
            <div className="bg-gradient-to-r from-black/80 to-gray-950/80 backdrop-blur-sm shadow-lg sticky top-0 z-40 border-b border-purple-500/30">
              <div className="container mx-auto px-4 py-3 sm:py-4">
                <div className="flex items-start sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <button
                      onClick={handleBackToManga}
                      className="btn btn-ghost btn-sm text-white flex-shrink-0 mt-1 sm:mt-0"
                    >
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      <span className="hidden sm:inline">Back</span>
                    </button>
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
                      const prevId = previousChapter?.id || previousChapter?.chapter_id || previousChapter?._id;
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
                      const nextId = nextChapter?.id || nextChapter?.chapter_id || nextChapter?._id;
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
                  router.push(`/chapters/${nextCh.id || nextCh.chapter_id || nextCh._id}`);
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
                  router.push(`/chapters/${prevCh.id || prevCh.chapter_id || prevCh._id}`);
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
                    const chapterKey = chapter.id || chapter.chapter_id || chapter._id || `chapter-${index}`;
                    const chapterIdForComparison = chapter.id || chapter.chapter_id || chapter._id;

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
          <CommentsSection
            comments={comments}
            commentsLoading={commentsLoading}
            commentsError={commentsError}
            hasMoreComments={hasMoreComments}
            onLoadMoreComments={handleLoadMoreComments}
            onRefreshComments={refetchComments}
          />
        </TouchGestures>
      </div>
    </div>
  );
}