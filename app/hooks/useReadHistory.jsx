'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

export function useReadHistory(mangaId) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchHistory = async () => {
    if (!user || !mangaId) {
      setHistory([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/read-history?mangaId=${mangaId}`);
      
      if (response.ok) {
        const data = await response.json();
        setHistory(data.history || []);
      }
    } catch (err) {
      console.error('Fetch history error:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (chapterId, chapterNumber) => {
    if (!user) return { success: false };

    try {
      const response = await fetch('/api/read-history', {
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

      if (response.ok) {
        await fetchHistory();
        return { success: true };
      }

      return { success: false };
    } catch (err) {
      console.error('Mark as read error:', err);
      return { success: false };
    }
  };

  const isRead = (chapterId) => {
    return history.some(h => h.chapterId === chapterId);
  };

  const getReadChapters = () => {
    return history.map(h => h.chapterNumber);
  };

  useEffect(() => {
    fetchHistory();
  }, [user, mangaId]);

  return {
    history,
    loading,
    markAsRead,
    isRead,
    getReadChapters,
    refetch: fetchHistory
  };
}
