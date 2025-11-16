'use client';

import { useState, useEffect, useCallback } from 'react';
import { getChapterDetail, getMangaDetail, getChapterList, getComments } from '../utils/api';

/**
 * Hook untuk mengelola data chapter reader
 * Sesuai dokumentasi: useChapterData state management
 */
export const useChapterData = (chapterId) => {
  const [mangaInfo, setMangaInfo] = useState(null);
  const [chapterData, setChapterData] = useState(null);
  const [chapterImages, setChapterImages] = useState([]);
  const [chapterList, setChapterList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Build chapter images from base_url + chapter.path + image_filename
   * As specified in documentation: base_url + chapter.path + image_filename
   * Format struktur: {base_url}{chapter.path}{image_filename}
   */
  const buildChapterImages = useCallback((chapterData) => {
    console.log('Building chapter images from data:', chapterData);
    
    if (!chapterData) {
      console.log('No chapter data provided');
      return [];
    }
    
    // Sesuai dokumentasi: cek base_url, chapter.path, dan chapter.data
    const baseUrl = chapterData.base_url;
    const chapterPath = chapterData.chapter?.path;
    const imageFiles = chapterData.chapter?.data;
    
    console.log('Base URL:', baseUrl);
    console.log('Chapter Path:', chapterPath);
    console.log('Image Files:', imageFiles);
    
    if (!baseUrl) {
      console.log('No base_url in chapter data');
      return [];
    }
    
    if (!chapterPath) {
      console.log('No chapter.path in chapter data');
      return [];
    }
    
    if (!imageFiles || !Array.isArray(imageFiles)) {
      console.log('No chapter.data array in chapter data');
      return [];
    }
    
    // Build complete image URLs: base_url + chapter.path + image_filename
    const images = imageFiles.map((filename, index) => {
      const imageUrl = `${baseUrl}${chapterPath}${filename}`;
      console.log(`Image ${index + 1}:`, imageUrl);
      return {
        filename,
        url: imageUrl,
        index
      };
    });
    
    console.log(`Built ${images.length} chapter images`);
    return images;
  }, []);

  /**
   * Fetch all chapter data as per documentation workflow
   */
  const fetchChapterData = useCallback(async () => {
    if (!chapterId || chapterId === 'undefined') {
      console.error('Invalid chapterId provided to useChapterData:', chapterId);
      setError('Invalid chapter ID. Please try again.');
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      console.log('Fetching chapter data for ID:', chapterId);
      
      // Step 1: Get chapter detail
      const chapterResponse = await getChapterDetail(chapterId);
      
      console.log('Chapter response:', chapterResponse);
      
      if (!chapterResponse || !chapterResponse.data) {
        throw new Error('Chapter not found');
      }
      
      const chapter = chapterResponse.data;
      console.log('Chapter data:', chapter);
      setChapterData(chapter);
      
      // Build chapter images as specified in documentation
      const images = buildChapterImages(chapter);
      setChapterImages(images);
      
      // Step 2: Get manga detail from chapter data
      if (chapter.manga_id) {
        const mangaResponse = await getMangaDetail(chapter.manga_id);
        if (mangaResponse && mangaResponse.data) {
          setMangaInfo(mangaResponse.data);
        }
        
        // Step 3: Get full chapter list for navigation
        // API parameters as per documentation: page_size=1000, sort_by=chapter_number, sort_order=desc
        const chapterListResponse = await getChapterList(chapter.manga_id, {
          page: 1,
          page_size: 1000,
          sort_by: 'chapter_number',
          sort_order: 'desc'
        });
        
        if (chapterListResponse && chapterListResponse.data) {
          setChapterList(chapterListResponse.data);
        }
      }
      
    } catch (err) {
      console.error('Error fetching chapter data:', err);
      setError('Failed to load chapter data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [chapterId, buildChapterImages]);

  /**
   * Get next chapter for navigation
   */
  const getNextChapter = useCallback(() => {
    if (!chapterData || !chapterList.length) return null;
    
    const currentIndex = chapterList.findIndex(ch => ch.id === chapterData.id);
    if (currentIndex > 0) {
      return chapterList[currentIndex - 1]; // Next chapter (lower index due to desc order)
    }
    return null;
  }, [chapterData, chapterList]);

  /**
   * Get previous chapter for navigation
   */
  const getPreviousChapter = useCallback(() => {
    if (!chapterData || !chapterList.length) return null;
    
    const currentIndex = chapterList.findIndex(ch => ch.id === chapterData.id);
    if (currentIndex < chapterList.length - 1) {
      return chapterList[currentIndex + 1]; // Previous chapter (higher index due to desc order)
    }
    return null;
  }, [chapterData, chapterList]);

  /**
   * Refetch chapter data
   */
  const refetch = useCallback(() => {
    fetchChapterData();
  }, [fetchChapterData]);

  // Fetch data when chapterId changes
  useEffect(() => {
    fetchChapterData();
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

/**
 * Hook untuk mengelola comments pada chapter
 * Sesuai dokumentasi: useComments state management
 */
export const useComments = (chapterId) => {
  const [comments, setComments] = useState([]);
  const [currentCommentPage, setCurrentCommentPage] = useState(1);
  const [hasMoreComments, setHasMoreComments] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState(null);

  /**
   * Fetch comments with pagination
   * API parameters as per documentation
   */
  const fetchComments = useCallback(async (page = 1, append = false) => {
    if (!chapterId) return;
    
    setCommentsLoading(true);
    setCommentsError(null);
    
    try {
      const params = {
        page,
        pageSize: 10,
        lang: 'en',
        sortBy: 'insertedAt_desc'
      };
      
      const response = await getComments(chapterId, params);
      
      if (response && response.data) {
        if (append) {
          setComments(prev => [...prev, ...response.data]);
        } else {
          setComments(response.data);
        }
        
        setCurrentCommentPage(page);
        setHasMoreComments(response.data.length === 10); // Check if more comments available
      }
    } catch (err) {
      console.error('Error fetching comments:', err);
      setCommentsError('Failed to load comments.');
    } finally {
      setCommentsLoading(false);
    }
  }, [chapterId]);

  /**
   * Load more comments
   */
  const loadMoreComments = useCallback(() => {
    if (!commentsLoading && hasMoreComments) {
      fetchComments(currentCommentPage + 1, true);
    }
  }, [fetchComments, currentCommentPage, commentsLoading, hasMoreComments]);

  /**
   * Refetch comments
   */
  const refetchComments = useCallback(() => {
    setComments([]);
    setCurrentCommentPage(1);
    setHasMoreComments(true);
    fetchComments(1, false);
  }, [fetchComments]);

  // Initial fetch when chapterId changes
  useEffect(() => {
    if (chapterId) {
      refetchComments();
    }
  }, [chapterId, refetchComments]);

  return {
    comments,
    currentCommentPage,
    hasMoreComments,
    commentsLoading,
    commentsError,
    loadMoreComments,
    refetchComments
  };
};

/**
 * Hook untuk tracking chapter yang sudah dibaca
 * Sesuai dokumentasi: useReadChapters (localStorage)
 */
export const useReadChapters = (comicId) => {
  const [readChapters, setReadChapters] = useState([]);

  // Get read chapters from localStorage
  const getReadChapters = useCallback(() => {
    if (!comicId) return [];
    
    try {
      const stored = localStorage.getItem(`readChapters_${comicId}`);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return [];
    }
  }, [comicId]);

  // Save read chapters to localStorage
  const saveReadChapters = useCallback((chapters) => {
    if (!comicId) return;
    
    try {
      localStorage.setItem(`readChapters_${comicId}`, JSON.stringify(chapters));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }, [comicId]);

  // Mark chapter as read
  const markChapterAsRead = useCallback((chapterId) => {
    if (!chapterId) return;
    
    const current = getReadChapters();
    if (!current.includes(chapterId)) {
      const updated = [...current, chapterId];
      setReadChapters(updated);
      saveReadChapters(updated);
    }
  }, [getReadChapters, saveReadChapters]);

  // Check if chapter is read
  const isChapterRead = useCallback((chapterId) => {
    return readChapters.includes(chapterId);
  }, [readChapters]);

  // Load read chapters on mount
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