'use client';

import { useRouter, useParams } from 'next/navigation';
import useComicsData from '../../hooks/useComicsData';
import { useReadChapters } from '../../hooks/useReadChapters';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import Pagination from '../../components/Pagination';

/**
 * Comics.jsx - Halaman detail manga & daftar chapter
 * Implementasi Manga Detail Workflow sesuai dokumentasi baris 127-145:
 * 1. User clicks on manga card → Navigate to /comics/{mangaId} ✓
 * 2. Load manga info (useComicsData) ✓
 * 3. Display manga info + chapter grid ✓
 * 4. User interactions: Pagination & Click chapter ✓
 */
export default function Comics() {
  const router = useRouter();
  const { mangaId } = useParams();
  
  // Hook sesuai dokumentasi: Load manga info (useComicsData)
  const {
    mangaInfo,
    chapters,
    currentPage,
    totalPage,
    loading,
    error,
    handlePageChange,
    refetch
  } = useComicsData(mangaId);

  // Hook untuk tracking chapter yang dibaca
  const {
    readChapters,
    markChapterAsRead,
    isChapterRead
  } = useReadChapters(mangaId);

  /**
   * Handle chapter click navigation sesuai dokumentasi: Navigate to chapter reader
   */
  const handleChapterClick = (chapterId) => {
    console.log(`Comics Workflow: Click chapter ${chapterId} → Navigate to /chapters/${chapterId}`);
    
    // Validate chapterId before navigation
    if (!chapterId || chapterId === 'undefined') {
      console.error('Invalid chapterId:', chapterId);
      return;
    }
    
    markChapterAsRead(chapterId);
    router.push(`/chapters/${chapterId}`);
  };

  /**
   * Handle back to homepage
   */
  const handleBackToHome = () => {
    router.push('/');
  };

  if (loading && !mangaInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error && !mangaInfo) {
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
    <div className="min-h-screen bg-base-100">
      {/* Navigation Header */}
      <div className="bg-base-200 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <button
            onClick={handleBackToHome}
            className="btn btn-ghost btn-sm mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </button>
        </div>
      </div>

      {/* Manga Info Section */}
      {mangaInfo && (
        <div className="container mx-auto px-4 py-8">
          <div className="bg-base-200 rounded-lg p-6 shadow-lg mb-8">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Manga Cover */}
              <div className="flex-shrink-0">
                <img
                  src={mangaInfo.cover_image_url || '/placeholder-manga.jpg'}
                  alt={mangaInfo.title}
                  className="w-48 h-64 object-cover rounded-lg shadow-md"
                  onError={(e) => {
                    e.target.src = '/placeholder-manga.jpg';
                  }}
                />
              </div>

              {/* Manga Details */}
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-primary mb-4">
                  {mangaInfo.title}
                </h1>
                
                {mangaInfo.alternative_titles && (
                  <p className="text-lg text-base-content/70 mb-4">
                    {mangaInfo.alternative_titles}
                  </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {mangaInfo.authors && (
                    <div>
                      <span className="font-semibold">Author:</span> {mangaInfo.authors}
                    </div>
                  )}
                  {mangaInfo.status && (
                    <div>
                      <span className="font-semibold">Status:</span> 
                      <span className={`ml-2 badge ${
                        mangaInfo.status === 'ongoing' ? 'badge-success' : 'badge-warning'
                      }`}>
                        {mangaInfo.status}
                      </span>
                    </div>
                  )}
                  {mangaInfo.type && (
                    <div>
                      <span className="font-semibold">Type:</span> {mangaInfo.type}
                    </div>
                  )}
                  {mangaInfo.year && (
                    <div>
                      <span className="font-semibold">Year:</span> {mangaInfo.year}
                    </div>
                  )}
                </div>

                {/* Genres */}
                {mangaInfo.genres && mangaInfo.genres.length > 0 && (
                  <div className="mb-4">
                    <span className="font-semibold">Genres:</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {mangaInfo.genres.map((genre, index) => (
                        <span key={index} className="badge badge-outline">
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Synopsis */}
                {mangaInfo.synopsis && (
                  <div>
                    <span className="font-semibold">Synopsis:</span>
                    <p className="mt-2 text-base-content/80 leading-relaxed">
                      {mangaInfo.synopsis}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Chapters Section */}
          <div className="bg-base-200 rounded-lg p-6 shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Chapters</h2>
              <div className="text-sm text-base-content/70">
                Total: {chapters.length} chapters
              </div>
            </div>

            {loading && (
              <div className="flex justify-center py-8">
                <LoadingSpinner />
              </div>
            )}

            {error && (
              <ErrorMessage 
                message={error}
                onRetry={refetch}
              />
            )}

            {/* Chapter Grid */}
            {!loading && chapters.length > 0 && (
              <div className="space-y-2">
                {chapters.map((chapter, index) => {
                  // Handle different possible ID fields
                  const chapterId = chapter.id || chapter.chapter_id || chapter._id;
                  
                  return (
                    <div
                      key={chapterId || `chapter-${index}`}
                      className={`p-4 rounded-lg border transition-all duration-200 cursor-pointer hover:shadow-md ${
                        isChapterRead(chapterId)
                          ? 'bg-base-100/50 border-base-300 text-base-content/60'
                          : 'bg-base-100 border-base-300 hover:border-primary text-base-content'
                      }`}
                      onClick={() => chapterId && handleChapterClick(chapterId)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-semibold">
                            Chapter {chapter.chapter_number}
                            {chapter.title && `: ${chapter.title}`}
                          </h3>
                          {chapter.created_at && (
                            <p className="text-sm text-base-content/60 mt-1">
                              {new Date(chapter.created_at).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {isChapterRead(chapterId) && (
                            <span className="badge badge-success badge-sm">Read</span>
                          )}
                          <svg 
                            className="w-5 h-5 text-base-content/40" 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path 
                              strokeLinecap="round" 
                              strokeLinejoin="round" 
                              strokeWidth={2} 
                              d="M9 5l7 7-7 7" 
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* No Chapters Message */}
            {!loading && chapters.length === 0 && (
              <div className="text-center py-8 text-base-content/60">
                No chapters available for this manga.
              </div>
            )}

            {/* Pagination */}
            {totalPage > 1 && (
              <div className="mt-8">
                <Pagination
                  currentPage={currentPage}
                  totalPage={totalPage}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}