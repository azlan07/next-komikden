'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  DocumentIcon,
  TrashIcon,
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline';
import localforage from 'localforage';
import Navbar from '../components/Navbar';
import MobileBottomNav from '../components/MobileBottomNav';
import BackButton from '../components/BackButton';
import ConfirmationModal from '../components/ConfirmationModal';

export default function DownloadsPage() {
  const router = useRouter();
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMangaId, setSelectedMangaId] = useState(null);
  const [deletingManga, setDeletingManga] = useState(null); // track which manga is being deleted

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    title: '',
    message: '',
    onConfirm: () => {},
    confirmText: 'Hapus'
  });

  // Memoised store – only created once per mount
  const store = useMemo(
    () => localforage.createInstance({ name: 'komikden', storeName: 'downloads' }),
    []
  );

  useEffect(() => {
    loadDownloads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadDownloads = useCallback(async () => {
    try {
      const items = [];
      await store.iterate((value, key) => {
        if (key.startsWith('chapter_')) items.push(value);
      });
      items.sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt));
      setDownloads(items);
    } catch (err) {
      console.error('Failed loading downloads', err);
    } finally {
      setLoading(false);
    }
  }, [store]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleReadOffline = useCallback((item) => {
    router.push(`/chapters/${item.id}?offline=true`);
  }, [router]);

  const handleNativeDownload = useCallback((e, item) => {
    e.stopPropagation();
    if (!item.blob) {
      alert('File PDF tidak ditemukan di penyimpanan!');
      return;
    }
    const url = URL.createObjectURL(item.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.mangaTitle} - ${item.chapterTitle}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  /** Delete a single chapter entry */
  const handleDeleteChapter = useCallback((e, item) => {
    e.stopPropagation();
    
    setModalConfig({
      title: 'Hapus Chapter',
      message: `Apakah Anda yakin ingin menghapus chapter "${item.chapterTitle}" dari penyimpanan offline?`,
      confirmText: 'Hapus Chapter',
      onConfirm: async () => {
        try {
          await store.removeItem(`chapter_${item.id}`);
          setDownloads(prev => prev.filter(d => d.id !== item.id));
          setIsModalOpen(false);
        } catch {
          alert('Gagal menghapus file.');
        }
      }
    });
    setIsModalOpen(true);
  }, [store]);

  /** Delete ALL chapters for a given mangaId */
  const handleDeleteManga = useCallback((e, manga) => {
    e.stopPropagation();
    
    setModalConfig({
      title: 'Hapus Semua Chapter',
      message: `Apakah Anda yakin ingin menghapus semua chapter yang diunduh untuk "${manga.title}"?`,
      confirmText: 'Hapus Semua',
      onConfirm: async () => {
        setDeletingManga(manga.id);
        setIsModalOpen(false);
        try {
          const toDelete = downloads.filter(d => d.mangaId === manga.id).map(d => d.id);
          await Promise.all(toDelete.map(id => store.removeItem(`chapter_${id}`)));
          setDownloads(prev => prev.filter(d => d.mangaId !== manga.id));
          // If we're currently viewing that manga's detail, go back to list
          if (selectedMangaId === manga.id) setSelectedMangaId(null);
        } catch {
          alert('Gagal menghapus komik.');
        } finally {
          setDeletingManga(null);
        }
      }
    });
    setIsModalOpen(true);
  }, [store, downloads, selectedMangaId]);

  const formatSize = (bytes) => {
    if (!bytes) return '0 B';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  // ── Grouping ─────────────────────────────────────────────────────────────────

  const groupedDownloads = useMemo(() =>
    downloads.reduce((acc, curr) => {
      const mangaId = curr.mangaId;
      if (!acc[mangaId]) {
        acc[mangaId] = {
          id: mangaId,
          title: curr.mangaTitle,
          cover: curr.coverUrl || '',
          chapters: [],
        };
      }
      
      // Update cover if current entry has one and the accumulator doesn't
      if (!acc[mangaId].cover && curr.coverUrl) {
        acc[mangaId].cover = curr.coverUrl;
      }
      
      acc[mangaId].chapters.push(curr);
      return acc;
    }, {}),
  [downloads]);

  // ── Loading skeleton ─────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col pb-16">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <span className="loading loading-spinner text-purple-500 w-12 h-12" />
        </div>
        <MobileBottomNav />
      </div>
    );
  }

  // ── LEVEL 2: Chapter list for a specific manga ───────────────────────────────

  if (selectedMangaId && groupedDownloads[selectedMangaId]) {
    const activeManga = groupedDownloads[selectedMangaId];
    const isDeleting = deletingManga === selectedMangaId;

    return (
      <div className="min-h-screen flex flex-col bg-gray-950 pb-16 md:pb-0">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-6 max-w-3xl">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <BackButton 
                onClick={() => setSelectedMangaId(null)} 
                label="Daftar Komik"
              />
              <h1 className="text-xl sm:text-2xl font-bold text-white ml-2 truncate">{activeManga.title}</h1>
            </div>

            {/* Delete all chapters of this manga */}
            <button
              onClick={(e) => handleDeleteManga(e, activeManga)}
              disabled={isDeleting}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors text-sm disabled:opacity-50"
              title="Hapus semua chapter komik ini"
            >
              <TrashIcon className="w-4 h-4" />
              <span className="hidden sm:inline">{isDeleting ? 'Menghapus...' : 'Hapus Semua'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {activeManga.chapters.map((item) => (
              <div
                key={item.id}
                onClick={() => handleReadOffline(item)}
                className="bg-gray-900/60 backdrop-blur border border-gray-800 rounded-xl overflow-hidden hover:bg-gray-800/80 transition-colors cursor-pointer group flex items-center gap-3 p-3 sm:p-4 shadow-lg"
              >
                <div className="flex-1 min-w-0 pr-2">
                  <p className="text-gray-300 font-medium text-sm sm:text-base truncate group-hover:text-purple-300 transition-colors">
                    {item.chapterTitle}
                  </p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-[10px] text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">
                      {formatSize(item.sizeBytes)}
                    </span>
                    <span className="text-[10px] font-bold text-green-500 border border-green-500/20 px-1 rounded">
                      Offline
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => handleNativeDownload(e, item)}
                    className="p-2 text-gray-400 hover:text-purple-400 hover:bg-purple-400/10 rounded-xl transition-colors"
                    title="Simpan PDF ke folder Downloads perangkat"
                  >
                    <ArrowDownTrayIcon className="w-5 h-5" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteChapter(e, item)}
                    className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-colors"
                    title="Hapus chapter ini"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </main>
        
        <ConfirmationModal 
          isOpen={isModalOpen}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText={modalConfig.confirmText}
          onConfirm={modalConfig.onConfirm}
          onCancel={() => setIsModalOpen(false)}
        />
        
        <MobileBottomNav />
      </div>
    );
  }

  // ── LEVEL 1: Manga grid ───────────────────────────────────────────────────────

  return (
    <div className="min-h-screen flex flex-col bg-gray-950 pb-16 md:pb-0">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-6 max-w-3xl">
        <div className="mb-6 flex items-center gap-2">
          <BackButton onClick={() => router.back()} />
          <h1 className="text-2xl sm:text-3xl font-bold text-white ml-2">Unduhan Saya</h1>
        </div>

        {downloads.length === 0 ? (
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-10 border border-gray-800 shadow-xl flex flex-col items-center justify-center text-center">
            <DocumentIcon className="w-16 h-16 text-gray-600 mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Belum ada komik diunduh</h3>
            <p className="text-gray-400 text-sm">
              Unduh chapter komik favorit Anda menggunakan ikon unduh pada layar baca untuk menyimpannya sebagai bacaan offline.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {Object.values(groupedDownloads).map((manga) => {
              const isDeleting = deletingManga === manga.id;
              return (
                <div
                  key={manga.id}
                  onClick={() => setSelectedMangaId(manga.id)}
                  className="bg-gray-900/60 backdrop-blur border border-gray-800 rounded-xl overflow-hidden hover:bg-gray-800/80 transition-colors cursor-pointer group flex flex-col shadow-lg relative"
                >
                  {/* Thumbnail */}
                  <div className="w-full aspect-[3/4] bg-gray-800 relative overflow-hidden">
                    {manga.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={manga.cover}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        alt={manga.title}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        <DocumentIcon className="w-12 h-12" />
                      </div>
                    )}

                    {/* Chapter count badge */}
                    <div className="absolute top-2 right-2 bg-black/80 backdrop-blur px-2 py-1 rounded-md border border-gray-700">
                      <span className="text-[10px] font-bold text-green-400">
                        {manga.chapters.length} Chap
                      </span>
                    </div>

                    {/* Delete manga button — top-left, stops click-through */}
                    <button
                      onClick={(e) => handleDeleteManga(e, manga)}
                      disabled={isDeleting}
                      className="absolute top-2 left-2 p-1.5 bg-black/70 hover:bg-red-900/80 text-gray-400 hover:text-red-300 rounded-lg transition-colors disabled:opacity-50"
                      title="Hapus semua chapter komik ini"
                    >
                      {isDeleting
                        ? <span className="loading loading-spinner w-3 h-3" />
                        : <TrashIcon className="w-4 h-4" />
                      }
                    </button>
                  </div>

                  {/* Info */}
                  <div className="p-3 flex-1 flex flex-col bg-gradient-to-t from-gray-950">
                    <h4 className="text-white font-semibold text-sm line-clamp-2 leading-tight group-hover:text-purple-300 transition-colors">
                      {manga.title}
                    </h4>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      
      <ConfirmationModal 
        isOpen={isModalOpen}
        title={modalConfig.title}
        message={modalConfig.message}
        confirmText={modalConfig.confirmText}
        onConfirm={modalConfig.onConfirm}
        onCancel={() => setIsModalOpen(false)}
      />

      <MobileBottomNav />
    </div>
  );
}
