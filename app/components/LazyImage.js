'use client';

import { useState, useEffect, useRef } from 'react';

/**
 * Enhanced lazy loading dengan Intersection Observer
 * Sesuai dokumentasi CHAPTER_IMAGE_IMPLEMENTATION.md
 */
const LazyImage = ({ src, alt, index, onLoad, onError, className }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { 
        threshold: 0.1,
        rootMargin: '100px' // Preload 100px before visible
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad && onLoad(index);
  };

  const handleError = () => {
    setHasError(true);
    onError && onError(index);
  };

  const handleRetry = () => {
    setHasError(false);
    setIsLoaded(false);
    setIsVisible(false);
    // Force re-render
    setTimeout(() => setIsVisible(true), 100);
  };

  return (
    <div ref={imgRef} className="relative">
      {/* Loading placeholder */}
      {!isLoaded && !hasError && (
        <div className="w-full max-w-4xl mx-auto h-96 bg-base-800 animate-pulse rounded-lg flex items-center justify-center">
          <div className="text-base-content/60 text-center">
            <div className="mb-2">Loading page {index + 1}</div>
            <div className="text-sm text-base-content/40">Please wait...</div>
          </div>
        </div>
      )}
      
      {/* Error placeholder */}
      {hasError && (
        <div className="w-full max-w-4xl mx-auto h-96 bg-base-900 border-2 border-error rounded-lg flex items-center justify-center">
          <div className="text-center">
            <div className="text-error mb-4">
              <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-sm">Failed to load page {index + 1}</div>
            </div>
            <button
              onClick={handleRetry}
              className="btn btn-error btn-sm"
            >
              Retry
            </button>
          </div>
        </div>
      )}
      
      {/* Actual image */}
      {isVisible && !hasError && (
        <img
          src={src}
          alt={alt}
          className={`w-full max-w-4xl mx-auto h-auto rounded-lg transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${className || ''}`}
          onLoad={handleLoad}
          onError={handleError}
          loading="lazy"
          style={{
            display: 'block',
            margin: '0 auto'
          }}
        />
      )}
    </div>
  );
};

export default LazyImage;