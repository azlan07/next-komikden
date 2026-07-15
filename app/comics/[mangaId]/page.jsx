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
import { useToast } from '../../contexts/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import ErrorMessage from '../../components/ErrorMessage.jsx';
import DownloadChapterButton from '../../components/DownloadChapterButton.jsx';
import BackButton from '../../components/BackButton.jsx';
import ComicsPagination from '../../components/ComicsPagination.jsx';
import DOMPurify from 'isomorphic-dompurify';

export default function Comics() {
  const router = useRouter();
  const { mangaId } = useParams();
  const { user } = useAuth();
  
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

  const {
    readChapters,
    markChapterAsRead,
    isChapterRead
  } = useReadChapters(mangaId);

  const { addBookmark, removeBookmark, isBookmarked } = useBookmarks();
  const { showToast } = useToast();
  
  const bookmarked = isBookmarked(mangaId);

  const handleBookmarkToggle = async () => {
    if (!user) {
      showToast('SILAKAN LOGIN TERLEBIH DAHULU', 'warning');
      router.push('/login');
      return;
    }

    if (bookmarked) {
      const result = await removeBookmark(mangaId);
      if (!result.success) {
        showToast(result.error || 'GAGAL MENGHAPUS DARI FAVORIT', 'error');
      } else {
        showToast('BERHASIL DIHAPUS DARI FAVORIT', 'success');
      }
    } else {
      const result = await addBookmark({
        manga_id: mangaId,
        title: mangaInfo.title,
        cover_image_url: mangaInfo.cover_image_url,
        latest_chapter_number: mangaInfo.latest_chapter_number
      });
      if (!result.success) {
        showToast(result.error || 'GAGAL MENAMBAHKAN KE FAVORIT', 'error');
      } else {
        showToast('BERHASIL DITAMBAHKAN KE FAVORIT', 'success');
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
      <div className="min-h-screen bg-brutal-bg flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (mangaError && !mangaInfo) {
    return (
      <div className="min-h-screen bg-brutal-bg flex items-center justify-center">
        <ErrorMessage 
          error={mangaError} 
          onRetry={refetch}
        />
      </div>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'TIDAK DIKETAHUI';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInMs = now - date;
      const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
      
      if (diffInHours < 24) {
        if (diffInHours < 1) {
          return 'BARU SAJA';
        }
        return `${diffInHours} JAM LALU`;
      } else {
        return date.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }).toUpperCase();
      }
    } catch {
      return 'TIDAK DIKETAHUI';
    }
  };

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
    if (status === 1) return { text: 'ONGOING', class: 'bg-brutal-lime text-brutal-dark' };
    if (status === 2) return { text: 'COMPLETED', class: 'bg-brutal-cyan text-brutal-dark' };
    return { text: 'UNKNOWN', class: 'bg-white text-brutal-dark' };
  };

  const statusInfo = formatStatus(mangaInfo?.status);

  return (
    <div className="min-h-screen bg-brutal-bg pb-20">
      <Navbar />

      <div className="container mx-auto px-4 pt-6 mb-8">
        <BackButton onClick={handleBackToHome} />
      </div>

      <div className="container mx-auto px-4 space-y-12">
        {mangaInfo && (
          <div className="bg-white border-8 border-brutal-dark p-6 sm:p-10 shadow-brutal">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              {/* Cover Image */}
              <div className="lg:col-span-1">
                <div className="border-8 border-brutal-dark shadow-brutal-sm bg-brutal-lime p-2">
                  <img 
                    src={mangaInfo.cover_image_url || '/placeholder-manga.jpg'}
                    alt={mangaInfo.title}
                    className="w-full h-auto object-cover border-4 border-brutal-dark filter contrast-125"
                    onError={(e) => {
                      e.target.src = '/placeholder-manga.jpg';
                    }}
                  />
                </div>
              </div>

              {/* Manga Details */}
              <div className="lg:col-span-2 space-y-8">
                {/* Title and Basic Info */}
                <div>
                  <h1 className="text-4xl sm:text-6xl font-black text-brutal-dark uppercase tracking-tighter mb-4" style={{ textShadow: '2px 2px 0 #fff' }}>
                    {mangaInfo.title}
                  </h1>
                  
                  {mangaInfo.alternative_title && (
                    <p className="text-xl sm:text-2xl font-bold font-mono text-brutal-dark bg-brutal-pink inline-block px-3 py-1 border-4 border-brutal-dark shadow-brutal-sm mb-6">
                      {mangaInfo.alternative_title}
                    </p>
                  )}
                  
                  <div className="flex flex-wrap items-center gap-4 mb-6 font-mono font-bold">
                    <div className={`${statusInfo.class} border-4 border-brutal-dark px-4 py-2 shadow-brutal-sm text-lg uppercase`}>
                      {statusInfo.text}
                    </div>
                    
                    {mangaInfo.user_rate && (
                      <div className="flex items-center gap-2 bg-white border-4 border-brutal-dark shadow-brutal-sm px-4 py-2 text-lg">
                        <StarSolidIcon className="w-6 h-6 text-brutal-dark" />
                        <span className="text-brutal-dark">{mangaInfo.user_rate}</span>
                      </div>
                    )}
                    
                    {mangaInfo.views && (
                      <div className="flex items-center gap-2 bg-white border-4 border-brutal-dark shadow-brutal-sm px-4 py-2 text-lg">
                        <EyeIcon className="w-6 h-6 stroke-2" />
                        <span>{mangaInfo.views.toLocaleString()} VIEWS</span>
                      </div>
                    )}
                    
                    <button
                      onClick={handleBookmarkToggle}
                      className={`flex items-center gap-2 px-6 py-2 font-black uppercase text-lg border-4 border-brutal-dark transition-all hover:translate-y-1 hover:translate-x-1 hover:shadow-none ${
                        bookmarked
                          ? 'bg-brutal-pink text-white shadow-brutal-sm'
                          : 'bg-white text-brutal-dark shadow-brutal-sm hover:bg-brutal-pink hover:text-white'
                      }`}
                    >
                      {bookmarked ? (
                        <>
                          <BookmarkSolidIcon className="w-6 h-6" />
                          <span className="hidden sm:inline">FAVORIT</span>
                        </>
                      ) : (
                        <>
                          <BookmarkIcon className="w-6 h-6 stroke-2" />
                          <span className="hidden sm:inline">TAMBAH FAVORIT</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {mangaInfo.author && (
                    <div className="bg-brutal-cyan border-4 border-brutal-dark p-4 shadow-brutal-sm flex items-center gap-4">
                      <UserIcon className="w-8 h-8 stroke-2 text-brutal-dark" />
                      <div>
                        <p className="text-brutal-dark font-black text-sm uppercase">AUTHOR</p>
                        <p className="text-brutal-dark font-mono font-bold text-lg leading-tight uppercase">{mangaInfo.author}</p>
                      </div>
                    </div>
                  )}

                  {mangaInfo.release_date && (
                    <div className="bg-white border-4 border-brutal-dark p-4 shadow-brutal-sm flex items-center gap-4">
                      <CalendarIcon className="w-8 h-8 stroke-2 text-brutal-dark" />
                      <div>
                        <p className="text-brutal-dark font-black text-sm uppercase">RELEASE DATE</p>
                        <p className="text-brutal-dark font-mono font-bold text-lg leading-tight uppercase">{formatDate(mangaInfo.release_date)}</p>
                      </div>
                    </div>
                  )}

                  {mangaInfo.latest_chapter_number && (
                    <div className="bg-brutal-lime border-4 border-brutal-dark p-4 shadow-brutal-sm flex items-center gap-4">
                      <BookOpenIcon className="w-8 h-8 stroke-2 text-brutal-dark" />
                      <div>
                        <p className="text-brutal-dark font-black text-sm uppercase">LATEST CHAPTER</p>
                        <p className="text-brutal-dark font-mono font-bold text-lg leading-tight uppercase">CHAPTER {mangaInfo.latest_chapter_number}</p>
                      </div>
                    </div>
                  )}

                  {mangaInfo.updated_at && (
                    <div className="bg-white border-4 border-brutal-dark p-4 shadow-brutal-sm flex items-center gap-4">
                      <ClockIcon className="w-8 h-8 stroke-2 text-brutal-dark" />
                      <div>
                        <p className="text-brutal-dark font-black text-sm uppercase">LAST UPDATED</p>
                        <p className="text-brutal-dark font-mono font-bold text-lg leading-tight uppercase">{formatDate(mangaInfo.updated_at)}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Genres/Tags */}
                {mangaInfo.taxonomy && (
                  <div className="space-y-6">
                    {mangaInfo.taxonomy.Type && mangaInfo.taxonomy.Type.length > 0 && (
                      <div>
                        <p className="text-brutal-dark font-black text-xl mb-3 flex items-center gap-2 uppercase">
                          <TagIcon className="w-6 h-6 stroke-2" />
                          TYPE
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {mangaInfo.taxonomy.Type.map((type, index) => (
                            <span key={index} className="px-3 py-1 bg-white border-4 border-brutal-dark text-brutal-dark font-bold font-mono uppercase shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                              {type.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {mangaInfo.taxonomy.Format && mangaInfo.taxonomy.Format.length > 0 && (
                      <div>
                        <p className="text-brutal-dark font-black text-xl mb-3 flex items-center gap-2 uppercase">
                          <TagIcon className="w-6 h-6 stroke-2" />
                          FORMAT
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {mangaInfo.taxonomy.Format.map((format, index) => (
                            <span key={index} className="px-3 py-1 bg-white border-4 border-brutal-dark text-brutal-dark font-bold font-mono uppercase shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                              {format.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {mangaInfo.taxonomy.Genre && mangaInfo.taxonomy.Genre.length > 0 && (
                      <div>
                        <p className="text-brutal-dark font-black text-xl mb-3 flex items-center gap-2 uppercase">
                          <TagIcon className="w-6 h-6 stroke-2" />
                          GENRES
                        </p>
                        <div className="flex flex-wrap gap-3">
                          {mangaInfo.taxonomy.Genre.map((genre, index) => (
                            <span key={index} className="px-4 py-2 bg-brutal-pink border-4 border-brutal-dark text-brutal-dark font-black uppercase shadow-brutal-sm hover:bg-white cursor-crosshair transition-colors">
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
                  <div className="bg-brutal-dark border-4 border-brutal-dark p-6 shadow-brutal">
                    <h3 className="text-2xl font-black text-brutal-lime mb-4 uppercase">SYNOPSIS</h3>
                    <div 
                      className="text-white font-mono font-bold leading-relaxed prose prose-sm max-w-none prose-invert"
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(mangaInfo.description) }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Chapter List Section */}
        <div className="bg-white border-8 border-brutal-dark shadow-brutal">
          <div className="bg-brutal-lime p-6 border-b-8 border-brutal-dark">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <BookOpenIcon className="h-10 w-10 text-brutal-dark stroke-2" />
                <h2 className="text-4xl font-black text-brutal-dark uppercase">CHAPTER LIST</h2>
              </div>
              <div className="text-xl font-bold font-mono text-brutal-dark bg-white border-4 border-brutal-dark px-4 py-2 shadow-brutal-sm">
                TOTAL: {chapterList?.length || 0}
                {totalPage > 1 && (
                  <span className="ml-2">
                    (HALAMAN {currentPage} DARI {totalPage})
                  </span>
                )}
              </div>
            </div>
          </div>

          {totalPage > 1 && (
            <div className="border-b-8 border-brutal-dark bg-brutal-bg py-4">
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
            <div className="flex justify-center py-20 bg-white">
              <LoadingSpinner />
            </div>
          ) : mangaError ? (
            <div className="text-center py-20 bg-white">
              <ErrorMessage error={mangaError} onRetry={refetch} />
            </div>
          ) : chapterList && chapterList.length > 0 ? (
            <>
              <div className="divide-y-4 divide-brutal-dark bg-white">
                {chapterList.map((chapter) => {
                  const chapterId = chapter.chapter_id || chapter.id;
                  const isRead = isChapterRead(chapterId);
                  
                  return (
                    <div
                      key={chapterId}
                      onClick={() => handleChapterClick(chapter)}
                      className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 cursor-pointer transition-all duration-200 group ${
                        isRead 
                          ? 'bg-brutal-gray opacity-80' 
                          : 'hover:bg-brutal-cyan'
                      }`}
                    >
                      <div className="flex items-center gap-4 mb-4 sm:mb-0">
                        <div className={`w-6 h-6 border-4 border-brutal-dark transition-colors ${
                          isRead ? 'bg-brutal-dark' : 'bg-white group-hover:bg-brutal-pink'
                        }`} />
                        <div>
                          <div className={`font-black text-xl text-brutal-dark uppercase transition-colors ${
                            isRead ? 'line-through text-opacity-60' : ''
                          }`}>
                            CHAPTER {chapter.chapter_number || 'N/A'}
                            {chapter.title && (
                              <span className="text-brutal-dark ml-2 font-mono font-bold">
                                - {chapter.title}
                              </span>
                            )}
                          </div>
                          {chapter.release_date && (
                            <div className="text-brutal-dark font-mono font-bold text-sm mt-1 bg-white border-2 border-brutal-dark px-2 py-1 inline-block shadow-[2px_2px_0px_rgba(0,0,0,1)]">
                              {formatDate(chapter.release_date)}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-2 sm:gap-3 mt-4 sm:mt-0 border-t-2 border-dashed border-brutal-dark/20 sm:border-t-0 pt-3 sm:pt-0">
                        <div className="flex items-center gap-2">
                          <div className="z-10 bg-white border-4 border-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)] sm:shadow-brutal-sm hover:translate-y-0.5 hover:translate-x-0.5 hover:shadow-none transition-all">
                            <DownloadChapterButton mangaInfo={mangaInfo} chapter={chapter} />
                          </div>
                          {isNewChapter(chapter.release_date) && (
                            <span className="px-2.5 py-1 bg-brutal-lime border-4 border-brutal-dark text-brutal-dark text-[10px] sm:text-xs font-black uppercase shadow-[2px_2px_0_rgba(0,0,0,1)]">
                              NEW
                            </span>
                          )}
                          {isRead && (
                            <span className="px-2.5 py-1 bg-brutal-dark border-4 border-brutal-dark text-brutal-lime text-[10px] sm:text-xs font-black uppercase shadow-[2px_2px_0_rgba(0,0,0,1)]">
                              DIBACA
                            </span>
                          )}
                        </div>
                        <div className="w-10 h-10 border-4 border-brutal-dark bg-white flex items-center justify-center group-hover:bg-brutal-pink transition-colors">
                          <ChevronRightIcon className="w-6 h-6 stroke-2 text-brutal-dark" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="border-t-8 border-brutal-dark bg-brutal-bg py-6">
                <ComicsPagination
                  currentPage={currentPage}
                  totalPage={totalPage}
                  onPageChange={handlePageChange}
                  loading={mangaLoading}
                  error={mangaError}
                />
              </div>
            </>
          ) : (
            <div className="text-center py-20 bg-white">
              <BookOpenIcon className="w-24 h-24 mx-auto mb-6 stroke-1 text-brutal-dark" />
              <h3 className="text-3xl font-black text-brutal-dark uppercase mb-4">BELUM ADA CHAPTER</h3>
              <p className="text-xl font-mono font-bold text-brutal-dark bg-brutal-lime inline-block px-4 py-2 border-4 border-brutal-dark shadow-brutal-sm">
                MANGA INI BELUM MEMILIKI CHAPTER YANG TERSEDIA.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}