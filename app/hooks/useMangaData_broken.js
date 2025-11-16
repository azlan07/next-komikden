import { useState, useEffect, useCallback, useRef } from 'react';
import { getMangaList } from '../utils/api';

/**
 * Hook untuk mengelola data manga dengan search, filter, dan pagination
 * Sesuai dengan dokumentasi: useMangaData state management
 */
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
  const fetchMangaData = useCallback(async (page = 1, query = '', type = 'project') => {
    setLoading(true);
    setError(null);
    
    try {
      const params = {
        type,
        page,
        page_size: 24,
        is_update: true,
        sort: 'latest',
        sort_order: 'desc'
      };
      
      // Tambahkan search query jika ada (sesuai dokumentasi: q={encodedSearchQuery})
      if (query && query.trim().length >= 2) {
        params.q = encodeURIComponent(query.trim());
        console.log('Search API Call:', `GET /v1/manga/list?page=${page}&page_size=24&q=${params.q}`);
      }
      
      const response = await getMangaList(params);
      
      if (response && response.data) {
        // Debug: Log sample data
        if (response.data.length > 0) {
          console.log('Manga data sample:', response.data[0]);
        }
        setAllManga(response.data);
        setCurrentPage(page);
        setTotalPage(response.meta?.total_page || 1);
      }
    } catch (err) {
      console.error('Error fetching manga:', err);
      setError('Failed to fetch manga data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Handle search dengan debouncing 500ms
   * Implementasi Search Workflow sesuai dokumentasi baris 111-126:
   * 1. User types in search box
   * 2. Debounce 500ms (searchTimeoutRef)
   * 3. If query length >= 2 or empty: API Call
   * 4. GET /v1/manga/list?page=1&page_size=24&q={encodedSearchQuery}
   * 5. Update manga grid with search results
   * 6. Pagination works with search query preserved
   */
  const handleSearch = useCallback((query) => {
    // Clear timeout sebelumnya
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Set timeout untuk debouncing 500ms
    searchTimeoutRef.current = setTimeout(() => {
      // Hanya trigger jika query length >= 2 atau empty
      if (query.length >= 2 || query.length === 0) {
        setSearchQuery(query);
        fetchMangaData(1, query, currentType);
      }
    }, 500);
  }, [fetchMangaData, currentType]);

  /**
   * Handle type filter change
   */
  const handleTypeChange = useCallback((type) => {
    setCurrentType(type);
    fetchMangaData(1, searchQuery, type);
  }, [fetchMangaData, searchQuery]);

  /**
   * Handle page change dengan search query preserved
   */
  const handlePageChange = useCallback((page) => {
    fetchMangaData(page, searchQuery, currentType);
  }, [fetchMangaData, searchQuery, currentType]);

  /**
   * Reset semua filter
   */
  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setCurrentType('project');
    fetchMangaData(1, '', 'project');
  }, [fetchMangaData]);

  /**
   * Refetch data
   */
  const refetch = useCallback(() => {
    fetchMangaData(currentPage, searchQuery, currentType);
  }, [fetchMangaData, currentPage, searchQuery, currentType]);

  // Initial fetch
  useEffect(() => {
    fetchMangaData(1, '', 'project');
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
 * Hook untuk mengambil recommended manhwa
 * Sesuai dengan dokumentasi: useRecommendedManhwa
 */
export const useRecommendedManhwa = () => {
  const [recommendedManhwa, setRecommendedManhwa] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRecommendedManhwa = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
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
        // Debug: Log the first manga item to understand structure
        if (response.data.length > 0) {
          console.log('Recommended manga item structure:', response.data[0]);
        }
        setRecommendedManhwa(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch recommended manhwa');
      setRecommendedManhwa([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch recommended manhwa saat hook pertama kali digunakan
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