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

  const buildParams = useCallback((overrides = {}) => {
    const params = {
      type: overrides.type ?? currentType,
      page: overrides.page ?? currentPage,
      page_size: 24,
      is_update: true,
      sort: 'latest',
      sort_order: 'desc'
    };

    const q = overrides.query ?? searchQuery;
    if (q && q.trim().length >= 2) {
      params.q = encodeURIComponent(q.trim());
    }

    return params;
  }, [currentType, currentPage, searchQuery]);

  const executeFetch = useCallback(async (params, signal) => {
    setLoading(true);
    setError(null);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      const result = await fetchMangaData(params, abortControllerRef.current.signal);
      if (result) {
        setAllManga(result.data);
        setTotalPage(result.totalPage);
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('Gagal mengambil data manga. Silakan coba lagi.');
        setAllManga([]);
      }
    } finally {
      setLoading(false);
    }
  }, [fetchMangaData]);

  const handleSearch = useCallback((query) => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(async () => {
      if (query.length >= 2 || query.length === 0) {
        setSearchQuery(query);
        await executeFetch(buildParams({ query, page: 1 }));
      }
    }, 500);
  }, [buildParams, executeFetch]);

  const handleTypeChange = useCallback(async (type) => {
    setCurrentType(type);
    try {
      localStorage.setItem('manga_filter_type', type);
    } catch (e) {
      console.warn('Failed to save filter type to localStorage:', e);
    }
    await executeFetch(buildParams({ type, page: 1 }));
  }, [buildParams, executeFetch]);

  const handlePageChange = useCallback(async (page) => {
    setCurrentPage(page);
    await executeFetch(buildParams({ page }));
  }, [buildParams, executeFetch]);

  const resetFilters = useCallback(async () => {
    setSearchQuery('');
    setCurrentType('project');
    try {
      localStorage.setItem('manga_filter_type', 'project');
    } catch (e) {
      console.warn('Failed to reset filter type in localStorage:', e);
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    await executeFetch(buildParams({ type: 'project', page: 1, query: '' }));
  }, [buildParams, executeFetch]);

  const refetch = useCallback(async () => {
    await executeFetch(buildParams());
  }, [buildParams, executeFetch]);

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