import { isLocalhost } from './isLocalhost';
import { COMMENT_LIMIT, REACTIONS } from './discussion.mjs';

const BASE_URL = 'https://api.shinigami.io/v1';
const DISCUSSION_URL = 'https://api.shinigami.io/comment/api/v2';

/**
 * Fetch komikcast — hanya bisa dari localhost (residential IP).
 * Vercel/datacenter IPs diblokir Cloudflare.
 */
function requestSignal(signal) {
  const timeout = AbortSignal.timeout(12000);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

async function discussionRequest(path, { params, body, guest, signal } = {}) {
  const url = new URL(DISCUSSION_URL + path);
  if (params) url.search = new URLSearchParams(params);
  const headers = {};
  if (guest) headers['X-Komentar-Guest'] = guest;
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch(url, {
    method: body ? 'POST' : 'GET',
    body: body ? JSON.stringify(body) : undefined,
    headers,
    credentials: 'omit',
    cache: 'no-store',
    signal: requestSignal(signal),
  });
  if (!response.ok) {
    const error = new Error('API diskusi gagal mengirim data.');
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export async function getComments(pageKey, sort, offset, signal) {
  const params = { page_key: pageKey, offset, limit: COMMENT_LIMIT };
  if (sort) params.sort_by = sort;
  const response = await discussionRequest('/comments', { params, signal });
  if (!Array.isArray(response?.comments) || !Number.isSafeInteger(response.roots_count) || response.roots_count < 0) {
    throw new Error('Daftar komentar tidak valid.');
  }
  return response;
}

function checkReactions(response) {
  if (!response?.reactions || typeof response.reactions !== 'object'
      || (response.my_reaction !== null && !REACTIONS.some(({ id }) => id === response.my_reaction))) {
    throw new Error('Data reaksi tidak valid.');
  }
  return response;
}

export async function getPageReactions(pageKey, guest, signal) {
  return checkReactions(await discussionRequest('/pages/reactions', { params: { page_key: pageKey }, guest, signal }));
}

export async function createGuestReaction(signal) {
  const { credential } = await discussionRequest('/pages/reactions/guest', { body: {}, signal });
  if (typeof credential !== 'string' || !credential) throw new Error('Kredensial reaksi tamu tidak valid.');
  return credential;
}

export async function savePageReaction(pageKey, reactionId, guest, signal) {
  const body = reactionId === null
    ? { action: 'clear', page_key: pageKey }
    : { action: 'set', page_key: pageKey, reaction_id: reactionId };
  return checkReactions(await discussionRequest('/pages/reactions', { body, guest, signal }));
}

const fetchKomikcast = async (targetUrl, signal) => {
  if (!isLocalhost()) throw new Error('Komikcast hanya tersedia di mode lokal.');
  const response = await fetch(targetUrl, { signal: requestSignal(signal) });
  if (!response.ok) throw new Error('Sumber KomikCast gagal mengirim data.');
  return response.json();
};

async function getData(path, params, signal) {
  const url = new URL(BASE_URL + path);
  if (params) url.search = new URLSearchParams(params).toString();
  const response = await fetch(url, { signal: requestSignal(signal) });
  if (!response.ok) throw new Error('Sumber komik gagal mengirim data.');
  const data = await response.json();
  if (data?.retcode !== 0) throw new Error('Sumber komik gagal mengirim data.');
  return data;
}

export const getMangaList = async (params = {}, signal) => {
  if (params.type === 'komikcast') {
    if (!isLocalhost()) {
      throw new Error('Komikcast hanya tersedia di mode offline/local');
    }
    try {
      const page = params.page || 1;
      const take = params.page_size || 30;

      let targetUrl = `https://be.komikcast.cc/series?preset=rilisan_terbaru&take=${take}&takeChapter=3&page=${page}`;

      if (params.q) {
        targetUrl += `&title=${encodeURIComponent(params.q)}`;
      }

      const resData = await fetchKomikcast(targetUrl, signal);

      const mappedData = (resData.data || []).map(item => {
        const seriesData = item.data || {};
        const slug = seriesData.slug;
        const coverUrl = seriesData.coverImage;
        const rating = seriesData.rating;
        const totalChapters = seriesData.totalChapters;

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
          cover_image_url: coverUrl || null,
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

  return getData('/manga/list', params, signal);
};

export const getMangaDetail = async (mangaId, signal) => {
  if (typeof mangaId === 'string' && mangaId.startsWith('komikcast-')) {
    if (!isLocalhost()) {
      throw new Error('Komikcast hanya tersedia di mode offline/local');
    }
    try {
      const slug = encodeURIComponent(mangaId.slice(10));
      const targetUrl = `https://be.komikcast.cc/series/${slug}?includeMeta=true`;

      const resData = await fetchKomikcast(targetUrl, signal);
      if (!resData || !resData.data) {
        throw new Error('Manga not found');
      }

      const item = resData.data;
      const seriesData = item.data || {};
      const coverUrl = seriesData.coverImage;

      const mappedDetail = {
        id: `komikcast-${slug}`,
        manga_id: `komikcast-${slug}`,
        title: seriesData.title || 'UNTITLED',
        alternative_title: seriesData.nativeTitle || null,
        cover_image_url: coverUrl || null,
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

      return { data: mappedDetail };
    } catch (error) {
      console.error('Error fetching KomikCast detail:', error);
      throw new Error('Gagal memuat detail komik dari KomikCast.');
    }
  }

  return getData(`/manga/detail/${encodeURIComponent(mangaId)}`, undefined, signal);
};

export const getChapterList = async (mangaId, params = {}, signal) => {
  if (typeof mangaId === 'string' && mangaId.startsWith('komikcast-')) {
    if (!isLocalhost()) {
      throw new Error('Komikcast hanya tersedia di mode offline/local');
    }
    try {
      const slug = encodeURIComponent(mangaId.slice(10));
      const targetUrl = `https://be.komikcast.cc/series/${slug}/chapters`;

      const resData = await fetchKomikcast(targetUrl, signal);
      const list = resData.data || [];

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

      const direction = params.sort_order === 'asc' ? 1 : -1;
      mappedChapters.sort((a, b) => direction * (a.chapter_number - b.chapter_number));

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

  return getData(`/chapter/${encodeURIComponent(mangaId)}/list`, params, signal);
};

export const getChapterDetail = async (chapterId, signal) => {
  if (typeof chapterId === 'string' && chapterId.startsWith('komikcast-')) {
    if (!isLocalhost()) {
      throw new Error('Komikcast hanya tersedia di mode offline/local');
    }
    try {
      const match = chapterId.match(/^komikcast-(.+)-(\d+(?:\.\d+)?)$/);
      if (!match) {
        throw new Error('Format ID chapter tidak valid.');
      }
      const slug = encodeURIComponent(match[1]);
      const chapterIndex = match[2];

      const targetUrl = `https://be.komikcast.cc/series/${slug}/chapters/${chapterIndex}`;

      const resData = await fetchKomikcast(targetUrl, signal);
      if (!resData || !resData.data) {
        throw new Error('Chapter not found');
      }

      const item = resData.data;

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

      return { data: mappedChapter };
    } catch (error) {
      console.error('Error fetching KomikCast chapter detail:', error);
      throw new Error('Gagal memuat detail chapter dari KomikCast.');
    }
  }

  return getData(`/chapter/detail/${encodeURIComponent(chapterId)}`, undefined, signal);
};

export const getTaxonomy = (type, signal) => getData('/taxonomy/list', { type }, signal);
export const getSimilarManga = (id, signal) => getData(`/manga/${encodeURIComponent(id)}/similar`, undefined, signal);
export const getReviews = (id, signal) => getData('/posts', { manga_id: id, kind: 'review', limit: 20 }, signal);
export const addChapterView = (mangaId, chapterId) => fetch(`${BASE_URL}/chapter/add-view`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ manga_id: mangaId, chapter_id: chapterId }),
  signal: requestSignal(),
});
