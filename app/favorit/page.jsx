'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookmarkIcon, TrashIcon } from '@heroicons/react/24/outline';
import { BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid';
import { useAuth } from '../contexts/AuthContext';
import { useBookmarks } from '../hooks/useBookmarks';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import BackButton from '../components/BackButton';
import ConfirmationModal from '../components/ConfirmationModal';

export default function FavoritePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { bookmarks, loading: bookmarksLoading, removeBookmark } = useBookmarks();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    mangaId: null,
    mangaTitle: ''
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleMangaClick = (mangaId) => {
    router.push(`/comics/${mangaId}`);
  };

  const handleRemoveClick = (e, mangaId, mangaTitle) => {
    e.stopPropagation();
    setModalConfig({ mangaId, mangaTitle });
    setIsModalOpen(true);
  };

  const handleConfirmRemove = async () => {
    const { mangaId } = modalConfig;
    setIsModalOpen(false);
    
    const result = await removeBookmark(mangaId);
    if (!result.success) {
      alert(result.error || 'Gagal menghapus dari favorit');
    }
  };

  if (authLoading || bookmarksLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-purple-950">
        <Navbar />
        <LoadingSpinner />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-purple-950">
      <Navbar />
      
      <div className="container mx-auto px-4 py-6 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="mb-6">
            <BackButton onClick={() => router.push('/')} label="Kembali ke Home" />
          </div>
          
          <div className="flex items-center gap-3 mb-2">
            <BookmarkSolidIcon className="w-8 h-8 text-purple-400" />
            <h1 className="text-3xl sm:text-4xl font-bold text-white">
              Komik Favorit
            </h1>
          </div>
          <p className="text-purple-300/70">
            {bookmarks.length} komik tersimpan
          </p>
        </div>

        {/* Bookmarks Grid */}
        {bookmarks.length === 0 ? (
          <div className="text-center py-16">
            <BookmarkIcon className="w-24 h-24 text-purple-500/30 mx-auto mb-4" />
            <h3 className="text-xl text-purple-300 mb-2">Belum Ada Favorit</h3>
            <p className="text-purple-400/60 mb-6">
              Tambahkan komik ke favorit untuk akses cepat
            </p>
            <button
              onClick={() => router.push('/')}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white rounded-lg transition-all"
            >
              Jelajahi Komik
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 lg:gap-4">
            {bookmarks.map((bookmark) => (
              <div
                key={bookmark.id}
                className="group relative bg-gradient-to-br from-gray-950/90 to-black/95 backdrop-blur-sm rounded-lg shadow-lg hover:shadow-xl hover:shadow-purple-500/30 transition-all duration-300 cursor-pointer border border-purple-500/30 hover:border-purple-400/50 overflow-hidden transform hover:scale-105"
              >
                {/* Remove Button */}
                <button
                  onClick={(e) => handleRemoveClick(e, bookmark.mangaId, bookmark.mangaTitle)}
                  className="absolute top-2 right-2 z-10 p-1.5 bg-red-500/80 hover:bg-red-500 rounded-full transition-colors shadow-lg"
                  title="Hapus dari favorit"
                >
                  <TrashIcon className="w-4 h-4 text-white" />
                </button>

                {/* Card Content */}
                <div onClick={() => handleMangaClick(bookmark.mangaId)}>
                  {/* Image */}
                  <div className="relative h-48 sm:h-56 overflow-hidden rounded-t-lg">
                    {bookmark.coverImageUrl ? (
                      <img
                        src={bookmark.coverImageUrl}
                        alt={bookmark.mangaTitle}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-900/80 to-black/90 flex items-center justify-center">
                        <BookmarkIcon className="w-12 h-12 text-purple-500/50" />
                      </div>
                    )}
                    
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>

                  {/* Info */}
                  <div className="p-2">
                    <h3 className="font-bold text-white text-sm leading-tight line-clamp-2 group-hover:text-purple-300 transition-colors mb-2">
                      {bookmark.mangaTitle}
                    </h3>
                    
                    {bookmark.latestChapter && (
                      <div className="text-xs text-purple-400/70">
                        Ch. {bookmark.latestChapter}
                      </div>
                    )}
                    
                    <div className="text-xs text-purple-500/50 mt-1">
                      {new Date(bookmark.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short'
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmationModal 
        isOpen={isModalOpen}
        title="Hapus Favorit"
        message={`Apakah Anda yakin ingin menghapus "${modalConfig.mangaTitle}" dari daftar favorit Anda?`}
        confirmText="Hapus Favorit"
        onConfirm={handleConfirmRemove}
        onCancel={() => setIsModalOpen(false)}
      />
    </div>
  );
}
