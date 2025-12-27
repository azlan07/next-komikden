import axios from 'axios';

const BASE_URL = 'https://api.shngm.io/v1';
const COMMENT_BASE_URL = 'https://commento.shngm.io/api';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  validateStatus: (status) => status < 500,
  maxRedirects: 5,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      error.message = 'Request timeout. Please check your connection.';
    } else if (error.code === 'ERR_NETWORK') {
      error.message = 'Network error. Please check your internet connection.';
    } else if (error.response?.status >= 500) {
      error.message = 'Server error. Please try again later.';
    }
    return Promise.reject(error);
  }
);

const commentClient = axios.create({
  baseURL: COMMENT_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  validateStatus: (status) => status < 500,
  maxRedirects: 3,
});

const retryRequest = async (requestFn, maxRetries = 2, delay = 1000) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await requestFn();
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }

      const shouldRetry =
        error.code === 'ECONNABORTED' ||
        error.code === 'ERR_NETWORK' ||
        error.code === 'NETWORK_ERROR' ||
        error.message.includes('timeout') ||
        error.message.includes('Network Error') ||
        error.response?.status >= 500;

      if (shouldRetry) {
        await new Promise(resolve => setTimeout(resolve, delay * attempt));
        continue;
      }

      throw error;
    }
  }
};

const fetchWithFallback = async (url, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers
      },
      ...options
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Request timeout. Please check your connection.');
    }
    throw error;
  }
};

export const getMangaList = async (params = {}) => {
  try {
    return await retryRequest(
      () => apiClient.get('/manga/list', { params })
    ).then(response => response.data);
  } catch (error) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `${BASE_URL}/manga/list${queryString ? `?${queryString}` : ''}`;

      const fallbackData = await fetchWithFallback(url);
      return fallbackData;
    } catch (fallbackError) {
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        throw new Error('Request timeout. Please check your connection and try again.');
      } else if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
        throw new Error('Network error. Please check your internet connection.');
      } else if (error.response?.status >= 500) {
        throw new Error('Server is temporarily unavailable. Please try again later.');
      }

      throw new Error('Unable to connect to server. Please try again later.');
    }
  }
};

export const getMangaDetail = async (mangaId) => {
  try {
    return await retryRequest(
      () => apiClient.get(`/manga/detail/${mangaId}`)
    ).then(response => response.data);
  } catch (error) {
    try {
      const url = `${BASE_URL}/manga/detail/${mangaId}`;
      const fallbackData = await fetchWithFallback(url);
      return fallbackData;
    } catch (fallbackError) {
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        throw new Error('Request timeout. Please check your connection and try again.');
      } else if (error.response?.status === 404) {
        throw new Error('Manga not found.');
      }

      throw new Error('Unable to load manga details. Please try again later.');
    }
  }
};

export const getChapterList = async (mangaId, params = {}) => {
  try {
    return await retryRequest(
      () => apiClient.get(`/chapter/${mangaId}/list`, { params })
    ).then(response => response.data);
  } catch (error) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `${BASE_URL}/chapter/${mangaId}/list${queryString ? `?${queryString}` : ''}`;
      const fallbackData = await fetchWithFallback(url);
      return fallbackData;
    } catch (fallbackError) {
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        throw new Error('Request timeout. Please check your connection and try again.');
      }

      throw new Error('Unable to load chapters. Please try again later.');
    }
  }
};

export const getChapterDetail = async (chapterId) => {
  try {
    return await retryRequest(
      () => apiClient.get(`/chapter/detail/${chapterId}`)
    ).then(response => response.data);
  } catch (error) {
    try {
      const url = `${BASE_URL}/chapter/detail/${chapterId}`;
      const fallbackData = await fetchWithFallback(url);
      return fallbackData;
    } catch (fallbackError) {
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        throw new Error('Request timeout. Please check your connection and try again.');
      } else if (error.response?.status === 404) {
        throw new Error('Chapter not found.');
      }

      throw new Error('Unable to load chapter. Please try again later.');
    }
  }
};

export const getComments = async (chapterId, params = {}) => {
  try {
    const defaultParams = {
      path: `chapter/${chapterId}`,
      pageSize: params.pageSize || 10,
      page: params.page || 1,
      lang: params.lang || 'en',
      sortBy: params.sortBy || 'like_desc',
      ...params
    };

    return await retryRequest(
      () => commentClient.get('/comment', { params: defaultParams }),
      2
    ).then(response => response.data);
  } catch (error) {
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      throw new Error('Comments could not be loaded due to network timeout.');
    }
    throw error;
  }
};

export { apiClient, commentClient };