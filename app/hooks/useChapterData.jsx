'use client';

import { useState, useEffect, useCallback } from 'react';
import { getChapterDetail, getMangaDetail, getChapterList } from '../utils/api.jsx';

export const useChapterData = (chapterId) => {
  const [mangaInfo, setMangaInfo] = useState(null);
  const [chapterData, setChapterData] = useState(null);
  const [chapterImages, setChapterImages] = useState([]);
  const [chapterList, setChapterList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const buildChapterImages = useCallback((chapterData) => {
    console.log('Building chapter images from data:', chapterData);
    
    if (!chapterData) {
      console.log('No chapter data provided');
      return [];
    }
    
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
      
      const chapterResponse = await getChapterDetail(chapterId);
      
      console.log('Chapter response:', chapterResponse);
      
      if (!chapterResponse || !chapterResponse.data) {
        throw new Error('Chapter not found');
      }
      
      const chapter = chapterResponse.data;
      console.log('Chapter data:', chapter);
      setChapterData(chapter);
      
      const images = buildChapterImages(chapter);
      setChapterImages(images);
      
      if (chapter.manga_id) {
        const mangaResponse = await getMangaDetail(chapter.manga_id);
        if (mangaResponse && mangaResponse.data) {
          setMangaInfo(mangaResponse.data);
        }
        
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

  const getNextChapter = useCallback(() => {
    if (!chapterData || !chapterList.length) return null;
    
    const currentIndex = chapterList.findIndex(ch => ch.id === chapterData.id);
    if (currentIndex > 0) {
      return chapterList[currentIndex - 1];
    }
    return null;
  }, [chapterData, chapterList]);

  const getPreviousChapter = useCallback(() => {
    if (!chapterData || !chapterList.length) return null;
    
    const currentIndex = chapterList.findIndex(ch => ch.id === chapterData.id);
    if (currentIndex < chapterList.length - 1) {
      return chapterList[currentIndex + 1];
    }
    return null;
  }, [chapterData, chapterList]);

  const refetch = useCallback(() => {
    fetchChapterData();
  }, [fetchChapterData]);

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

export const useReadChapters = (comicId) => {
  const [readChapters, setReadChapters] = useState([]);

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

  const saveReadChapters = useCallback((chapters) => {
    if (!comicId) return;
    
    try {
      localStorage.setItem(`readChapters_${comicId}`, JSON.stringify(chapters));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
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