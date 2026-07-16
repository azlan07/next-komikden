'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getComments } from '../utils/api';

/**
 * Normalize comment data from various API response formats.
 */
function normalizeComments(data, page, fallbackSort) {
  // { errno: 0, data: { data: [...], page, totalPages } }
  if (data?.errno === 0 && data?.data?.data) {
    return {
      comments: data.data.data,
      hasMore: (data.data.page || page) < (data.data.totalPages || 0),
      page: data.data.page || page,
      error: null,
    };
  }

  // { data: [...] }
  if (Array.isArray(data?.data)) {
    return {
      comments: data.data,
      hasMore: data.data.length === 10,
      page,
      error: null,
    };
  }

  // [...] (raw array)
  if (Array.isArray(data)) {
    return {
      comments: data,
      hasMore: data.length === 10,
      page,
      error: null,
    };
  }

  // { errno: 0, data: empty }
  if (data?.errno === 0 && (!data.data || data.data?.data?.length === 0)) {
    return { comments: [], hasMore: false, page, error: null };
  }

  // { errno: non-zero } → API error
  if (typeof data?.errno === 'number' && data.errno !== 0) {
    return { comments: [], hasMore: false, page, error: data.errmsg || `API Error: errno ${data.errno}` };
  }

  return { comments: [], hasMore: false, page, error: 'Unexpected response format' };
}

export const useComments = (chapterId) => {
  const [comments, setComments] = useState([]);
  const [currentCommentPage, setCurrentCommentPage] = useState(1);
  const [hasMoreComments, setHasMoreComments] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState(null);
  const fetchIdRef = useRef(0);

  const fetchComments = useCallback(async (page = 1, append = false, sortBy = 'like_desc') => {
    if (!chapterId) return;

    const fetchId = ++fetchIdRef.current;

    setCommentsLoading(true);
    setCommentsError(null);

    try {
      const data = await getComments(chapterId, { page, pageSize: 10, sortBy });
      if (fetchId !== fetchIdRef.current) return;

      const result = normalizeComments(data, page, sortBy);

      setComments(prev => append ? [...prev, ...result.comments] : result.comments);
      setHasMoreComments(result.hasMore);
      setCurrentCommentPage(result.page);
      if (result.error) setCommentsError(result.error);

    } catch (error) {
      if (fetchId !== fetchIdRef.current) return;

      // Retry with different sortBy on first page
      if (!append && page === 1 && sortBy === 'like_desc') {
        try {
          const retry = await getComments(chapterId, { page, pageSize: 10, sortBy: 'insertedAt_desc' });
          if (fetchId !== fetchIdRef.current) return;
          const result = normalizeComments(retry, page, 'insertedAt_desc');
          setComments(result.comments);
          setHasMoreComments(result.hasMore);
          setCurrentCommentPage(result.page);
          if (result.error) setCommentsError(result.error);
          return;
        } catch {
          // fall through
        }
      }

      setCommentsError(error.message || 'Failed to load comments');
      if (!append) setComments([]);
      setHasMoreComments(false);

    } finally {
      setCommentsLoading(false);
    }
  }, [chapterId]);

  useEffect(() => {
    if (chapterId && chapterId !== 'undefined' && chapterId.trim()) {
      setComments([]);
      setCommentsError(null);
      setCurrentCommentPage(1);
      setHasMoreComments(true);

      const timeoutId = setTimeout(() => fetchComments(1, false), 100);
      return () => clearTimeout(timeoutId);
    }
  }, [chapterId]);

  const handleLoadMoreComments = useCallback(() => {
    if (!commentsLoading && hasMoreComments && chapterId) {
      fetchComments(currentCommentPage + 1, true);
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
