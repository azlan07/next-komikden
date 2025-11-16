'use client';

/**
 * Image preloading utilities
 * Sesuai dokumentasi CHAPTER_IMAGE_IMPLEMENTATION.md
 */

/**
 * Preload next few images
 * @param {Array} imageUrls - Array of image URLs
 * @param {number} currentIndex - Current viewing index
 * @param {number} preloadCount - Number of images to preload ahead
 */
export const preloadImages = (imageUrls, currentIndex = 0, preloadCount = 3) => {
  if (!imageUrls || !Array.isArray(imageUrls)) return;
  
  const startIndex = Math.max(0, currentIndex);
  const endIndex = Math.min(startIndex + preloadCount, imageUrls.length - 1);
  
  for (let i = startIndex; i <= endIndex; i++) {
    if (imageUrls[i]) {
      const img = new Image();
      img.src = typeof imageUrls[i] === 'string' ? imageUrls[i] : imageUrls[i].url;
      // Optional: Add onload/onerror handlers for tracking
      img.onload = () => console.log(`Preloaded image ${i}`);
      img.onerror = () => console.warn(`Failed to preload image ${i}`);
    }
  }
};

/**
 * Check if image URL is valid/accessible
 * @param {string} url - Image URL to check
 * @returns {Promise<boolean>}
 */
export const checkImageUrl = (url) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
};

/**
 * Get image dimensions
 * @param {string} url - Image URL
 * @returns {Promise<{width: number, height: number}>}
 */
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