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
  const abortControllerRef = useRef(null);

  const fetchMangaData = useCallback(async (params, signal) => {
    try {
      const response = await getMangaList(params);

      if (signal?.aborted) return null;

      if (response && response.data) {
        return {
          data: response.data,
          totalPage: response.meta?.total_page || 1,
          page: response.meta?.page || params.page
        };
      }
      return null;
    } catch (err) {
      if (signal?.aborted) return null;
      throw err;
    }
  }, []);

  const handleSearch = useCallback(async (query) => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(async () => {
      if (query.length >= 2 || query.length === 0) {
        setSearchQuery(query);
        setCurrentPage(1);
        setLoading(true);
        setError(null);

        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();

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

          const result = await fetchMangaData(params, abortControllerRef.current.signal);

          if (result) {
            setAllManga(result.data);
            setTotalPage(result.totalPage);
          }
        } catch (err) {
          if (err.name !== 'AbortError') {
            setError('Failed to search manga. Please try again.');
            setAllManga([]);
          }
        } finally {
          setLoading(false);
        }
      }
    }, 500);
  }, [currentType, fetchMangaData]);

  const handleTypeChange = useCallback(async (type) => {
    setCurrentType(type);
    try {
      localStorage.setItem('manga_filter_type', type);
    } catch (e) {
      console.warn('Failed to save filter type to localStorage:', e);
    }
    setCurrentPage(1);
    setLoading(true);
    setError(null);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      const params = {
        type: type,
        page: 1,
        page_size: 24,
        is_update: true,
        sort: 'latest',
        sort_order: 'desc'
      };

      if (searchQuery && searchQuery.trim().length >= 2) {
        params.q = encodeURIComponent(searchQuery.trim());
      }

      const result = await fetchMangaData(params, abortControllerRef.current.signal);

      if (result) {
        setAllManga(result.data);
        setTotalPage(result.totalPage);
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('Failed to change manga type. Please try again.');
        setAllManga([]);
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, fetchMangaData]);

  const handlePageChange = useCallback(async (page) => {
    setCurrentPage(page);
    setLoading(true);
    setError(null);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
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

      const result = await fetchMangaData(params, abortControllerRef.current.signal);

      if (result) {
        setAllManga(result.data);
        setTotalPage(result.totalPage);
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('Failed to fetch manga data. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, currentType, fetchMangaData]);

  const resetFilters = useCallback(async () => {
    setSearchQuery('');
    setCurrentType('project');
    try {
      localStorage.setItem('manga_filter_type', 'project');
    } catch (e) {
      console.warn('Failed to reset filter type in localStorage:', e);
    }
    setCurrentPage(1);
    setLoading(true);
    setError(null);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      const params = {
        type: 'project',
        page: 1,
        page_size: 24,
        is_update: true,
        sort: 'latest',
        sort_order: 'desc'
      };

      const result = await fetchMangaData(params, abortControllerRef.current.signal);

      if (result) {
        setAllManga(result.data);
        setTotalPage(result.totalPage);
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('Failed to reset filters. Please try again.');
        setAllManga([]);
      }
    } finally {
      setLoading(false);
    }
  }, [fetchMangaData]);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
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

      const result = await fetchMangaData(params, abortControllerRef.current.signal);

      if (result) {
        setAllManga(result.data);
        setTotalPage(result.totalPage);
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('Failed to refetch data. Please try again.');
        setAllManga([]);
      }
    } finally {
      setLoading(false);
    }
  }, [currentType, currentPage, searchQuery, fetchMangaData]);

  useEffect(() => {
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const initialLoad = async () => {
      setLoading(true);
      setError(null);

      try {
        let initialType = 'project';
        try {
          const stored = localStorage.getItem('manga_filter_type');
          if (stored) {
            initialType = stored;
            setCurrentType(stored);
          }
        } catch (e) {
          console.warn('Failed to load filter type from localStorage:', e);
        }

        const params = {
          type: initialType,
          page: 1,
          page_size: 24,
          is_update: true,
          sort: 'latest',
          sort_order: 'desc'
        };

        const result = await fetchMangaData(params, controller.signal);

        if (result) {
          setAllManga(result.data);
          setCurrentPage(result.page);
          setTotalPage(result.totalPage);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Failed to fetch manga data. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    initialLoad();

    return () => {
      controller.abort();
    };
  }, [fetchMangaData]);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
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