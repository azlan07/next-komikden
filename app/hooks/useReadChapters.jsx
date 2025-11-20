'use client';

import { useState, useEffect, useCallback } from 'react';

export const useReadChapters = (mangaId) => {
  const [readChapters, setReadChapters] = useState(new Set());

  const getStorageKey = useCallback((id) => `readChapters_${id}`, []);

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

  const saveReadChapters = useCallback((chapters) => {
    if (typeof window !== 'undefined' && mangaId) {
      try {
        localStorage.setItem(getStorageKey(mangaId), JSON.stringify([...chapters]));
      } catch (error) {
        console.error('Error saving read chapters:', error);
      }
    }
  }, [mangaId, getStorageKey]);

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

  const isChapterRead = useCallback((chapterId) => {
    return readChapters.has(chapterId?.toString());
  }, [readChapters]);

  const clearReadChapters = useCallback(() => {
    setReadChapters(new Set());
    if (typeof window !== 'undefined' && mangaId) {
      localStorage.removeItem(getStorageKey(mangaId));
      console.log(`Cleared all read chapters for manga ${mangaId}`);
    }
  }, [mangaId, getStorageKey]);

  const getReadingProgress = useCallback((totalChapters) => {
    if (!totalChapters || totalChapters === 0) return 0;
    return Math.round((readChapters.size / totalChapters) * 100);
  }, [readChapters]);

  useEffect(() => {
    loadReadChapters();
  }, [loadReadChapters]);

  return {
    readChapters: [...readChapters],
    markChapterAsRead,
    markChapterAsUnread,
    isChapterRead,
    clearReadChapters,
    getReadingProgress,
    totalReadChapters: readChapters.size
  };
};

export default useReadChapters;