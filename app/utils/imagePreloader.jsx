'use client';

// Image cache untuk menghindari reload yang sama
const imageCache = new Map();
const preloadQueue = new Set();

export const preloadImages = (imageUrls, currentIndex = 0, preloadCount = 5) => {
  if (!imageUrls || !Array.isArray(imageUrls)) return;

  const startIndex = Math.max(0, currentIndex);
  const endIndex = Math.min(startIndex + preloadCount, imageUrls.length - 1);

  for (let i = startIndex; i <= endIndex; i++) {
    if (imageUrls[i]) {
      const imageUrl = typeof imageUrls[i] === 'string' ? imageUrls[i] : imageUrls[i].url;

      // Skip jika sudah di-cache atau sedang diproses
      if (imageCache.has(imageUrl) || preloadQueue.has(imageUrl)) {
        continue;
      }

      preloadQueue.add(imageUrl);

      const img = new Image();
      img.src = imageUrl;

      img.onload = () => {
        imageCache.set(imageUrl, true);
        preloadQueue.delete(imageUrl);
        if (process.env.NODE_ENV === 'development') {
          console.log(`✓ Preloaded image ${i}`);
        }
      };

      img.onerror = () => {
        preloadQueue.delete(imageUrl);
        if (process.env.NODE_ENV === 'development') {
          console.warn(`✗ Failed to preload image ${i}`);
        }
      };
    }
  }
};

export const checkImageUrl = (url) => {
  // Check cache first
  if (imageCache.has(url)) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      imageCache.set(url, true);
      resolve(true);
    };
    img.onerror = () => resolve(false);
    img.src = url;
  });
};

export const getImageDimensions = (url) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight
      });
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = url;
  });
};

// Clear cache jika perlu (untuk memory management)
export const clearImageCache = () => {
  imageCache.clear();
  if (process.env.NODE_ENV === 'development') {
    console.log('Image cache cleared');
  }
};