'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  const fetchBookmarks = async () => {
    if (!user) {
      setBookmarks([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('/api/bookmarks');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 401) {
          // Token might be expired, just clear bookmarks
          setBookmarks([]);
          return;
        }
        setError(errorData.error || 'Failed to fetch bookmarks');
        return;
      }

      const data = await response.json();
      setBookmarks(data.bookmarks || []);
    } catch (err) {
      console.error('Fetch bookmarks error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addBookmark = async (manga) => {
    if (!user) {
      return { success: false, error: 'Silakan login terlebih dahulu' };
    }

    try {
      const response = await fetch('/api/bookmarks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mangaId: manga.manga_id || manga.id,
          mangaTitle: manga.title,
          coverImageUrl: manga.cover_image_url,
          latestChapter: manga.latest_chapter_number
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.error };
      }

      await fetchBookmarks(); // Refresh list
      return { success: true, message: data.message };
    } catch (err) {
      console.error('Add bookmark error:', err);
      return { success: false, error: 'Gagal menambahkan ke favorit' };
    }
  };

  const removeBookmark = async (mangaId) => {
    if (!user) {
      return { success: false, error: 'Silakan login terlebih dahulu' };
    }

    try {
      const response = await fetch(`/api/bookmarks?mangaId=${mangaId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.error };
      }

      await fetchBookmarks(); // Refresh list
      return { success: true, message: data.message };
    } catch (err) {
      console.error('Remove bookmark error:', err);
      return { success: false, error: 'Gagal menghapus dari favorit' };
    }
  };

  const isBookmarked = (mangaId) => {
    return bookmarks.some(b => b.mangaId === mangaId);
  };

  useEffect(() => {
    fetchBookmarks();
  }, [user]);

  return {
    bookmarks,
    loading,
    error,
    addBookmark,
    removeBookmark,
    isBookmarked,
    refetch: fetchBookmarks
  };
}
