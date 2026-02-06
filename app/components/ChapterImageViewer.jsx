'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import LazyImage from './LazyImage';
import { preloadImages } from '../utils/imagePreloader';

const ChapterImageViewer = ({ chapterImages, loading, error }) => {
  const [loadedImages, setLoadedImages] = useState(new Set());
  const [failedImages, setFailedImages] = useState(new Set());
  const preloadedIndexRef = useRef(-1);

  const handleImageLoad = useCallback((index) => {
    setLoadedImages(prev => new Set([...prev, index]));

    // Progressive preloading: preload next images saat image saat ini loaded
    if (index > preloadedIndexRef.current) {
      preloadedIndexRef.current = index;
      const nextPreloadStart = index + 1;
      preloadImages(chapterImages, nextPreloadStart, 5);
    }
  }, [chapterImages]);

  const handleImageError = useCallback((index) => {
    setFailedImages(prev => new Set([...prev, index]));
    console.error(`Failed to load image at index ${index}`);
  }, []);

  // Initial preload pertama kali
  useEffect(() => {
    if (chapterImages && chapterImages.length > 0) {
      preloadImages(chapterImages, 0, 8); // Preload 8 gambar pertama
    }
  }, [chapterImages]);

  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, index) => (
          <div
            key={index}
            className="w-full max-w-5xl mx-auto h-[500px] sm:h-[600px] bg-gray-900/50 animate-pulse flex items-center justify-center rounded-lg border border-purple-500/20"
          >
            <div className="text-purple-300/60">Loading page {index + 1}...</div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-400 mb-4">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-xl font-bold mb-2">Gagal memuat chapter</h3>
          <p className="text-purple-300/60">Terjadi kesalahan saat memuat gambar chapter</p>
        </div>
      </div>
    );
  }

  if (!chapterImages || chapterImages.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-purple-300/60">
          <p>Tidak ada gambar untuk ditampilkan</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1 select-none">
      {chapterImages.map((image, index) => (
        <LazyImage
          key={index}
          src={image.url}
          alt={`Chapter page ${index + 1}`}
          index={index}
          onLoad={handleImageLoad}
          onError={handleImageError}
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
        />
      ))}

      <div className="text-center py-6 sm:py-8">
        <div className="bg-gradient-to-r from-purple-600/20 to-purple-500/20 border border-purple-500/30 rounded-lg p-4 max-w-md mx-auto">
          <div className="text-purple-300 text-sm font-medium">
            End of Chapter
          </div>
          <div className="text-purple-400/60 text-xs mt-1">
            {chapterImages.length} pages • {loadedImages.size} loaded
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChapterImageViewer;