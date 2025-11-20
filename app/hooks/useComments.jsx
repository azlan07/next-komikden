'use client';

import { useState, useEffect, useCallback } from 'react';
import { getComments } from '../utils/api';

/**
 * Comments Hook dengan Load More Pattern untuk Chapter-based Comments
 * Menggunakan refactored API function dan proper error handling
 */
export const useComments = (chapterId) => {
  const [comments, setComments] = useState([]);
  const [currentCommentPage, setCurrentCommentPage] = useState(1);
  const [hasMoreComments, setHasMoreComments] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState(null);

  const fetchComments = useCallback(async (page = 1, append = false) => {
    if (!chapterId || commentsLoading) {
      return;
    }

    setCommentsLoading(true);
    setCommentsError(null);
    
    try {
      const data = await getComments(chapterId, { 
        page, 
        pageSize: 10,
        sortBy: 'like_desc' 
      });
      
      if (data && typeof data === 'object') {
        // Standard API response structure: { errno: 0, data: { data: [...], page, totalPages } }
        if (data.errno === 0 && data.data && Array.isArray(data.data.data)) {
          const newComments = data.data.data;
          
          if (append) {
            setComments(prev => [...prev, ...newComments]);
          } else {
            setComments(newComments);
          }
          
          const totalPages = data.data.totalPages || 0;
          const currentPage = data.data.page || page;
          const hasMore = currentPage < totalPages;
          
          setHasMoreComments(hasMore);
          setCurrentCommentPage(currentPage);
          
        } 
        else if (Array.isArray(data.data)) {
          const newComments = data.data;
          
          if (append) {
            setComments(prev => [...prev, ...newComments]);
          } else {
            setComments(newComments);
          }
          
          setHasMoreComments(newComments.length === 10);
          setCurrentCommentPage(page);
          
        }
        else if (Array.isArray(data)) {
          if (append) {
            setComments(prev => [...prev, ...data]);
          } else {
            setComments(data);
          }
          
          setHasMoreComments(data.length === 10);
          setCurrentCommentPage(page);
          
        }
        else if (data.errno === 0 && (!data.data || (data.data.data && data.data.data.length === 0))) {
          if (!append) {
            setComments([]);
          }
          setHasMoreComments(false);
          
        }
        else if (typeof data.errno === 'number' && data.errno !== 0) {
          const errorMessage = data.errmsg || `API Error: errno ${data.errno}`;
          setCommentsError(errorMessage);
          if (!append) {
            setComments([]);
          }
          setHasMoreComments(false);
          return;
          
        }
        else {
          setCommentsError('Unexpected response format');
          if (!append) {
            setComments([]);
          }
          setHasMoreComments(false);
        }
      } else {
        setCommentsError('Invalid response format');
        if (!append) {
          setComments([]);
        }
        setHasMoreComments(false);
      }
      
    } catch (error) {
      if (!append && page === 1 && !error.message.includes('fallback attempted')) {
        try {
          const fallbackData = await getComments(chapterId, { 
            page, 
            pageSize: 10,
            sortBy: 'insertedAt_desc'
          });
          
          if (fallbackData && fallbackData.errno === 0 && fallbackData.data?.data) {
            const newComments = fallbackData.data.data;
            setComments(newComments);
            setHasMoreComments(fallbackData.data.page < fallbackData.data.totalPages);
            setCurrentCommentPage(fallbackData.data.page);
            return;
          }
        } catch (fallbackError) {
          fallbackError.message += ' (fallback attempted)';
        }
      }
      
      const errorMessage = error.message || 'Failed to load comments';
      setCommentsError(errorMessage);
      
      if (!append) {
        setComments([]);
      }
      setHasMoreComments(false);
      
    } finally {
      setCommentsLoading(false);
    }
  }, [chapterId, commentsLoading]);

  useEffect(() => {
    if (chapterId && chapterId !== 'undefined' && chapterId.trim() !== '') {
      setComments([]);
      setCommentsError(null);
      setCurrentCommentPage(1);
      setHasMoreComments(true);
      
      const timeoutId = setTimeout(() => {
        fetchComments(1, false);
      }, 100);
      
      return () => {
        clearTimeout(timeoutId);
      };
    }
  }, [chapterId]);

  const handleLoadMoreComments = useCallback(() => {
    if (!commentsLoading && hasMoreComments && chapterId) {
      const nextPage = currentCommentPage + 1;
      fetchComments(nextPage, true);
    }
  }, [currentCommentPage, commentsLoading, hasMoreComments, fetchComments, chapterId]);

  const refetchComments = useCallback(() => {
    setCurrentCommentPage(1);
    setHasMoreComments(true);
    setComments([]);
    setCommentsError(null);
    fetchComments(1, false);
  }, [fetchComments]);

  return {
    comments,
    commentsLoading,
    commentsError,
    hasMoreComments,
    handleLoadMoreComments,
    refetchComments
  };
};

export default useComments;