let downloadsStore = null;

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
 * Download chapter images, compile to PDF, and store in localforage.
 * Cover image is only fetched if not already cached from a previous download
 * of the same manga.
 *
 * @param {Object} mangaInfo  - Information about the manga.
 * @param {Object} chapterData - Information about the chapter.
 * @param {Array}  images     - Array of image objects or URL strings.
 * @param {Function} onProgress - Callback for progress updates (0-100).
 * @returns {Promise<Object>} downloadData
 */
export async function downloadChapterToPDF(mangaInfo, chapterData, images, onProgress) {
  if (!images || images.length === 0) throw new Error('No images to download.');
  if (!mangaInfo || !chapterData) throw new Error('Missing manga or chapter metadata.');

  // Dynamically load heavy dependencies on-demand to improve initial bundle sizes and JS compilation times
  const [ { default: jsPDF }, store ] = await Promise.all([
    import('jspdf'),
    getDownloadsStore()
  ]);

  const idValue = chapterData.id || chapterData.chapter_id || chapterData._id;
  const chapterId = idValue ? idValue.toString() : `ch_${Date.now()}`;

  const mangaIdValue = mangaInfo.id || mangaInfo.manga_id || mangaInfo._id;
  const mangaId = mangaIdValue ? mangaIdValue.toString() : `mg_${Date.now()}`;

  // ── Cover: reuse cached base64 from a sibling chapter of the same manga ──
  let coverUrl = '';
  try {
    const cRawUrl = mangaInfo.cover_image_url || mangaInfo.cover_url || mangaInfo.coverUrl || '';
    // Try to find a previously cached cover for this manga
    let cachedCover = null;
    await store.iterate((value, key) => {
      if (key.startsWith('chapter_') && value.mangaId === mangaId && value.coverUrl) {
        cachedCover = value.coverUrl;
        return false; // break
      }
    });

    if (cachedCover) {
      // Reuse the already-downloaded base64 cover
      coverUrl = cachedCover;
    } else if (cRawUrl) {
      // First download for this manga → fetch and convert
      try {
        const proxyCoverUrl = `/api/proxy-image?url=${encodeURIComponent(cRawUrl)}`;
        const cRes = await fetch(proxyCoverUrl);
        if (cRes.ok) {
          const cBlob = await cRes.blob();
          coverUrl = await blobToBase64(cBlob);
        } else {
          coverUrl = cRawUrl; // fallback to URL
        }
      } catch (e) {
        console.warn('Failed to fetch cover image, using URL fallback:', e);
        coverUrl = cRawUrl;
      }
    }
  } catch (e) {
    console.warn('Cover cache lookup failed:', e);
    coverUrl = mangaInfo.cover_url || mangaInfo.coverUrl || '';
  }

  // ── PDF compilation ──
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'px',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const imagesBase64 = [];

  for (let i = 0; i < images.length; i++) {
    if (onProgress) onProgress(Math.round((i / images.length) * 100));

    try {
      const url = images[i].url || images[i];
      const proxyUrl = `/api/proxy-image?url=${encodeURIComponent(url)}`;
      const response = await fetch(proxyUrl);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const blob = await response.blob();
      const base64data = await blobToBase64(blob);

      const img = await loadImage(base64data);
      const scaledHeight = (img.height / img.width) * pageWidth;

      if (i === 0) {
        pdf.deletePage(1);
        pdf.addPage([pageWidth, scaledHeight], 'portrait');
      } else {
        pdf.addPage([pageWidth, scaledHeight], 'portrait');
      }

      pdf.addImage(base64data, 'JPEG', 0, 0, pageWidth, scaledHeight);
      imagesBase64.push(base64data);
    } catch (err) {
      console.warn(`Skipping page ${i + 1}:`, err.message);
    }
  }

  if (onProgress) onProgress(100);

  const pdfBlob = pdf.output('blob');

  const downloadData = {
    id: chapterId,
    mangaId,
    mangaTitle: mangaInfo.title,
    chapterTitle: chapterData.title || `Chapter ${chapterData.chapter_number}`,
    chapterNumber: chapterData.chapter_number,
    coverUrl,
    blob: pdfBlob,
    images: imagesBase64,
    downloadedAt: new Date().toISOString(),
    sizeBytes: pdfBlob.size,
  };

  await store.setItem(`chapter_${chapterId}`, downloadData);

  return downloadData;
}

// ── Private helpers ──────────────────────────────────────────────────────────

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
