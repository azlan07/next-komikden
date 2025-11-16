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
        console.log('Manga info loaded:', mangaResponse.data);
      }

      if (chapterResponse && chapterResponse.data) {
        setChapters(chapterResponse.data);
        setTotalPage(chapterResponse.meta?.total_page || 1);
        setCurrentPage(page);
        console.log(`Chapters loaded: ${chapterResponse.data.length} chapters`);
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

  // Initial load saat mangaId berubah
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

  const handlePageChange = useCallback((page) => {
    fetchData(page);
  }, [fetchData]);

  useEffect(() => {
    fetchData(1);
  }, [fetchData]);

  return {
    mangaInfo,
    chapters,
    currentPage,
    totalPage,
    loading,
    error,
    refetch: () => fetchData(currentPage),
    handlePageChange
  };
};

/**
 * Hook untuk mengelola data di halaman reader chapter
 */
export const useChapterData = (chapterId) => {
  const [mangaInfo, setMangaInfo] = useState(null);
  const [chapterData, setChapterData] = useState(null);
  const [chapterImages, setChapterImages] = useState([]);
  const [chapterList, setChapterList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchChapterData = useCallback(async () => {
    if (!chapterId) return;

    setLoading(true);
    setError(null);

    try {
      // Fetch chapter detail
      const chapterResponse = await getChapterDetail(chapterId);
      
      if (chapterResponse && chapterResponse.data) {
        const chapter = chapterResponse.data;
        setChapterData(chapter);

        // Build chapter images
        if (chapter.base_url && chapter.path && chapter.images) {
          const images = chapter.images.map(img => ({
            url: `${chapter.base_url}${chapter.path}${img}`,
            alt: `Page ${img}`
          }));
          setChapterImages(images);
        }

        // Fetch manga info dan chapter list jika ada manga_id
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

          if (mangaResponse && mangaResponse.data) {
            setMangaInfo(mangaResponse.data);
          }

          if (chapterListResponse && chapterListResponse.data) {
            setChapterList(chapterListResponse.data);
          }
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch chapter data');
      setChapterData(null);
      setChapterImages([]);
    } finally {
      setLoading(false);
    }
  }, [chapterId]);

  // Get navigation chapters
  const getNavigationChapters = useCallback(() => {
    if (!chapterData || !chapterList.length) return { prev: null, next: null };

    const currentIndex = chapterList.findIndex(ch => ch.id === chapterData.id);
    
    return {
      prev: currentIndex > 0 ? chapterList[currentIndex - 1] : null,
      next: currentIndex < chapterList.length - 1 ? chapterList[currentIndex + 1] : null
    };
  }, [chapterData, chapterList]);

  useEffect(() => {
    fetchChapterData();
  }, [fetchChapterData]);

  // Mark chapter sebagai telah dibaca (localStorage)
  useEffect(() => {
    if (chapterData) {
      const readChapters = JSON.parse(localStorage.getItem('readChapters') || '{}');
      readChapters[chapterData.id] = {
        mangaId: chapterData.manga_id,
        chapterId: chapterData.id,
        title: chapterData.title,
        readAt: new Date().toISOString()
      };
      localStorage.setItem('readChapters', JSON.stringify(readChapters));
    }
  }, [chapterData]);

  return {
    mangaInfo,
    chapterData,
    chapterImages,
    chapterList,
    loading,
    error,
    refetch: fetchChapterData,
    navigation: getNavigationChapters()
  };
};

/**
 * Hook untuk mengelola komentar chapter
 */
export const useComments = (chapterId) => {
  const [comments, setComments] = useState([]);
  const [currentCommentPage, setCurrentCommentPage] = useState(1);
  const [hasMoreComments, setHasMoreComments] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState(null);

  const fetchComments = useCallback(async (page = 1, append = false) => {
    if (!chapterId) return;

    setCommentsLoading(true);
    if (!append) {
      setCommentsError(null);
    }

    try {
      const response = await getComments(chapterId, {
        pageSize: 10,
        page,
        lang: 'en',
        sortBy: 'insertedAt_desc'
      });

      if (response && response.data) {
        const newComments = response.data;
        
        if (append) {
          setComments(prev => [...prev, ...newComments]);
        } else {
          setComments(newComments);
        }

        setCurrentCommentPage(page);
        setHasMoreComments(newComments.length === 10);
      }
    } catch (err) {
      setCommentsError(err.message || 'Failed to load comments');
      if (!append) {
        setComments([]);
      }
    } finally {
      setCommentsLoading(false);
    }
  }, [chapterId]);

  const loadMoreComments = useCallback(() => {
    if (!commentsLoading && hasMoreComments) {
      fetchComments(currentCommentPage + 1, true);
    }
  }, [commentsLoading, hasMoreComments, currentCommentPage, fetchComments]);

  useEffect(() => {
    fetchComments(1);
  }, [fetchComments]);

  return {
    comments,
    currentCommentPage,
    hasMoreComments,
    commentsLoading,
    commentsError,
    loadMoreComments,
    refetchComments: () => fetchComments(1)
  };
};

/**
 * Hook untuk mengelola chapter yang sudah dibaca (localStorage)
 */
export const useReadChapters = () => {
  const [readChapters, setReadChapters] = useState({});

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('readChapters') || '{}');
    setReadChapters(saved);
  }, []);

  const markAsRead = useCallback((chapterData) => {
    const newReadChapters = {
      ...readChapters,
      [chapterData.id]: {
        mangaId: chapterData.manga_id,
        chapterId: chapterData.id,
        title: chapterData.title,
        readAt: new Date().toISOString()
      }
    };
    setReadChapters(newReadChapters);
    localStorage.setItem('readChapters', JSON.stringify(newReadChapters));
  }, [readChapters]);

  const isRead = useCallback((chapterId) => {
    return !!readChapters[chapterId];
  }, [readChapters]);

  return {
    readChapters,
    markAsRead,
    isRead
  };
};