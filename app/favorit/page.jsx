'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookmarkIcon, TrashIcon } from '@heroicons/react/24/outline';
import { BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid';
import { useAuth } from '../contexts/AuthContext';
import { useBookmarks } from '../hooks/useBookmarks';
import { useToast } from '../contexts/ToastContext';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import BackButton from '../components/BackButton';
import ConfirmationModal from '../components/ConfirmationModal';
import MobileBottomNav from '../components/MobileBottomNav';

export default function FavoritePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { bookmarks, loading: bookmarksLoading, removeBookmark } = useBookmarks();
  const { showToast } = useToast();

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
      showToast(result.error || 'Gagal menghapus dari favorit', 'error');
    } else {
      showToast('BERHASIL DIHAPUS DARI FAVORIT', 'success');
    }
  };

  if (authLoading || bookmarksLoading) {
    return (
      <div className="min-h-screen bg-brutal-bg flex flex-col pb-16">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <LoadingSpinner />
        </div>
        <MobileBottomNav />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-brutal-bg pb-20">
      <Navbar />
      
      <div className="container mx-auto px-4 py-6 sm:py-8">
        {/* Header */}
        <div className="mb-10">
          <div className="mb-8">
            <BackButton onClick={() => router.push('/')} label="KEMBALI KE HOME" />
          </div>
          
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-brutal-cyan border-4 border-brutal-dark p-2 shadow-[4px_4px_0_rgba(0,0,0,1)]">
              <BookmarkSolidIcon className="w-8 h-8 text-brutal-dark" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-brutal-dark uppercase tracking-tight" style={{ textShadow: '2px 2px 0 #fff' }}>
              KOMIK FAVORIT
            </h1>
          </div>
          <p className="text-xl font-bold font-mono text-brutal-dark bg-white inline-block px-3 py-1 border-4 border-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)]">
            {bookmarks.length} KOMIK TERSIMPAN
          </p>
        </div>

        {/* Bookmarks Grid */}
        {bookmarks.length === 0 ? (
          <div className="text-center py-20 bg-white border-8 border-brutal-dark shadow-[16px_16px_0_rgba(0,0,0,1)]">
            <BookmarkIcon className="w-24 h-24 stroke-1 text-brutal-dark mx-auto mb-6" />
            <h3 className="text-3xl font-black text-brutal-dark uppercase mb-4">BELUM ADA FAVORIT</h3>
            <p className="text-xl font-mono font-bold text-brutal-dark bg-brutal-lime inline-block px-4 py-2 border-4 border-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] mb-8">
              TAMBAHKAN KOMIK KE FAVORIT UNTUK AKSES CEPAT
            </p>
            <div>
              <button
                onClick={() => router.push('/')}
                className="px-8 py-4 bg-brutal-pink border-4 border-brutal-dark text-brutal-dark font-black text-xl uppercase shadow-[8px_8px_0_rgba(0,0,0,1)] hover:bg-brutal-lime hover:translate-y-1 hover:translate-x-1 hover:shadow-[4px_4px_0_rgba(0,0,0,1)] active:translate-y-2 active:translate-x-2 active:shadow-none transition-all"
              >
                JELAJAHI KOMIK
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 lg:gap-8">
            {bookmarks.map((bookmark) => (
              <div
                key={bookmark.id}
                className="group relative bg-white border-4 border-brutal-dark shadow-[8px_8px_0_rgba(0,0,0,1)] hover:shadow-none hover:translate-y-2 hover:translate-x-2 transition-all duration-200 cursor-pointer flex flex-col"
              >
                {/* Remove Button */}
                <button
                  onClick={(e) => handleRemoveClick(e, bookmark.mangaId, bookmark.mangaTitle)}
                  className="absolute top-2 right-2 z-10 p-2 bg-brutal-pink border-4 border-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] hover:bg-white hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all"
                  title="HAPUS DARI FAVORIT"
                >
                  <TrashIcon className="w-5 h-5 stroke-2 text-brutal-dark" />
                </button>

                {/* Card Content */}
                <div onClick={() => handleMangaClick(bookmark.mangaId)} className="flex-1 flex flex-col">
                  {/* Image */}
                  <div className="relative h-48 sm:h-56 border-b-4 border-brutal-dark bg-brutal-lime">
                    {bookmark.coverImageUrl ? (
                      <img
                        src={bookmark.coverImageUrl}
                        alt={bookmark.mangaTitle}
                        className="w-full h-full object-cover filter contrast-125 group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookmarkIcon className="w-16 h-16 stroke-1 text-brutal-dark" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-3 bg-white flex-1 flex flex-col justify-between">
                    <h3 className="font-black text-brutal-dark text-sm sm:text-base uppercase leading-tight line-clamp-2 group-hover:text-brutal-pink transition-colors mb-2">
                      {bookmark.mangaTitle}
                    </h3>
                    
                    <div>
                      {bookmark.latestChapter && (
                        <div className="inline-block px-2 py-1 bg-brutal-cyan border-2 border-brutal-dark text-brutal-dark font-black text-xs uppercase mb-1">
                          CH {bookmark.latestChapter}
                        </div>
                      )}
                      
                      <div className="text-xs font-mono font-bold text-gray-500 mt-1 uppercase">
                        {new Date(bookmark.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </div>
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
        title="HAPUS FAVORIT"
        message={`APAKAH ANDA YAKIN INGIN MENGHAPUS "${modalConfig.mangaTitle}" DARI DAFTAR FAVORIT ANDA?`}
        confirmText="HAPUS"
        onConfirm={handleConfirmRemove}
        onCancel={() => setIsModalOpen(false)}
      />

      <MobileBottomNav />
    </div>
  );
}
