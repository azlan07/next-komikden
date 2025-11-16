import { useState, useEffect, useCallback, useRef } from 'react';
import { getMangaList } from '../utils/api';

/**
 * Hook untuk mengelola data manga dengan search, filter, dan pagination
 * Implementasi Search Workflow sesuai dokumentasi baris 111-126
 */
export const useMangaData = () => {
  // States untuk main manga data
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [allManga, setAllManga] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentType, setCurrentType] = useState('project');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Ref untuk debounce search (500ms sesuai dokumentasi)
  const searchTimeoutRef = useRef(null);

  /**
   * Fetch manga data dengan parameter
   */
  /**
   * Fetch manga data dengan parameter dinamis
   * Implementasi API call sesuai dokumentasi search workflow
   */
  const fetchMangaData = useCallback(async (options = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      // Default parameters sesuai dokumentasi
      const params = {
        type: options.type || currentType,
        page: options.page || currentPage,
        page_size: 24,
        is_update: true,
        sort: 'latest',
        sort_order: 'desc'
      };
      
      // Tambahkan search query jika ada (sesuai dokumentasi: q={encodedSearchQuery})
      if (options.q) {
        params.q = options.q;
        console.log('Search API Call:', `GET /v1/manga/list?page=${params.page}&page_size=24&q=${params.q}`);
      } else if (searchQuery && searchQuery.trim().length >= 2) {
        params.q = encodeURIComponent(searchQuery.trim());
      }
      
      const response = await getMangaList(params);
      
      if (response && response.data) {
        // Debug: Log sample data
        if (response.data.length > 0) {
          console.log('Manga data sample:', response.data[0]);
        }
        setAllManga(response.data);
        setCurrentPage(options.page || params.page);
        setTotalPage(response.meta?.total_page || 1);
      }
    } catch (err) {
      console.error('Error fetching manga:', err);
      setError('Failed to fetch manga data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [currentType, currentPage, searchQuery]);

  /**
   * Handle search dengan debouncing 500ms
   * Implementasi Search Workflow sesuai dokumentasi baris 111-126:
   * 1. User types in search box ✓
   * 2. Debounce 500ms (searchTimeoutRef) ✓  
   * 3. If query length >= 2 or empty: ✓
   * 4. API Call: GET /v1/manga/list?page=1&page_size=24&q={encodedSearchQuery} ✓
   * 5. Update manga grid with search results ✓
   * 6. Pagination works with search query preserved ✓
   */
  const handleSearch = useCallback((query) => {
    console.log('Search triggered:', query);
    
    // Clear timeout sebelumnya
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Set timeout untuk debouncing 500ms
    searchTimeoutRef.current = setTimeout(() => {
      // Kondisi search: query length >= 2 atau empty
      if (query.length >= 2 || query.length === 0) {
        console.log('Search executed:', query);
        setSearchQuery(query);
        setCurrentPage(1);
        // Trigger fetch dengan query baru
        fetchMangaData({ 
          page: 1, 
          q: query.length >= 2 ? encodeURIComponent(query) : undefined 
        });
      }
    }, 500); // 500ms debounce sesuai dokumentasi
  }, [fetchMangaData]);

  /**
   * Handle type filter change
   */
  const handleTypeChange = useCallback((type) => {
    setCurrentType(type);
    setCurrentPage(1);
    fetchMangaData({ type, page: 1 });
  }, [fetchMangaData]);

  /**
   * Handle page change dengan search query preserved
   */
  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
    fetchMangaData({ page });
  }, [fetchMangaData]);

  /**
   * Reset semua filter
   */
  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setCurrentType('project');
    setCurrentPage(1);
    fetchMangaData({ type: 'project', page: 1 });
  }, [fetchMangaData]);

  /**
   * Refetch data
   */
  const refetch = useCallback(() => {
    fetchMangaData();
  }, [fetchMangaData]);

  // Initial fetch
  useEffect(() => {
    fetchMangaData({ type: 'project', page: 1 });
  }, [fetchMangaData]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return {
    currentPage,
    totalPage,
    allManga,
    searchQuery,
    currentType,
    loading,
    error,
    handleSearch,
    handleTypeChange,
    handlePageChange,
    resetFilters,
    refetch
  };
};

/**
 * Hook for recommended manhwa as specified in documentation
 */
export const useRecommendedManhwa = () => {
  const [recommendedManhwa, setRecommendedManhwa] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRecommendedManhwa = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // API parameters as specified in documentation
      const params = {
        format: 'manhwa',
        page: 1,
        page_size: 10,
        is_recommended: true,
        sort: 'latest',
        sort_order: 'desc'
      };
      
      const response = await getMangaList(params);
      
      if (response && response.data) {
        setRecommendedManhwa(response.data);
      }
    } catch (err) {
      console.error('Error fetching recommended manhwa:', err);
      setError('Failed to fetch recommended manhwa.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendedManhwa();
  }, [fetchRecommendedManhwa]);

  return {
    recommendedManhwa,
    loading,
    error,
    refetch: fetchRecommendedManhwa
  };
};