'use client';

import { useState, useEffect, useCallback } from 'react';
import { getMangaDetail, getChapterList } from '../utils/api.jsx';

export const useComicsData = (mangaId) => {
  const [mangaInfo, setMangaInfo] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (page = 1) => {
    if (!mangaId) return;

    setLoading(true);
    setError(null);
    setChapters([]); // Clear previous chapters (Replace Pattern dari dokumentasi)

    try {
      console.log(`Comics Workflow: Loading manga ${mangaId}, page ${page}`);
      
      // Fetch manga info first (sesuai dokumentasi)
      const mangaResponse = await getMangaDetail(mangaId);
      if (mangaResponse && mangaResponse.data) {
        setMangaInfo(mangaResponse.data);
        console.log('Manga info loaded:', mangaResponse.data.title);
      }
      
      // Then fetch chapters with pagination (sesuai dokumentasi)
      const chapterResponse = await getChapterList(mangaId, {
        page,
        page_size: 24,
        sort_by: 'chapter_number',
        sort_order: 'desc'
      });

      if (chapterResponse && chapterResponse.data) {
        // Update pagination state dari API response (sesuai dokumentasi)
        setCurrentPage(chapterResponse.meta?.page || page);
        setTotalPage(chapterResponse.meta?.total_page || 1);
        setChapters(chapterResponse.data);
        
        console.log('Pagination updated:', {
          currentPage: chapterResponse.meta?.page || page,
          totalPage: chapterResponse.meta?.total_page || 1,
          chaptersLength: chapterResponse.data.length
        });
      } else {
        // Graceful fallback untuk no data
        setChapters([]);
        setCurrentPage(1);
        setTotalPage(1);
      }
    } catch (err) {
      console.error('Error in Comics Workflow:', err);
      
      // Provide more specific error messages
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
    console.log(`Comics Workflow: Pagination to page ${page}`);
    fetchData(page);
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData(currentPage);
  }, [fetchData, currentPage]);

  useEffect(() => {
    if (mangaId) {
      console.log(`Comics Workflow: Navigate to /comics/${mangaId}`);
      fetchData(1);
    }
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