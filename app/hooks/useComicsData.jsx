'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getMangaDetail, getChapterList } from '../utils/api.jsx';

export const useComicsData = (mangaId) => {
  const [mangaInfo, setMangaInfo] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const abortControllerRef = useRef(null);

  const fetchData = useCallback(async (page = 1) => {
    if (!mangaId) return;

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);
    setChapters([]);

    try {
      // Fetch manga info first
      const mangaResponse = await getMangaDetail(mangaId);

      if (abortControllerRef.current?.signal.aborted) return;

      if (mangaResponse && mangaResponse.data) {
        setMangaInfo(mangaResponse.data);
      }

      // Then fetch chapters with pagination
      const chapterResponse = await getChapterList(mangaId, {
        page,
        page_size: 24,
        sort_by: 'chapter_number',
        sort_order: 'desc'
      });

      if (abortControllerRef.current?.signal.aborted) return;

      if (chapterResponse && chapterResponse.data) {
        setCurrentPage(chapterResponse.meta?.page || page);
        setTotalPage(chapterResponse.meta?.total_page || 1);
        setChapters(chapterResponse.data);
      } else {
        setChapters([]);
        setCurrentPage(1);
        setTotalPage(1);
      }
    } catch (err) {
      if (err.name === 'AbortError') return;

      let errorMessage = 'Failed to fetch manga data';

      if (err.message?.includes('timeout') || err.code === 'ECONNABORTED') {
        errorMessage = 'Connection timeout. Please check your internet connection and try again.';
      } else if (err.message?.includes('Network Error') || err.code === 'ERR_NETWORK') {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (err.response?.status === 404) {
        errorMessage = 'Manga not found. It may have been removed or is temporarily unavailable.';
      } else if (err.response?.status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      setMangaInfo(null);
      setChapters([]);
      setCurrentPage(1);
      setTotalPage(1);
    } finally {
      setLoading(false);
    }
  }, [mangaId]);

  const handlePageChange = useCallback((page) => {
    fetchData(page);
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData(currentPage);
  }, [fetchData, currentPage]);

  useEffect(() => {
    if (mangaId) {
      fetchData(1);
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [mangaId, fetchData]);

  return {
    mangaInfo,
    chapters,
    currentPage,
    totalPage,
    loading,
    error,
    handlePageChange,
    refetch
  };
};

export default useComicsData;