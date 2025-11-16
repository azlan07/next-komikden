'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * Hook untuk tracking chapter yang sudah dibaca
 * Menggunakan localStorage untuk persistensi data
 */
export const useReadChapters = (mangaId) => {
  const [readChapters, setReadChapters] = useState(new Set());

  // Storage key untuk manga spesifik
  const getStorageKey = useCallback((id) => `readChapters_${id}`, []);

  /**
   * Load read chapters dari localStorage
   */
  const loadReadChapters = useCallback(() => {
    if (typeof window !== 'undefined' && mangaId) {
      try {
        const stored = localStorage.getItem(getStorageKey(mangaId));
        if (stored) {
          const parsedChapters = JSON.parse(stored);
          setReadChapters(new Set(parsedChapters));
          console.log(`Loaded ${parsedChapters.length} read chapters for manga ${mangaId}`);
        }
      } catch (error) {
        console.error('Error loading read chapters:', error);
      }
    }
  }, [mangaId, getStorageKey]);

  /**
   * Save read chapters ke localStorage
   */
  const saveReadChapters = useCallback((chapters) => {
    if (typeof window !== 'undefined' && mangaId) {
      try {
        localStorage.setItem(getStorageKey(mangaId), JSON.stringify([...chapters]));
      } catch (error) {
        console.error('Error saving read chapters:', error);
      }
    }
  }, [mangaId, getStorageKey]);

  /**
   * Mark chapter sebagai sudah dibaca
   */
  const markChapterAsRead = useCallback((chapterId) => {
    if (!chapterId) return;
    
    setReadChapters(prev => {
      const newReadChapters = new Set(prev);
      newReadChapters.add(chapterId.toString());
      saveReadChapters(newReadChapters);
      console.log(`Chapter ${chapterId} marked as read for manga ${mangaId}`);
      return newReadChapters;
    });
  }, [mangaId, saveReadChapters]);

  /**
   * Mark chapter sebagai belum dibaca
   */
  const markChapterAsUnread = useCallback((chapterId) => {
    if (!chapterId) return;
    
    setReadChapters(prev => {
      const newReadChapters = new Set(prev);
      newReadChapters.delete(chapterId.toString());
      saveReadChapters(newReadChapters);
      console.log(`Chapter ${chapterId} marked as unread for manga ${mangaId}`);
      return newReadChapters;
    });
  }, [mangaId, saveReadChapters]);

  /**
   * Check apakah chapter sudah dibaca
   */
  const isChapterRead = useCallback((chapterId) => {
    return readChapters.has(chapterId?.toString());
  }, [readChapters]);

  /**
   * Clear all read chapters untuk manga ini
   */
  const clearReadChapters = useCallback(() => {
    setReadChapters(new Set());
    if (typeof window !== 'undefined' && mangaId) {
      localStorage.removeItem(getStorageKey(mangaId));
      console.log(`Cleared all read chapters for manga ${mangaId}`);
    }
  }, [mangaId, getStorageKey]);

  /**
   * Get reading progress percentage
   */
  const getReadingProgress = useCallback((totalChapters) => {
    if (!totalChapters || totalChapters === 0) return 0;
    return Math.round((readChapters.size / totalChapters) * 100);
  }, [readChapters]);

  // Load data saat hook di-mount atau mangaId berubah
  useEffect(() => {
    loadReadChapters();
  }, [loadReadChapters]);

  return {
    readChapters: [...readChapters], // Convert Set to Array
    markChapterAsRead,
    markChapterAsUnread,
    isChapterRead,
    clearReadChapters,
    getReadingProgress,
    totalReadChapters: readChapters.size
  };
};

export default useReadChapters;