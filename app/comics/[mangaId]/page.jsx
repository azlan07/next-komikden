'use client';

import { useRouter, useParams } from 'next/navigation';
import { ArrowLeftIcon, BookOpenIcon, ChevronRightIcon, StarIcon, ClockIcon, UserIcon, TagIcon, CalendarIcon, EyeIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon, BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid';
import { BookmarkIcon } from '@heroicons/react/24/outline';
import Navbar from '../../components/Navbar.jsx';
import useComicsData from '../../hooks/useComicsData.jsx';
import { useReadChapters } from '../../hooks/useReadChapters.jsx';
import { useBookmarks } from '../../hooks/useBookmarks.jsx';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import ErrorMessage from '../../components/ErrorMessage.jsx';
import ComicsPagination from '../../components/ComicsPagination.jsx';

export default function Comics() {
  const router = useRouter();
  const { mangaId } = useParams();
  const { user } = useAuth();
  
  // Comics Data Hook sesuai dokumentasi
  const {
    mangaInfo,
    chapters: chapterList,
    currentPage,
    totalPage,
    loading: mangaLoading,
    error: mangaError,
    handlePageChange,
    refetch
  } = useComicsData(mangaId);

  // Read Chapters Hook
  const {
    readChapters,
    markChapterAsRead,
    isChapterRead
  } = useReadChapters(mangaId);

  // Bookmarks Hook
  const { addBookmark, removeBookmark, isBookmarked } = useBookmarks();
  
  const bookmarked = isBookmarked(mangaId);

  const handleBookmarkToggle = async () => {
    if (!user) {
      alert('Silakan login terlebih dahulu');
      router.push('/login');
      return;
    }

    if (bookmarked) {
      const result = await removeBookmark(mangaId);
      if (!result.success) {
        alert(result.error || 'Gagal menghapus dari favorit');
      }
    } else {
      const result = await addBookmark({
        manga_id: mangaId,
        title: mangaInfo.title,
        cover_image_url: mangaInfo.cover_image_url,
        latest_chapter_number: mangaInfo.latest_chapter_number
      });
      if (!result.success) {
        alert(result.error || 'Gagal menambahkan ke favorit');
      }
    }
  };

  const handleChapterClick = (chapter) => {
    const chapterId = chapter.chapter_id || chapter.id;
    const chapterNumber = chapter.chapter_number || chapter.number;
    if (chapterId) {
      markChapterAsRead(chapterId, chapterNumber);
      router.push(`/chapters/${chapterId}`);
    }
  };

  const handleBackToHome = () => {
    router.push('/');
  };

  if (mangaLoading && !mangaInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-purple-950 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (mangaError && !mangaInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-purple-950 flex items-center justify-center">
        <ErrorMessage 
          message={mangaError} 
          onRetry={refetch}
        />
      </div>
    );
  }

  // Format helper functions
  const formatDate = (dateString) => {
    if (!dateString) return 'Tidak diketahui';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInMs = now - date;
      const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
      
      // Jika kurang dari 24 jam (23 jam 59 menit), tampilkan "X jam lalu"
      if (diffInHours < 24) {
        if (diffInHours < 1) {
          return 'Baru saja';
        }
        return `${diffInHours} jam lalu`;
      } else {
        // Jika 24 jam atau lebih, tampilkan tanggal dengan format Indonesia lengkap
        return date.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });
      }
    } catch {
      return 'Tidak diketahui';
    }
  };

  // Helper untuk badge NEW
  const isNewChapter = (dateString) => {
    if (!dateString) return false;
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInMs = now - date;
      const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
      return diffInHours < 23;
    } catch {
      return false;
    }
  };

  const formatStatus = (status) => {
    if (status === 1) return { text: 'Ongoing', class: 'bg-green-500/90 text-white border-green-400' };
    if (status === 2) return { text: 'Completed', class: 'bg-blue-500/90 text-white border-blue-400' };
    return { text: 'Unknown', class: 'bg-gray-500/90 text-white border-gray-400' };
  };

  const statusInfo = formatStatus(mangaInfo?.status);

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-purple-950">
      {/* Navbar */}
      <Navbar />

      {/* Back Button */}
      <div className="container mx-auto px-3 sm:px-4 pt-3 sm:pt-4">
        <button
          onClick={handleBackToHome}
          className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-purple-700/80 to-purple-600/80 hover:from-purple-600 hover:to-purple-500 text-white text-xs sm:text-sm font-medium rounded-lg sm:rounded-xl transition-all duration-300 shadow-md hover:shadow-lg border border-purple-500/20 backdrop-blur-sm"
        >
          <ArrowLeftIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span>Kembali</span>
        </button>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Manga Info Section - Sesuai dokumentasi untuk menampilkan seluruh info */}
        {mangaInfo && (
          <div className="bg-gradient-to-br from-gray-950/95 to-black/98 backdrop-blur-sm rounded-2xl p-4 sm:p-6 lg:p-8 border border-purple-500/30 shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cover Image */}
              <div className="lg:col-span-1">
                <div className="relative group">
                  <img 
                    src={mangaInfo.cover_image_url || '/placeholder-manga.jpg'}
                    alt={mangaInfo.title}
                    className="w-full max-w-sm mx-auto lg:max-w-full h-auto rounded-2xl shadow-2xl object-cover border border-purple-500/20 group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.src = '/placeholder-manga.jpg';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
              </div>

              {/* Manga Details */}
              <div className="lg:col-span-2 space-y-6">
                {/* Title and Basic Info */}
                <div>
                  <h1 className="text-3xl lg:text-4xl font-bold text-white mb-4 leading-tight">
                    {mangaInfo.title}
                  </h1>
                  
                  {/* Alternative Title */}
                  {mangaInfo.alternative_title && (
                    <p className="text-purple-300/80 text-lg mb-4 font-medium">
                      {mangaInfo.alternative_title}
                    </p>
                  )}
                  
                  {/* Status and Info Row */}
                  <div className="flex flex-wrap items-center gap-4 mb-6">
                    <div className={`badge ${statusInfo.class} badge-lg font-medium shadow-lg`}>
                      {statusInfo.text}
                    </div>
                    
                    {mangaInfo.user_rate && (
                      <div className="flex items-center gap-2 bg-yellow-500/20 border border-yellow-400/30 rounded-full px-3 py-1">
                        <StarSolidIcon className="w-4 h-4 text-yellow-400" />
                        <span className="text-yellow-300 font-medium">{mangaInfo.user_rate}</span>
                      </div>
                    )}
                    
                    {mangaInfo.views && (
                      <div className="flex items-center gap-2 text-purple-300/70">
                        <EyeIcon className="w-4 h-4" />
                        <span className="text-sm">{mangaInfo.views.toLocaleString()} views</span>
                      </div>
                    )}
                    
                    {/* Bookmark Button */}
                    <button
                      onClick={handleBookmarkToggle}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                        bookmarked
                          ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg'
                          : 'bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/30'
                      }`}
                      title={bookmarked ? 'Hapus dari favorit' : 'Tambah ke favorit'}
                    >
                      {bookmarked ? (
                        <>
                          <BookmarkSolidIcon className="w-5 h-5" />
                          <span className="hidden sm:inline">Favorit</span>
                        </>
                      ) : (
                        <>
                          <BookmarkIcon className="w-5 h-5" />
                          <span className="hidden sm:inline">Tambah Favorit</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Author */}
                  {mangaInfo.author && (
                    <div className="bg-black/40 rounded-lg p-3 sm:p-4 border border-purple-500/30">
                      <div className="flex items-center gap-3">
                        <UserIcon className="w-5 h-5 text-purple-400" />
                        <div>
                          <p className="text-purple-300/70 text-sm">Author</p>
                          <p className="text-purple-200 font-medium">{mangaInfo.author}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Release Date */}
                  {mangaInfo.release_date && (
                    <div className="bg-black/40 rounded-lg p-3 sm:p-4 border border-purple-500/30">
                      <div className="flex items-center gap-3">
                        <CalendarIcon className="w-5 h-5 text-purple-400" />
                        <div>
                          <p className="text-purple-300/70 text-sm">Release Date</p>
                          <p className="text-purple-200 font-medium">{formatDate(mangaInfo.release_date)}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Latest Chapter */}
                  {mangaInfo.latest_chapter_number && (
                    <div className="bg-black/40 rounded-lg p-3 sm:p-4 border border-purple-500/30">
                      <div className="flex items-center gap-3">
                        <BookOpenIcon className="w-5 h-5 text-purple-400" />
                        <div>
                          <p className="text-purple-300/70 text-sm">Latest Chapter</p>
                          <p className="text-purple-200 font-medium">Chapter {mangaInfo.latest_chapter_number}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Updated */}
                  {mangaInfo.updated_at && (
                    <div className="bg-black/40 rounded-lg p-3 sm:p-4 border border-purple-500/30">
                      <div className="flex items-center gap-3">
                        <ClockIcon className="w-5 h-5 text-purple-400" />
                        <div>
                          <p className="text-purple-300/70 text-sm">Last Updated</p>
                          <p className="text-purple-200 font-medium">{formatDate(mangaInfo.updated_at)}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Genres/Tags */}
                {mangaInfo.taxonomy && (
                  <div className="space-y-4">
                    {/* Type */}
                    {mangaInfo.taxonomy.Type && mangaInfo.taxonomy.Type.length > 0 && (
                      <div>
                        <p className="text-purple-300 font-medium mb-2 flex items-center gap-2">
                          <TagIcon className="w-4 h-4" />
                          Type:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {mangaInfo.taxonomy.Type.map((type, index) => (
                            <span key={index} className="badge bg-purple-600/30 text-purple-200 border-purple-500/30 hover:bg-purple-600/50 transition-colors">
                              {type.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Format */}
                    {mangaInfo.taxonomy.Format && mangaInfo.taxonomy.Format.length > 0 && (
                      <div>
                        <p className="text-purple-300 font-medium mb-2 flex items-center gap-2">
                          <TagIcon className="w-4 h-4" />
                          Format:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {mangaInfo.taxonomy.Format.map((format, index) => (
                            <span key={index} className="badge bg-purple-500/30 text-purple-200 border-purple-400/30 hover:bg-purple-500/50 transition-colors">
                              {format.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Genres */}
                    {mangaInfo.taxonomy.Genre && mangaInfo.taxonomy.Genre.length > 0 && (
                      <div>
                        <p className="text-purple-300 font-medium mb-2 flex items-center gap-2">
                          <TagIcon className="w-4 h-4" />
                          Genres:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {mangaInfo.taxonomy.Genre.map((genre, index) => (
                            <span key={index} className="badge bg-purple-700/30 text-purple-200 border-purple-600/30 hover:bg-purple-700/50 transition-colors">
                              {genre.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Description */}
                {mangaInfo.description && (
                  <div className="bg-black/40 rounded-lg p-4 sm:p-6 border border-purple-500/30">
                    <h3 className="text-lg font-semibold text-purple-300 mb-3">Synopsis</h3>
                    <div 
                      className="text-purple-200/80 leading-relaxed prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: mangaInfo.description }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Chapter List Section - Sesuai dokumentasi dengan ComicsPagination */}
        <div className="bg-gradient-to-br from-gray-950/95 to-black/98 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-purple-500/30 shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-black/60 to-gray-950/60 backdrop-blur-sm p-4 sm:p-6 border-b border-purple-500/30">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <BookOpenIcon className="h-6 w-6 text-purple-400" />
                <h2 className="text-2xl font-bold text-white">Chapter List</h2>
              </div>
              <div className="text-sm text-purple-200/60">
                Total: {chapterList?.length || 0} chapters
                {totalPage > 1 && (
                  <span className="ml-2 text-purple-300/70">
                    (Halaman {currentPage} dari {totalPage})
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Top Pagination */}
          {totalPage > 1 && (
            <div className="border-b border-purple-500/30 bg-black/20">
              <ComicsPagination
                currentPage={currentPage}
                totalPage={totalPage}
                onPageChange={handlePageChange}
                loading={mangaLoading}
                error={mangaError}
              />
            </div>
          )}

          {mangaLoading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : mangaError ? (
            <div className="text-center py-12">
              <ErrorMessage message={mangaError} onRetry={refetch} />
            </div>
          ) : chapterList && chapterList.length > 0 ? (
            <>
              <div className="divide-y divide-purple-500/20">
                {chapterList.map((chapter) => {
                  const chapterId = chapter.chapter_id || chapter.id;
                  const isRead = isChapterRead(chapterId);
                  
                  return (
                    <div
                      key={chapterId}
                      onClick={() => handleChapterClick(chapter)}
                      className={`flex items-center justify-between p-3 sm:p-4 cursor-pointer transition-all duration-200 hover:bg-purple-600/20 group ${
                        isRead 
                          ? 'bg-black/30 opacity-60' 
                          : 'hover:shadow-lg'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full transition-colors ${
                          isRead ? 'bg-green-500' : 'bg-purple-500 group-hover:bg-purple-400'
                        }`} />
                        <div>
                          <div className={`font-medium text-white transition-colors group-hover:text-purple-300 ${
                            isRead ? 'line-through opacity-60' : ''
                          }`}>
                            Chapter {chapter.chapter_number || 'N/A'}
                            {chapter.title && (
                              <span className="text-purple-200/70 ml-2 font-normal">
                                - {chapter.title}
                              </span>
                            )}
                          </div>
                          {chapter.release_date && (
                            <div className="text-sm text-purple-300/50 mt-1 flex items-center gap-2">
                              {formatDate(chapter.release_date)}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {isNewChapter(chapter.release_date) && (
                          <span className="px-2 py-0.5 rounded-full bg-pink-500/80 text-white text-[10px] font-bold tracking-wider animate-pulse border border-pink-300/60">NEW</span>
                        )}
                        {isRead && (
                          <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded-full border border-green-500/30">
                            Dibaca
                          </span>
                        )}
                        <ChevronRightIcon className="w-5 h-5 text-purple-400 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* ComicsPagination Component - Sesuai dokumentasi Replace Pattern */}
              <ComicsPagination
                currentPage={currentPage}
                totalPage={totalPage}
                onPageChange={handlePageChange}
                loading={mangaLoading}
                error={mangaError}
              />
            </>
          ) : (
            <div className="text-center py-12">
              <BookOpenIcon className="w-16 h-16 mx-auto mb-4 text-purple-400/30" />
              <h3 className="text-xl font-semibold mb-2 text-purple-300">Belum ada chapter</h3>
              <p className="text-purple-400/60">Manga ini belum memiliki chapter yang tersedia.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}