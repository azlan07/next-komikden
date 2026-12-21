import { chapterHref } from './catalog.mjs';
import { requestSignal } from './requestSignal.mjs';

let downloadsStore = null;
const running = new Map();

async function getDownloadsStore() {
  if (!downloadsStore) {
    const { default: localforage } = await import('localforage');
    downloadsStore = localforage.createInstance({
      name: 'komikden',
      storeName: 'downloads',
    });
  }
  return downloadsStore;
}

/**
 * Store chapter images as blobs for offline reading. The PDF is built on export.
 *
 * @param {Object} mangaInfo  - Information about the manga.
 * @param {Object} chapterData - Information about the chapter.
 * @param {Array}  images     - Array of image objects or URL strings.
 * @param {Function} onProgress - Callback for progress updates (0-100).
 * @returns {Promise<{offlineReady: boolean}>}
 */
export async function downloadChapterToPDF(mangaInfo, chapterData, images, onProgress) {
  // A remounted button must join the running download instead of starting another.
  const key = chapterData?.id || chapterData?.chapter_id || chapterData?._id;
  if (!running.has(key)) {
    running.set(key, saveChapter(mangaInfo, chapterData, images, onProgress).finally(() => running.delete(key)));
  }
  return running.get(key);
}

async function saveChapter(mangaInfo, chapterData, images, onProgress) {
  if (!images || images.length === 0) throw new Error('No images to download.');
  if (!mangaInfo || !chapterData) throw new Error('Missing manga or chapter metadata.');

  const store = await getDownloadsStore();
  // Ask the browser not to evict downloads; refusal is fine.
  navigator.storage?.persist?.().catch(() => {});

  const idValue = chapterData.id || chapterData.chapter_id || chapterData._id;
  const chapterId = idValue ? idValue.toString() : `ch_${Date.now()}`;

  const mangaIdValue = mangaInfo.id || mangaInfo.manga_id || mangaInfo._id;
  const mangaId = mangaIdValue ? mangaIdValue.toString() : `mg_${Date.now()}`;

  // ── Cover: reuse the thumbnail of a sibling chapter of the same manga ──
  let coverUrl = '';
  try {
    const cRawUrl = mangaInfo.cover_image_url || mangaInfo.cover_url || mangaInfo.coverUrl || '';
    await store.iterate((value, key) => {
      if (key.startsWith('chapter_') && value.mangaId === mangaId && value.coverUrl?.startsWith('data:')) {
        coverUrl = value.coverUrl;
        return false; // break
      }
    });
    if (!coverUrl && cRawUrl) coverUrl = await coverThumbnail(cRawUrl).catch(() => cRawUrl);
  } catch (e) {
    console.warn('Cover cache lookup failed:', e);
  }

  const pages = [];
  for (let i = 0; i < images.length; i++) {
    if (onProgress) onProgress(Math.round((i / images.length) * 100));

    const blob = await fetchImage(images[i].url || images[i]).catch(() => {
      throw new Error(`Gambar halaman ${i + 1} gagal dimuat.`);
    });
    (await createImageBitmap(blob)).close(); // rejects a response that is not a readable image
    pages.push(blob);
  }

  if (onProgress) onProgress(100);

  await store.setItem(`chapter_${chapterId}`, {
    id: chapterId,
    mangaId,
    mangaTitle: mangaInfo.title,
    chapterTitle: chapterData.chapter_title || chapterData.title || `Chapter ${chapterData.chapter_number}`,
    chapterNumber: chapterData.chapter_number,
    coverUrl,
    images: pages,
    downloadedAt: new Date().toISOString(),
    sizeBytes: pages.reduce((total, page) => total + page.size, 0),
  });

  try {
    await cacheOfflineReader(chapterId);
    return { offlineReady: true };
  } catch {
    // The images are stored; the downloads page retries the reader shell.
    return { offlineReady: false };
  }
}

/** Records written before blobs were stored already carry `blob` and base64 images. */
export async function buildPdfBlob(item) {
  if (item.blob) return item.blob;
  const { default: jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();

  for (let i = 0; i < item.images.length; i++) {
    const data = typeof item.images[i] === 'string' ? item.images[i] : await blobToBase64(item.images[i]);
    const img = await loadImage(data);
    const height = (img.height / img.width) * pageWidth;
    if (i === 0) pdf.deletePage(1);
    pdf.addPage([pageWidth, height], 'portrait');
    pdf.addImage(data, 'JPEG', 0, 0, pageWidth, height, undefined, 'FAST');
  }
  return pdf.output('blob');
}

// ── Private helpers ──────────────────────────────────────────────────────────

async function fetchImage(url) {
  const response = await fetch(url, { signal: requestSignal(undefined, 30000) });
  if (!response.ok) throw new Error('Gambar gagal dimuat.');
  return response.blob();
}

// Full-size covers reach several MB; the library only shows a thumbnail.
async function coverThumbnail(url) {
  const bitmap = await createImageBitmap(await fetchImage(url));
  const canvas = document.createElement('canvas');
  canvas.width = Math.min(240, bitmap.width);
  canvas.height = Math.round((bitmap.height / bitmap.width) * canvas.width);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.8);
}

export async function cacheOfflineReader(chapterId) {
  if (!('caches' in window)) return;
  const cache = await caches.open('komikden-offline-readers-v1');
  const paths = [chapterHref(chapterId, true)];
  if (!(await cache.match('/downloads/'))) paths.push('/downloads/');

  for (const path of paths) {
    const url = new URL(path, window.location.origin);
    const response = await fetch(url, { cache: 'reload', headers: { accept: 'text/html' } });
    if (!response.ok) throw new Error('Reader offline gagal disiapkan.');

    const html = new DOMParser().parseFromString(await response.clone().text(), 'text/html');
    const resources = [...html.querySelectorAll('script[src], link[rel="stylesheet"][href], link[rel="preload"][as="script"][href]')]
      .map(node => new URL(node.getAttribute('src') || node.getAttribute('href'), url))
      .filter(asset => asset.origin === url.origin && asset.pathname.startsWith('/_next/static/'));
    const uncached = [];
    for (const resource of new Set(resources.map(asset => asset.href))) {
      if (!(await cache.match(resource))) uncached.push(resource);
    }
    await cache.addAll(uncached);
    await cache.put(url, response);
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
