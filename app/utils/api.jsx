import axios from 'axios';
import { isLocalhost } from './isLocalhost';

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
  if (params.type === 'komikcast') {
    if (!isLocalhost()) {
      throw new Error('Komikcast hanya tersedia di mode offline/local');
    }
    try {
      const page = params.page || 1;
      const take = params.page_size || 30;
      
      // Build API URL matching be.komikcast.cc structure
      let targetUrl = `https://be.komikcast.cc/series?preset=rilisan_terbaru&take=${take}&takeChapter=3&page=${page}`;
      
      if (params.q) {
        const cleanQuery = decodeURIComponent(params.q);
        targetUrl += `&title=${encodeURIComponent(cleanQuery)}`;
      }

      const response = await axios.get('/api/komikcast', {
        params: { url: targetUrl }
      });

      const resData = response.data;
      
      const mappedData = (resData.data || []).map(item => {
        const seriesData = item.data || {};
        const slug = seriesData.slug;
        const coverUrl = seriesData.coverImage;
        const rating = seriesData.rating;
        const totalChapters = seriesData.totalChapters;

        // Latest chapter from the embedded chapters array (takeChapter=3 returns up to 3)
        const latestChapter = item.chapters && item.chapters.length > 0 ? item.chapters[0] : null;
        const latestChapterNumber = latestChapter
          ? (typeof latestChapter.chapterIndex === 'number'
              ? latestChapter.chapterIndex
              : parseFloat(latestChapter.chapterIndex) || 0)
          : (totalChapters ? parseFloat(totalChapters) || 0 : 0);

        const latestChapterTime = latestChapter
          ? (latestChapter.updatedAt || latestChapter.createdAt)
          : (item.updatedAt || null);

        return {
          id: `komikcast-${slug}`,
          manga_id: `komikcast-${slug}`,
          title: seriesData.title || 'UNTITLED',
          cover_image_url: coverUrl ? `/api/proxy-image?url=${encodeURIComponent(coverUrl)}` : null,
          status: seriesData.status === 'ongoing' ? 1 : 2,
          latest_chapter_number: latestChapterNumber,
          latest_chapter_time: latestChapterTime,
          user_rate: rating ? String(rating) : null,
          format: seriesData.format || null,
        };
      });

      return {
        data: mappedData,
        meta: {
          total: resData.meta?.total || mappedData.length,
          page: resData.meta?.page || page,
          total_page: resData.meta?.lastPage || 1,
        }
      };
    } catch (error) {
      console.error('Error fetching KomikCast list:', error);
      throw new Error('Gagal memuat data dari KomikCast. Silakan coba lagi.');
    }
  }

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
  if (typeof mangaId === 'string' && mangaId.startsWith('komikcast-')) {
    if (!isLocalhost()) {
      throw new Error('Komikcast hanya tersedia di mode offline/local');
    }
    try {
      const slug = mangaId.replace('komikcast-', '');
      const targetUrl = `https://be.komikcast.cc/series/${slug}?includeMeta=true`;
      
      const response = await axios.get('/api/komikcast', {
        params: { url: targetUrl }
      });
      
      const resData = response.data;
      if (!resData || !resData.data) {
        throw new Error('Manga not found');
      }

      // API returns { status, message, data: { id, data: {...}, createdAt, updatedAt, dataMetadata, chapters } }
      const item = resData.data;
      const seriesData = item.data || {};
      const coverUrl = seriesData.coverImage;

      const mappedDetail = {
        id: `komikcast-${slug}`,
        manga_id: `komikcast-${slug}`,
        title: seriesData.title || 'UNTITLED',
        alternative_title: seriesData.nativeTitle || null,
        cover_image_url: coverUrl ? `/api/proxy-image?url=${encodeURIComponent(coverUrl)}` : null,
        status: seriesData.status === 'ongoing' ? 1 : 2,
        user_rate: seriesData.rating ? String(seriesData.rating) : null,
        views: item.dataMetadata?.totalViewsComputed || seriesData.totalViews || 0,
        author: seriesData.author || null,
        release_date: seriesData.releaseDate || null,
        latest_chapter_number: seriesData.totalChapters ? parseInt(seriesData.totalChapters) || 0 : 0,
        updated_at: item.updatedAt || null,
        description: seriesData.synopsis || '',
        taxonomy: {
          Genre: seriesData.genres?.map(g => ({ name: g.data?.name || g.name })) || [],
          Format: seriesData.format ? [{ name: seriesData.format }] : [],
          Type: seriesData.type ? [{ name: seriesData.type }] : []
        }
      };

      return {
        data: mappedDetail
      };
    } catch (error) {
      console.error('Error fetching KomikCast detail:', error);
      throw new Error('Gagal memuat detail komik dari KomikCast.');
    }
  }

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
  if (typeof mangaId === 'string' && mangaId.startsWith('komikcast-')) {
    if (!isLocalhost()) {
      throw new Error('Komikcast hanya tersedia di mode offline/local');
    }
    try {
      const slug = mangaId.replace('komikcast-', '');
      const targetUrl = `https://be.komikcast.cc/series/${slug}/chapters`;
      
      const response = await axios.get('/api/komikcast', {
        params: { url: targetUrl }
      });
      
      const resData = response.data;
      const list = resData.data || [];
      
      // Map chapters using chapterIndex (the actual field from API)
      // Each chapter: { id, data: { slug, title, images:[], ... }, createdAt, updatedAt, dataImages: {"0":"url",...}, seriesId, chapterIndex, isDraft }
      const mappedChapters = list.map(item => {
        const chapterIdx = item.chapterIndex ?? item.data?.index ?? 0;
        return {
          id: `komikcast-${slug}-${chapterIdx}`,
          chapter_id: `komikcast-${slug}-${chapterIdx}`,
          chapter_number: typeof chapterIdx === 'number' ? chapterIdx : parseFloat(chapterIdx) || 0,
          title: item.data?.title || '',
          release_date: item.createdAt || null,
        };
      });

      // Sort descending by chapter number (newest first)
      mappedChapters.sort((a, b) => b.chapter_number - a.chapter_number);

      const page = params.page || 1;
      const pageSize = params.page_size || 24;
      const startIndex = (page - 1) * pageSize;
      const paginatedData = mappedChapters.slice(startIndex, startIndex + pageSize);

      return {
        data: paginatedData,
        meta: {
          total: mappedChapters.length,
          page: page,
          total_page: Math.ceil(mappedChapters.length / pageSize) || 1,
        }
      };
    } catch (error) {
      console.error('Error fetching KomikCast chapters list:', error);
      throw new Error('Gagal memuat daftar chapter dari KomikCast.');
    }
  }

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
  if (typeof chapterId === 'string' && chapterId.startsWith('komikcast-')) {
    if (!isLocalhost()) {
      throw new Error('Komikcast hanya tersedia di mode offline/local');
    }
    try {
      const match = chapterId.match(/^komikcast-(.+)-([^-]+)$/);
      if (!match) {
        throw new Error('Format ID chapter tidak valid.');
      }
      const slug = match[1];
      const chapterIndex = match[2];

      const targetUrl = `https://be.komikcast.cc/series/${slug}/chapters/${chapterIndex}`;
      
      const response = await axios.get('/api/komikcast', {
        params: { url: targetUrl }
      });
      
      const resData = response.data;
      if (!resData || !resData.data) {
        throw new Error('Chapter not found');
      }

      const item = resData.data;
      
      // Extract images: try item.data.images (array) first, fallback to item.dataImages (object)
      let images = [];
      if (item.data?.images && Array.isArray(item.data.images) && item.data.images.length > 0) {
        images = item.data.images;
      } else {
        const dataImages = item.dataImages || {};
        images = Object.keys(dataImages)
          .sort((a, b) => parseInt(a) - parseInt(b))
          .map(key => dataImages[key]);
      }

      const mappedChapter = {
        id: chapterId,
        chapter_id: chapterId,
        chapter_number: parseFloat(chapterIndex) || 0,
        manga_id: `komikcast-${slug}`,
        title: item.data?.title || null,
        images: images,
        is_komikcast: true
      };

      return {
        data: mappedChapter
      };
    } catch (error) {
      console.error('Error fetching KomikCast chapter detail:', error);
      throw new Error('Gagal memuat detail chapter dari KomikCast.');
    }
  }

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