'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getChapterDetail, getMangaDetail, getChapterList } from '../utils/api.jsx';

export const useChapterData = (chapterId) => {
  const [mangaInfo, setMangaInfo] = useState(null);
  const [chapterData, setChapterData] = useState(null);
  const [chapterImages, setChapterImages] = useState([]);
  const [chapterList, setChapterList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const abortControllerRef = useRef(null);

  const buildChapterImages = useCallback((chapterData) => {
    if (!chapterData) return [];

    const baseUrl = chapterData.base_url;
    const chapterPath = chapterData.chapter?.path;
    const imageFiles = chapterData.chapter?.data;

    if (!baseUrl || !chapterPath || !imageFiles || !Array.isArray(imageFiles)) {
      return [];
    }

    return imageFiles.map((filename, index) => ({
      filename,
      url: `${baseUrl}${chapterPath}${filename}`,
      index
    }));
  }, []);

  const fetchChapterData = useCallback(async () => {
    if (!chapterId || chapterId === 'undefined') {
      setError('Invalid chapter ID. Please try again.');
      setLoading(false);
      return;
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const chapterResponse = await getChapterDetail(chapterId);

      if (abortControllerRef.current?.signal.aborted) return;

      if (!chapterResponse || !chapterResponse.data) {
        throw new Error('Chapter not found');
      }

      const chapter = chapterResponse.data;
      setChapterData(chapter);

      const images = buildChapterImages(chapter);
      setChapterImages(images);

      // Fetch manga info and chapter list in parallel
      if (chapter.manga_id) {
        const [mangaResponse, chapterListResponse] = await Promise.all([
          getMangaDetail(chapter.manga_id),
          getChapterList(chapter.manga_id, {
            page: 1,
            page_size: 1000,
            sort_by: 'chapter_number',
            sort_order: 'desc'
          })
        ]);

        if (abortControllerRef.current?.signal.aborted) return;

        if (mangaResponse && mangaResponse.data) {
          setMangaInfo(mangaResponse.data);
        }

        if (chapterListResponse && chapterListResponse.data) {
          setChapterList(chapterListResponse.data);
        }
      }

    } catch (err) {
      if (err.name === 'AbortError') return;

      if (err.message.includes('timeout') || err.message.includes('Request timeout')) {
        setError('Connection timeout. Please check your internet connection and try again.');
      } else if (err.message.includes('Chapter not found')) {
        setError('Chapter not found. It may have been removed or is temporarily unavailable.');
      } else {
        setError('Failed to load chapter data. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  }, [chapterId, buildChapterImages]);

  // Helper to get chapter ID consistently
  const getChapterId = useCallback((chapter) => {
    return chapter?.id || chapter?.chapter_id || chapter?._id;
  }, []);

  const getNextChapter = useCallback(() => {
    if (!chapterData || !chapterList.length) return null;

    const currentChapterId = getChapterId(chapterData);
    const currentIndex = chapterList.findIndex(ch => getChapterId(ch) === currentChapterId);

    // List is sorted descending (newest first), so next chapter has lower index
    if (currentIndex > 0) {
      return chapterList[currentIndex - 1];
    }
    return null;
  }, [chapterData, chapterList, getChapterId]);

  const getPreviousChapter = useCallback(() => {
    if (!chapterData || !chapterList.length) return null;

    const currentChapterId = getChapterId(chapterData);
    const currentIndex = chapterList.findIndex(ch => getChapterId(ch) === currentChapterId);

    // List is sorted descending (newest first), so previous chapter has higher index
    if (currentIndex >= 0 && currentIndex < chapterList.length - 1) {
      return chapterList[currentIndex + 1];
    }
    return null;
  }, [chapterData, chapterList, getChapterId]);

  const refetch = useCallback(() => {
    fetchChapterData();
  }, [fetchChapterData]);

  useEffect(() => {
    fetchChapterData();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchChapterData]);

  return {
    mangaInfo,
    chapterData,
    chapterImages,
    chapterList,
    loading,
    error,
    getNextChapter,
    getPreviousChapter,
    refetch
  };
};

export const useReadChapters = (comicId) => {
  const [readChapters, setReadChapters] = useState([]);

  const getReadChapters = useCallback(() => {
    if (!comicId) return [];

    try {
      const stored = localStorage.getItem(`readChapters_${comicId}`);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }, [comicId]);

  const saveReadChapters = useCallback((chapters) => {
    if (!comicId) return;

    try {
      localStorage.setItem(`readChapters_${comicId}`, JSON.stringify(chapters));
    } catch {
      // Silently fail if localStorage is not available
    }
  }, [comicId]);

  const markChapterAsRead = useCallback((chapterId) => {
    if (!chapterId) return;

    const current = getReadChapters();
    if (!current.includes(chapterId)) {
      const updated = [...current, chapterId];
      setReadChapters(updated);
      saveReadChapters(updated);
    }
  }, [getReadChapters, saveReadChapters]);

  const isChapterRead = useCallback((chapterId) => {
    return readChapters.includes(chapterId);
  }, [readChapters]);

  useEffect(() => {
    const chapters = getReadChapters();
    setReadChapters(chapters);
  }, [getReadChapters]);

  return {
    readChapters,
    markChapterAsRead,
    isChapterRead
  };
};