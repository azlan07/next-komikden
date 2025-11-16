'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { useChapterData, useComments, useReadChapters } from '../../hooks/useChapterData';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import ChapterImageViewer from '../../components/ChapterImageViewer';
import TouchGestures from '../../components/TouchGestures';

/**
 * Chapters.jsx - Reader chapter dengan gambar dan navigasi
 * Sesuai dokumentasi routing: /chapters/:chapterId
 */
export default function Chapters() {
  const router = useRouter();
  const { chapterId } = useParams();
  
  const [showChapterList, setShowChapterList] = useState(false);
  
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

  const {
    comments,
    currentCommentPage,
    hasMoreComments,
    commentsLoading,
    commentsError,
    loadMoreComments,
    refetchComments
  } = useComments(chapterId);

  const {
    markChapterAsRead,
    isChapterRead
  } = useReadChapters(mangaInfo?.id);

  /**
   * Mark chapter as read when component mounts
   */
  useEffect(() => {
    if (chapterId && mangaInfo?.id) {
      markChapterAsRead(chapterId);
    }
  }, [chapterId, mangaInfo?.id, markChapterAsRead]);

  /**
   * Handle navigation to other chapters
   */
  const handleChapterNavigation = (targetChapterId) => {
    if (targetChapterId) {
      router.push(`/chapters/${targetChapterId}`);
    }
  };

  /**
   * Handle back to manga detail
   */
  const handleBackToManga = () => {
    if (mangaInfo?.id) {
      router.push(`/comics/${mangaInfo.id}`);
    } else {
      router.push('/');
    }
  };

  /**
   * Handle chapter list toggle
   */
  const toggleChapterList = () => {
    setShowChapterList(!showChapterList);
  };

  /**
   * Handle chapter list toggle
   */

  /**
   * Get next and previous chapters for navigation
   */
  const nextChapter = getNextChapter();
  const previousChapter = getPreviousChapter();

  if (loading && !chapterData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error && !chapterData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <ErrorMessage 
          message={error} 
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <TouchGestures 
        onPrevChapter={() => handleChapterNavigation(previousChapter?.id || previousChapter?.chapter_id || previousChapter?._id)}
        onNextChapter={() => handleChapterNavigation(nextChapter?.id || nextChapter?.chapter_id || nextChapter?._id)}
      >
      {/* Header with manga and chapter info */}
      {mangaInfo && chapterData && (
        <div className="bg-base-900 shadow-lg sticky top-0 z-40">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleBackToManga}
                  className="btn btn-ghost btn-sm text-white"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back
                </button>
                <div>
                  <h1 className="text-lg font-bold truncate max-w-md">
                    {mangaInfo.title}
                  </h1>
                  <p className="text-sm text-gray-400">
                    Chapter {chapterData.chapter_number}
                    {chapterData.title && `: ${chapterData.title}`}
                  </p>
                </div>
              </div>
              
              <button
                onClick={toggleChapterList}
                className="btn btn-ghost btn-sm text-white"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                Chapters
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
        <div className="bg-base-900 py-6">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center">
              <button
                onClick={() => handleChapterNavigation(previousChapter?.id)}
                disabled={!previousChapter}
                className={`btn ${previousChapter ? 'btn-primary' : 'btn-disabled'}`}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                {previousChapter ? `Chapter ${previousChapter.chapter_number}` : 'No Previous'}
              </button>
              
              <button
                onClick={() => handleChapterNavigation(nextChapter?.id)}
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

      {/* Comments Section */}
      <div className="bg-base-900 py-8">
        <div className="container mx-auto px-4">
          <h3 className="text-xl font-bold mb-6 text-white">Comments</h3>
          
          {commentsError && (
            <ErrorMessage 
              message={commentsError}
              onRetry={refetchComments}
            />
          )}
          
          {comments.length > 0 && (
            <div className="space-y-4 mb-6">
              {comments.map((comment, index) => (
                <div key={index} className="bg-base-800 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-sm font-bold">
                      {comment.author?.charAt(0) || 'A'}
                    </div>
                    <div>
                      <p className="font-semibold text-white">{comment.author || 'Anonymous'}</p>
                      <p className="text-xs text-gray-400">
                        {comment.created_at && new Date(comment.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <p className="text-gray-200">{comment.content}</p>
                </div>
              ))}
            </div>
          )}
          
          {hasMoreComments && (
            <div className="text-center">
              <button
                onClick={loadMoreComments}
                disabled={commentsLoading}
                className="btn btn-outline btn-sm text-white"
              >
                {commentsLoading ? <LoadingSpinner size="sm" /> : 'Load More Comments'}
              </button>
            </div>
          )}
          
          {comments.length === 0 && !commentsLoading && (
            <p className="text-center text-gray-400 py-8">
              No comments available for this chapter.
            </p>
          )}
        </div>
      </div>

      {/* Floating Navigation Buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-30">
        <button
          onClick={toggleChapterList}
          className="btn btn-circle btn-primary shadow-lg"
          title="Chapter List"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        
        {previousChapter && (
          <button
            onClick={() => handleChapterNavigation(previousChapter.id)}
            className="btn btn-circle btn-secondary shadow-lg"
            title="Previous Chapter"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}
        
        {nextChapter && (
          <button
            onClick={() => handleChapterNavigation(nextChapter.id)}
            className="btn btn-circle btn-secondary shadow-lg"
            title="Next Chapter"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>

      {/* Chapter List Modal */}
      {showChapterList && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-base-800 rounded-lg w-full max-w-2xl max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b border-base-700">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-white">Chapter List</h3>
                <button
                  onClick={toggleChapterList}
                  className="btn btn-ghost btn-sm text-white"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="max-h-96 overflow-y-auto p-4" ref={chapterListRef}>
              {chapterList.map((chapter, index) => {
                const chapterKey = chapter.id || chapter.chapter_id || chapter._id || `chapter-${index}`;
                const chapterIdForComparison = chapter.id || chapter.chapter_id || chapter._id;
                
                return (
                  <div
                    key={chapterKey}
                    className={`p-3 rounded-lg mb-2 cursor-pointer transition-colors ${
                      chapterIdForComparison === chapterId
                        ? 'bg-primary text-primary-content'
                        : isChapterRead(chapterIdForComparison)
                        ? 'bg-base-700 text-gray-400 hover:bg-base-600'
                        : 'bg-base-700 text-white hover:bg-base-600'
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
      </TouchGestures>
    </div>
  );
}