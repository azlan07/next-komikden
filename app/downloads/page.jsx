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
import { useToast } from '../contexts/ToastContext';

export default function DownloadsPage() {
  const router = useRouter();
  const { showToast } = useToast();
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
      showToast('File PDF tidak ditemukan di penyimpanan!', 'error');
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
  }, [showToast]);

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
          showToast('CHAPTER BERHASIL DIHAPUS', 'success');
        } catch {
          showToast('Gagal menghapus file.', 'error');
        }
      }
    });
    setIsModalOpen(true);
  }, [store, showToast]);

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
          showToast('SEMUA CHAPTER BERHASIL DIHAPUS', 'success');
          // If we're currently viewing that manga's detail, go back to list
          if (selectedMangaId === manga.id) setSelectedMangaId(null);
        } catch {
          showToast('Gagal menghapus komik.', 'error');
        } finally {
          setDeletingManga(null);
        }
      }
    });
    setIsModalOpen(true);
  }, [store, downloads, selectedMangaId, showToast]);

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
      <div className="min-h-screen bg-brutal-bg flex flex-col pb-16">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <div className="w-16 h-16 border-8 border-brutal-dark border-t-brutal-lime rounded-full animate-spin"></div>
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
      <div className="min-h-screen flex flex-col bg-brutal-bg pb-16 md:pb-0">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-6 sm:py-10 max-w-4xl">
          {/* Header */}
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <BackButton 
                onClick={() => setSelectedMangaId(null)} 
                label="KEMBALI"
              />
              <h1 className="text-3xl sm:text-4xl font-black text-brutal-dark uppercase truncate tracking-tight" style={{ textShadow: '2px 2px 0 #fff' }}>
                {activeManga.title}
              </h1>
            </div>

            {/* Delete all chapters of this manga */}
            <button
              onClick={(e) => handleDeleteManga(e, activeManga)}
              disabled={isDeleting}
              className="flex-shrink-0 flex items-center justify-center gap-2 px-4 py-3 bg-brutal-pink border-4 border-brutal-dark text-brutal-dark font-black uppercase shadow-[4px_4px_0_rgba(0,0,0,1)] hover:bg-white hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title="HAPUS SEMUA CHAPTER KOMIK INI"
            >
              <TrashIcon className="w-6 h-6 stroke-2" />
              <span>{isDeleting ? 'MENGHAPUS...' : 'HAPUS SEMUA'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {activeManga.chapters.map((item) => (
              <div
                key={item.id}
                onClick={() => handleReadOffline(item)}
                className="bg-white border-4 border-brutal-dark flex flex-col sm:flex-row sm:items-center gap-4 p-4 shadow-[4px_4px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all cursor-pointer group"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-black text-lg sm:text-xl text-brutal-dark uppercase truncate group-hover:text-brutal-pink transition-colors">
                    {item.chapterTitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="font-mono font-bold text-xs bg-brutal-gray border-2 border-brutal-dark px-2 py-1 text-brutal-dark uppercase">
                      {formatSize(item.sizeBytes)}
                    </span>
                    <span className="font-black text-xs bg-brutal-lime border-2 border-brutal-dark px-2 py-1 text-brutal-dark uppercase">
                      OFFLINE
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:self-center self-end border-t-2 sm:border-t-0 border-brutal-dark sm:pl-4 pt-3 sm:pt-0 w-full sm:w-auto justify-end">
                  <button
                    onClick={(e) => handleNativeDownload(e, item)}
                    className="p-3 bg-brutal-cyan border-2 border-brutal-dark text-brutal-dark hover:bg-white transition-colors shadow-[2px_2px_0_rgba(0,0,0,1)] hover:translate-y-[1px] hover:translate-x-[1px] hover:shadow-none"
                    title="SIMPAN PDF KE PERANGKAT"
                  >
                    <ArrowDownTrayIcon className="w-5 h-5 stroke-2" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteChapter(e, item)}
                    className="p-3 bg-brutal-pink border-2 border-brutal-dark text-brutal-dark hover:bg-white transition-colors shadow-[2px_2px_0_rgba(0,0,0,1)] hover:translate-y-[1px] hover:translate-x-[1px] hover:shadow-none"
                    title="HAPUS CHAPTER INI"
                  >
                    <TrashIcon className="w-5 h-5 stroke-2" />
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
    <div className="min-h-screen flex flex-col bg-brutal-bg pb-16 md:pb-0">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-10 flex items-center gap-4">
          <BackButton onClick={() => router.back()} />
          <h1 className="text-4xl sm:text-5xl font-black text-brutal-dark uppercase tracking-tight" style={{ textShadow: '2px 2px 0 #fff' }}>UNDUHAN SAYA</h1>
        </div>

        {downloads.length === 0 ? (
          <div className="bg-white border-8 border-brutal-dark shadow-[16px_16px_0_rgba(0,0,0,1)] p-10 flex flex-col items-center justify-center text-center">
            <DocumentIcon className="w-24 h-24 stroke-1 text-brutal-dark mb-6" />
            <h3 className="text-3xl font-black text-brutal-dark uppercase mb-4">BELUM ADA KOMIK DIUNDUH</h3>
            <p className="text-xl font-mono font-bold text-brutal-dark bg-brutal-lime inline-block px-4 py-2 border-4 border-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] max-w-lg">
              UNDUH CHAPTER KOMIK FAVORIT ANDA MENGGUNAKAN IKON UNDUH PADA LAYAR BACA UNTUK MENYIMPANNYA SEBAGAI BACAAN OFFLINE.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
            {Object.values(groupedDownloads).map((manga) => {
              const isDeleting = deletingManga === manga.id;
              return (
                <div
                  key={manga.id}
                  onClick={() => setSelectedMangaId(manga.id)}
                  className="bg-white border-4 border-brutal-dark shadow-[8px_8px_0_rgba(0,0,0,1)] hover:shadow-none hover:translate-y-2 hover:translate-x-2 transition-all duration-200 cursor-pointer group flex flex-col relative"
                >
                  {/* Thumbnail */}
                  <div className="w-full aspect-[3/4] bg-brutal-cyan border-b-4 border-brutal-dark relative">
                    {manga.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={manga.cover}
                        className="w-full h-full object-cover filter contrast-125 transition-transform duration-500 group-hover:scale-105"
                        alt={manga.title}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-brutal-dark">
                        <DocumentIcon className="w-16 h-16 stroke-1" />
                      </div>
                    )}

                    {/* Chapter count badge */}
                    <div className="absolute top-2 right-2 bg-brutal-lime border-2 border-brutal-dark px-2 py-1 shadow-[2px_2px_0_rgba(0,0,0,1)]">
                      <span className="text-xs font-black text-brutal-dark uppercase">
                        {manga.chapters.length} CHAP
                      </span>
                    </div>

                    {/* Delete manga button — top-left, stops click-through */}
                    <button
                      onClick={(e) => handleDeleteManga(e, manga)}
                      disabled={isDeleting}
                      className="absolute top-2 left-2 p-2 bg-brutal-pink border-2 border-brutal-dark shadow-[2px_2px_0_rgba(0,0,0,1)] hover:bg-white hover:translate-y-[1px] hover:translate-x-[1px] hover:shadow-none transition-all disabled:opacity-50"
                      title="HAPUS SEMUA CHAPTER KOMIK INI"
                    >
                      {isDeleting
                        ? <div className="w-5 h-5 border-2 border-brutal-dark border-t-brutal-gray rounded-full animate-spin" />
                        : <TrashIcon className="w-5 h-5 stroke-2 text-brutal-dark" />
                      }
                    </button>
                  </div>

                  {/* Info */}
                  <div className="p-3 flex-1 flex flex-col bg-white">
                    <h4 className="font-black text-brutal-dark text-sm sm:text-base uppercase leading-tight line-clamp-2 group-hover:text-brutal-pink transition-colors">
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
