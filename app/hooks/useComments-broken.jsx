'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * Comments Hook dengan Load More Pattern sesuai dokumentasi
 * Menggunakan Append Pattern untuk Comments Pagination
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
    setCommentsError(null);
    
    try {
      console.log('=== COMMENTS DEBUG START ===');\n      console.log('ChapterID:', chapterId, 'Page:', page, 'Append:', append);
      
      // Encode chapter ID untuk path parameter sesuai dokumentasi
      const encodedPath = `chapter%2F${chapterId}`;
      
      // Build complete URL dengan semua required parameters
      const url = `https://commento.shngm.io/api/comment` +
                  `?path=${encodedPath}` +
                  `&pageSize=10` +
                  `&page=${page}` +
                  `&lang=en` +
                  `&sortBy=insertedAt_desc`;
      
      console.log('Fetching URL:', url);
      
      const res = await fetch(url);
      
      console.log('Response status:', res.status, res.statusText);
      console.log('Response headers:', Object.fromEntries(res.headers.entries()));
      
      if (!res.ok) {
        // Try alternative URL structures if main one fails
        console.log('Main URL failed, trying alternatives...');
        
        const alternatives = [
          // Alternative 1: Without encoding
          `https://commento.shngm.io/api/comment?path=chapter/${chapterId}&pageSize=10&page=${page}&lang=en&sortBy=insertedAt_desc`,
          // Alternative 2: Different path format
          `https://commento.shngm.io/api/comment?path=${chapterId}&pageSize=10&page=${page}&lang=en&sortBy=insertedAt_desc`,
        ];
        
        for (const altUrl of alternatives) {
          console.log('Trying alternative URL:', altUrl);
          const altRes = await fetch(altUrl);
          if (altRes.ok) {
            console.log('Alternative URL successful!');
            const altData = await altRes.json();
            // Process the successful response
            console.log('Alternative response:', altData);
            // Continue with the same processing logic...
            break;
          }
        }
        
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
      }
      
      const data = await res.json();\n      \n      console.log('=== API RESPONSE DEBUG ===');\n      console.log('Status:', res.status, res.statusText);\n      console.log('Response data:', data);\n      console.log('data.data exists:', !!data.data);\n      console.log('data.data.data exists:', !!data.data?.data);\n      if (data.data?.data) {\n        console.log('Comments array length:', data.data.data.length);\n        console.log('Sample comment:', data.data.data[0]);\n      }\n      console.log('========================');
      
      // Check response structure - API comments punya nested data
      if (data.data?.data && data.data.data.length > 0) {
        const newComments = data.data.data;
        
        if (append) {
          // Load More pattern: append ke existing comments
          setComments(prev => [...prev, ...newComments]);
          console.log(`Appended ${newComments.length} comments to existing ${comments.length}`);
        } else {
          // Initial load: replace semua comments
          setComments(newComments);
          console.log(`Loaded ${newComments.length} initial comments`);
        }
        
        // Check pagination state dari response
        const totalPages = data.data.totalPages || 0;
        const hasMore = page < totalPages;
        setHasMoreComments(hasMore);
        
        console.log(`Page ${page}/${totalPages}, hasMore: ${hasMore}`);
        console.log(`Current comments count after ${append ? 'append' : 'replace'}:`, append ? comments.length + newComments.length : newComments.length);
        
      } else {
        // Check for alternative response structures
        console.log('No comments in expected structure, checking alternatives...');
        console.log('- Direct data array:', Array.isArray(data.data) ? data.data.length : 'not array');
        console.log('- Root data array:', Array.isArray(data) ? data.length : 'not array');
        
        // Try alternative structures
        let alternativeComments = null;
        if (Array.isArray(data.data) && data.data.length > 0) {
          alternativeComments = data.data;
          console.log('Found comments in data.data array:', alternativeComments.length);
        } else if (Array.isArray(data) && data.length > 0) {
          alternativeComments = data;
          console.log('Found comments in root data array:', alternativeComments.length);
        }
        
        if (alternativeComments) {
          if (append) {
            setComments(prev => [...prev, ...alternativeComments]);
          } else {
            setComments(alternativeComments);
          }
          console.log(`Loaded ${alternativeComments.length} comments from alternative structure`);
          setHasMoreComments(false); // Assume no pagination for alternative structure
        } else {
          // No comments found
          console.log('No comments found in any structure');
          if (!append) {
            setComments([]);
          }
          setHasMoreComments(false);
        }
      }
      
    } catch (error) {
      console.error('Error fetching comments:', error);
      setCommentsError('Failed to load comments');
      
      // Error handling: don't clear existing comments on append failure
      if (!append) {
        setComments([]);
      }
      setHasMoreComments(false);
      
    } finally {
      setCommentsLoading(false);
    }
  }, [chapterId]);

  // Initial load comments saat component mount atau chapterId berubah
  useEffect(() => {
    if (chapterId) {
      console.log(`Comments Workflow: Loading comments for chapter ${chapterId}`);
      
      // Reset state untuk chapter baru
      setComments([]);
      setCurrentCommentPage(1);
      setHasMoreComments(true);
      
      // Load page 1
      fetchComments(1, false);
    }
  }, [chapterId, fetchComments]);

  const handleLoadMoreComments = useCallback(() => {
    if (!commentsLoading && hasMoreComments) {
      const nextPage = currentCommentPage + 1;
      console.log(`Loading more comments - page ${nextPage}`);
      setCurrentCommentPage(nextPage);
      fetchComments(nextPage, true); // append=true untuk Load More
    }
  }, [currentCommentPage, commentsLoading, hasMoreComments, fetchComments]);

  const refetchComments = useCallback(() => {
    console.log('Refetching comments from beginning');
    setCurrentCommentPage(1);
    setHasMoreComments(true);
    setComments([]);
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