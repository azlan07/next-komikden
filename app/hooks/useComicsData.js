'use client';

import { useState, useEffect, useCallback } from 'react';
import { getMangaDetail, getChapterList } from '../utils/api';

/**
 * Hook untuk mengelola data di halaman detail manga
 * Implementasi Manga Detail Workflow sesuai dokumentasi baris 127-145:
 * 1. User clicks on manga card → Navigate to /comics/{mangaId}
 * 2. Load manga info (useComicsData)
 * 3. API Calls: GET /v1/manga/detail/{mangaId} & GET /v1/chapter/{mangaId}/list
 * 4. Display manga info + chapter grid
 * 5. User interactions: Pagination & Click chapter
 */
export const useComicsData = (mangaId) => {
  const [mangaInfo, setMangaInfo] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fetch data sesuai workflow dokumentasi:
   * API Calls: 
   * - GET /v1/manga/detail/{mangaId}
   * - GET /v1/chapter/{mangaId}/list?page=1&page_size=24&sort_by=chapter_number&sort_order=desc
   */
  const fetchData = useCallback(async (page = 1) => {
    if (!mangaId) return;

    setLoading(true);
    setError(null);

    try {
      console.log(`Comics Workflow: Loading manga ${mangaId}, page ${page}`);
      
      // API Calls sesuai dokumentasi
      const [mangaResponse, chapterResponse] = await Promise.all([
        getMangaDetail(mangaId),
        getChapterList(mangaId, {
          page,
          page_size: 24,
          sort_by: 'chapter_number',
          sort_order: 'desc'
        })
      ]);

      if (mangaResponse && mangaResponse.data) {
        setMangaInfo(mangaResponse.data);
        console.log('Manga info loaded:', mangaResponse.data.title);
      }

      if (chapterResponse && chapterResponse.data) {
        setChapters(chapterResponse.data);
        setTotalPage(chapterResponse.pagination?.total_page || 1);
        setCurrentPage(page);
        console.log(`Chapters loaded: ${chapterResponse.data.length} chapters`);
        // Debug: Log chapter structure to see available fields
        if (chapterResponse.data.length > 0) {
          console.log('Sample chapter structure:', chapterResponse.data[0]);
          console.log('Available chapter fields:', Object.keys(chapterResponse.data[0]));
        }
      }
    } catch (err) {
      console.error('Error in Comics Workflow:', err);
      setError(err.message || 'Failed to fetch manga data');
      setMangaInfo(null);
      setChapters([]);
    } finally {
      setLoading(false);
    }
  }, [mangaId]);

  /**
   * Handle pagination sesuai dokumentasi: Load more chapters
   */
  const handlePageChange = useCallback((page) => {
    console.log(`Comics Workflow: Pagination to page ${page}`);
    fetchData(page);
  }, [fetchData]);

  /**
   * Refetch data
   */
  const refetch = useCallback(() => {
    fetchData(currentPage);
  }, [fetchData, currentPage]);

  // Initial load saat mangaId berubah - sesuai workflow dokumentasi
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