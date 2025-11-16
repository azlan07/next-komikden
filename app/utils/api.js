import axios from 'axios';

const BASE_URL = 'https://api.shngm.io/v1';
const COMMENT_BASE_URL = 'https://commento.shngm.io/api';

// Create axios instance for manga API
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Create axios instance for comments API
const commentClient = axios.create({
  baseURL: COMMENT_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// API Functions

/**
 * Get manga list with various filters
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number (default: 1)
 * @param {number} params.page_size - Items per page (default: 24)
 * @param {string} params.type - Filter type ('project' | 'mirror')
 * @param {boolean} params.is_update - Filter for updates
 * @param {string} params.sort - Sort method ('latest')
 * @param {string} params.sort_order - Sort order ('desc' | 'asc')
 * @param {string} params.format - Content format ('manhwa')
 * @param {boolean} params.is_recommended - Filter for recommended
 * @param {string} params.q - Search query
 */
export const getMangaList = async (params = {}) => {
  try {
    const response = await apiClient.get('/manga/list', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching manga list:', error);
    throw error;
  }
};

/**
 * Get manga detail by ID
 * @param {string} mangaId - Manga ID
 */
export const getMangaDetail = async (mangaId) => {
  try {
    const response = await apiClient.get(`/manga/detail/${mangaId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching manga detail:', error);
    throw error;
  }
};

/**
 * Get chapter list by manga ID
 * @param {string} mangaId - Manga ID
 * @param {Object} params - Query parameters
 */
export const getChapterList = async (mangaId, params = {}) => {
  try {
    const response = await apiClient.get(`/chapter/${mangaId}/list`, { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching chapter list:', error);
    throw error;
  }
};

/**
 * Get chapter detail by ID
 * @param {string} chapterId - Chapter ID
 */
export const getChapterDetail = async (chapterId) => {
  try {
    const response = await apiClient.get(`/chapter/detail/${chapterId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching chapter detail:', error);
    throw error;
  }
};

/**
 * Get comments for a chapter
 * @param {string} chapterId - Chapter ID
 * @param {Object} params - Query parameters
 */
export const getComments = async (chapterId, params = {}) => {
  try {
    const defaultParams = {
      path: `chapter%2F${chapterId}`,
      pageSize: 10,
      page: 1,
      lang: 'en',
      sortBy: 'insertedAt_desc',
      ...params
    };
    
    const response = await commentClient.get('/comment', { params: defaultParams });
    return response.data;
  } catch (error) {
    console.error('Error fetching comments:', error);
    throw error;
  }
};

export { apiClient, commentClient };