import axios from 'axios';

const BASE_URL = 'https://api.shngm.io/v1';
const COMMENT_BASE_URL = 'https://commento.shngm.io/api';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000, // Reduced timeout
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    // Removed User-Agent header karena tidak diizinkan di browser
  },
  // Add axios specific configurations
  validateStatus: (status) => status < 500, // Don't throw on 4xx errors
  maxRedirects: 5,
});

apiClient.interceptors.request.use((config) => {
  console.log(`Making request to: ${config.url}`);
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: error.message,
      code: error.code
    });
    
    if (error.code === 'ECONNABORTED') {
      console.warn('Request timeout for:', error.config?.url);
      error.message = 'Request timeout. Please check your connection.';
    } else if (error.code === 'ERR_NETWORK') {
      console.warn('Network error for:', error.config?.url);
      error.message = 'Network error. Please check your internet connection.';
    } else if (error.response?.status >= 500) {
      console.warn('Server error for:', error.config?.url);
      error.message = 'Server error. Please try again later.';
    }
    return Promise.reject(error);
  }
);

const commentClient = axios.create({
  baseURL: COMMENT_BASE_URL,
  timeout: 10000, // Shorter timeout for comments
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    // Removed User-Agent header karena tidak diizinkan di browser
  },
  validateStatus: (status) => status < 500,
  maxRedirects: 3,
});

const retryRequest = async (requestFn, maxRetries = 2, delay = 1000) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await requestFn();
    } catch (error) {
      console.log(`Attempt ${attempt}/${maxRetries} failed:`, error.message);
      
      if (attempt === maxRetries) {
        throw error;
      }
      
      // Retry only on network/timeout errors
      const shouldRetry = 
        error.code === 'ECONNABORTED' || 
        error.code === 'ERR_NETWORK' ||
        error.code === 'NETWORK_ERROR' ||
        error.message.includes('timeout') ||
        error.message.includes('Network Error') ||
        error.response?.status >= 500;
        
      if (shouldRetry) {
        console.warn(`Request failed, retrying... (${attempt}/${maxRetries}):`, error.message);
        await new Promise(resolve => setTimeout(resolve, delay * attempt));
        continue;
      }
      
      throw error;
    }
  }
};

// Fallback function using fetch API
const fetchWithFallback = async (url, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        // Removed User-Agent header karena tidak diizinkan di browser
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
    console.log('Fetching manga list with params:', params);
    return await retryRequest(
      () => apiClient.get('/manga/list', { params })
    ).then(response => response.data);
  } catch (error) {
    console.error('Axios request failed, trying fetch fallback:', error.message);
    
    // Try fetch API as fallback
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `${BASE_URL}/manga/list${queryString ? `?${queryString}` : ''}`;
      console.log('Fallback fetch URL:', url);
      
      const fallbackData = await fetchWithFallback(url);
      console.log('✅ Fallback fetch succeeded');
      return fallbackData;
    } catch (fallbackError) {
      console.error('❌ Both axios and fetch failed:', fallbackError.message);
      
      // Provide specific error messages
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
    console.error('Axios request failed for manga detail, trying fetch fallback:', error.message);
    
    try {
      const url = `${BASE_URL}/manga/detail/${mangaId}`;
      const fallbackData = await fetchWithFallback(url);
      console.log('✅ Manga detail fallback fetch succeeded');
      return fallbackData;
    } catch (fallbackError) {
      console.error('❌ Both axios and fetch failed for manga detail');
      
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
    console.error('Axios request failed for chapter list, trying fetch fallback:', error.message);
    
    try {
      const queryString = new URLSearchParams(params).toString();
      const url = `${BASE_URL}/chapter/${mangaId}/list${queryString ? `?${queryString}` : ''}`;
      const fallbackData = await fetchWithFallback(url);
      console.log('✅ Chapter list fallback fetch succeeded');
      return fallbackData;
    } catch (fallbackError) {
      console.error('❌ Both axios and fetch failed for chapter list');
      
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
    console.error('Axios request failed for chapter detail, trying fetch fallback:', error.message);
    
    try {
      const url = `${BASE_URL}/chapter/detail/${chapterId}`;
      const fallbackData = await fetchWithFallback(url);
      console.log('✅ Chapter detail fallback fetch succeeded');
      return fallbackData;
    } catch (fallbackError) {
      console.error('❌ Both axios and fetch failed for chapter detail');
      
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
    console.error('Error fetching comments:', error);
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      throw new Error('Comments could not be loaded due to network timeout.');
    }
    throw error;
  }
};

export { apiClient, commentClient };