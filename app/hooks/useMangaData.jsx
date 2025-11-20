import { useState, useEffect, useCallback, useRef } from 'react';
import { getMangaList } from '../utils/api.jsx';

export const useMangaData = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [allManga, setAllManga] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentType, setCurrentType] = useState('project');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const searchTimeoutRef = useRef(null);

  const handleSearch = useCallback(async (query) => {
    console.log('Search triggered:', query);
    
    // Clear previous timeout untuk debouncing
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Debouncing untuk search pagination (sesuai dokumentasi)
    searchTimeoutRef.current = setTimeout(async () => {
      if (query.length >= 2 || query.length === 0) {
        console.log('Search executed:', query);
        setSearchQuery(query);
        
        // Reset ke halaman 1 saat search (sesuai dokumentasi)
        setCurrentPage(1);
        setLoading(true);
        setError(null);
        
        try {
          const params = {
            type: currentType,
            page: 1,
            page_size: 24,
            is_update: true,
            sort: 'latest',
            sort_order: 'desc'
          };
          
          if (query.length >= 2) {
            params.q = encodeURIComponent(query.trim());
          }
          
          const response = await getMangaList(params);
          
          if (response && response.data) {
            setAllManga(response.data);
            setTotalPage(response.meta?.total_page || 1);
          }
        } catch (err) {
          console.error('Error in search:', err);
          setError('Failed to search manga. Please try again.');
          setAllManga([]);
        } finally {
          setLoading(false);
        }
      }
    }, 500); // 500ms debounce
  }, [currentType]);

  const handleTypeChange = useCallback(async (type) => {
    console.log('Type change to:', type);
    
    setCurrentType(type);
    
    // Reset ke halaman 1 saat filter berubah (sesuai dokumentasi)
    setCurrentPage(1);
    setLoading(true);
    setError(null);
    
    try {
      const params = {
        type: type,
        page: 1,
        page_size: 24,
        is_update: true,
        sort: 'latest',
        sort_order: 'desc'
      };
      
      // Preserve search query saat type change
      if (searchQuery && searchQuery.trim().length >= 2) {
        params.q = encodeURIComponent(searchQuery.trim());
      }
      
      const response = await getMangaList(params);
      
      if (response && response.data) {
        setAllManga(response.data);
        setTotalPage(response.meta?.total_page || 1);
      }
    } catch (err) {
      console.error('Error changing type:', err);
      setError('Failed to change manga type. Please try again.');
      setAllManga([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  const handlePageChange = useCallback(async (page) => {
    console.log('Page change to:', page);
    
    // Langsung update currentPage
    setCurrentPage(page);
    setLoading(true);
    setError(null);
    
    try {
      // Preserve search query saat pagination (sesuai dokumentasi)
      const params = {
        type: currentType,
        page: page,
        page_size: 24,
        is_update: true,
        sort: 'latest',
        sort_order: 'desc'
      };
      
      if (searchQuery && searchQuery.trim().length >= 2) {
        params.q = encodeURIComponent(searchQuery.trim());
      }
      
      const response = await getMangaList(params);
      
      if (response && response.data) {
        setAllManga(response.data);
        setTotalPage(response.meta?.total_page || 1);
        console.log('Page changed successfully to:', page);
      }
    } catch (err) {
      console.error('Error changing page:', err);
      setError('Failed to fetch manga data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, currentType]);

  const resetFilters = useCallback(async () => {
    console.log('Resetting all filters');
    
    // Clear semua filter state
    setSearchQuery('');
    setCurrentType('project');
    setCurrentPage(1);
    setLoading(true);
    setError(null);
    
    // Clear search timeout jika ada
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    try {
      // Fetch data dengan default parameters
      const params = {
        type: 'project',
        page: 1,
        page_size: 24,
        is_update: true,
        sort: 'latest',
        sort_order: 'desc'
      };
      
      const response = await getMangaList(params);
      
      if (response && response.data) {
        setAllManga(response.data);
        setTotalPage(response.meta?.total_page || 1);
      }
    } catch (err) {
      console.error('Error resetting filters:', err);
      setError('Failed to reset filters. Please try again.');
      setAllManga([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const refetch = useCallback(async () => {
    console.log('Refetching data with current params');
    
    setLoading(true);
    setError(null);
    
    try {
      // Preserve current state saat refetch
      const params = {
        type: currentType,
        page: currentPage,
        page_size: 24,
        is_update: true,
        sort: 'latest',
        sort_order: 'desc'
      };
      
      if (searchQuery && searchQuery.trim().length >= 2) {
        params.q = encodeURIComponent(searchQuery.trim());
      }
      
      const response = await getMangaList(params);
      
      if (response && response.data) {
        setAllManga(response.data);
        setTotalPage(response.meta?.total_page || 1);
      }
    } catch (err) {
      console.error('Error refetching data:', err);
      setError('Failed to refetch data. Please try again.');
      setAllManga([]);
    } finally {
      setLoading(false);
    }
  }, [currentType, currentPage, searchQuery]);

  useEffect(() => {
    // Initial load only - tidak depend pada fetchMangaData untuk avoid loop
    const initialLoad = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const params = {
          type: 'project',
          page: 1,
          page_size: 24,
          is_update: true,
          sort: 'latest',
          sort_order: 'desc'
        };
        
        const response = await getMangaList(params);
        
        if (response && response.data) {
          setAllManga(response.data);
          setCurrentPage(response.meta?.page || 1);
          setTotalPage(response.meta?.total_page || 1);
        }
      } catch (err) {
        console.error('Error in initial load:', err);
        setError('Failed to fetch manga data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    initialLoad();
  }, []); // Empty dependency untuk initial load only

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