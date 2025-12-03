'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

export const useReadChapters = (mangaId) => {
  const [readChapters, setReadChapters] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Fetch read chapters from database
  const loadReadChapters = useCallback(async () => {
    if (!user || !mangaId) {
      setReadChapters(new Set());
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/read-history?mangaId=${mangaId}`);
      
      if (response.ok) {
        const data = await response.json();
        const chapterIds = data.history.map(h => h.chapterId);
        setReadChapters(new Set(chapterIds));
      }
    } catch (error) {
      console.error('Error loading read chapters:', error);
    } finally {
      setLoading(false);
    }
  }, [mangaId, user]);

  const markChapterAsRead = useCallback(async (chapterId, chapterNumber) => {
    if (!chapterId || !user || !mangaId) return;
    
    // Optimistically update UI
    setReadChapters(prev => {
      const newReadChapters = new Set(prev);
      newReadChapters.add(chapterId.toString());
      return newReadChapters;
    });

    // Save to database only if we have chapterNumber
    if (chapterNumber !== undefined && chapterNumber !== null) {
      try {
        await fetch('/api/read-history', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            mangaId,
            chapterId,
            chapterNumber
          }),
        });
      } catch (error) {
        console.error('Error marking chapter as read:', error);
        // Revert on error
        setReadChapters(prev => {
          const newReadChapters = new Set(prev);
          newReadChapters.delete(chapterId.toString());
          return newReadChapters;
        });
      }
    }
  }, [mangaId, user]);

  const isChapterRead = useCallback((chapterId) => {
    return readChapters.has(chapterId?.toString());
  }, [readChapters]);

  const clearReadChapters = useCallback(() => {
    setReadChapters(new Set());
  }, []);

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
    isChapterRead,
    clearReadChapters,
    getReadingProgress,
    totalReadChapters: readChapters.size
  };
};

export default useReadChapters;