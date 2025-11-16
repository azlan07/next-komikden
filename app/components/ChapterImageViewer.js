'use client';

import React, { useState, useCallback, useEffect } from 'react';
import LazyImage from './LazyImage';
import { preloadImages } from '../utils/imagePreloader';

/**
 * Component untuk menampilkan gambar chapter
 * Sesuai dengan dokumentasi CHAPTER_IMAGE_IMPLEMENTATION.md
 */
const ChapterImageViewer = ({ chapterImages, loading, error }) => {
  const [loadedImages, setLoadedImages] = useState(new Set());
  const [failedImages, setFailedImages] = useState(new Set());

  const handleImageLoad = useCallback((index) => {
    setLoadedImages(prev => new Set([...prev, index]));
  }, []);

  const handleImageError = useCallback((index) => {
    setFailedImages(prev => new Set([...prev, index]));
    console.error(`Failed to load image at index ${index}`);
  }, []);

  const handleImageRetry = useCallback((index) => {
    setFailedImages(prev => {
      const newSet = new Set(prev);
      newSet.delete(index);
      return newSet;
    });
  }, []);

  // Preload images when component mounts or images change
  useEffect(() => {
    if (chapterImages && chapterImages.length > 0) {
      // Start preloading from the first few images
      preloadImages(chapterImages, 0, 5);
    }
  }, [chapterImages]);

  // Loading state
  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, index) => (
          <div
            key={index}
            className="w-full h-96 bg-base-800 animate-pulse rounded-lg flex items-center justify-center"
          >
            <div className="text-base-content/60">Loading page {index + 1}...</div>
          </div>
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-error mb-4">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-xl font-bold mb-2">Gagal memuat chapter</h3>
          <p className="text-base-content/60">Terjadi kesalahan saat memuat gambar chapter</p>
        </div>
      </div>
    );
  }

  // No images
  if (!chapterImages || chapterImages.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-base-content/60">
          <p>Tidak ada gambar untuk ditampilkan</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {chapterImages.map((image, index) => (
        <LazyImage
          key={index}
          src={image.url}
          alt={`Chapter page ${index + 1}`}
          index={index}
          onLoad={handleImageLoad}
          onError={handleImageError}
        />
      ))}

      {/* Chapter completion indicator */}
      <div className="text-center py-8">
        <div className="text-base-content/60 text-sm">
          End of Chapter ({chapterImages.length} pages)
        </div>
      </div>
    </div>
  );
};

export default ChapterImageViewer;