'use client';

export const preloadImages = (imageUrls, currentIndex = 0, preloadCount = 3) => {
  if (!imageUrls || !Array.isArray(imageUrls)) return;
  
  const startIndex = Math.max(0, currentIndex);
  const endIndex = Math.min(startIndex + preloadCount, imageUrls.length - 1);
  
  for (let i = startIndex; i <= endIndex; i++) {
    if (imageUrls[i]) {
      const img = new Image();
      img.src = typeof imageUrls[i] === 'string' ? imageUrls[i] : imageUrls[i].url;
      img.onload = () => console.log(`Preloaded image ${i}`);
      img.onerror = () => console.warn(`Failed to preload image ${i}`);
    }
  }
};

export const checkImageUrl = (url) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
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