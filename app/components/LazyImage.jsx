'use client';

import { useState, useEffect, useRef } from 'react';

const LazyImage = ({ src, alt, index, onLoad, onError, className, draggable = true, onDragStart, onContextMenu }) => {
  const [isVisible, setIsVisible] = useState(index < 4);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const imgRef = useRef();
  const observerRef = useRef();

  useEffect(() => {
    // Intersection Observer dengan optimasi
    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Disconnect setelah visible untuk performa
          observerRef.current?.disconnect();
        }
      },
      {
        threshold: 0.01, // Load lebih awal
        rootMargin: '1500px' // Preload 1500px sebelum masuk viewport
      }
    );

    if (imgRef.current) {
      observerRef.current.observe(imgRef.current);
    }

    return () => observerRef.current?.disconnect();
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
    setHasError(false);
    onLoad && onLoad(index);
  };

  const handleError = () => {
    setHasError(true);
    onError && onError(index);
  };

  const handleRetry = () => {
    if (retryCount < 3) { // Max 3 retry attempts
      setHasError(false);
      setIsLoaded(false);
      setRetryCount(prev => prev + 1);
      // Force reload dengan timestamp
      const timestamp = new Date().getTime();
      const newSrc = src.includes('?') ? `${src}&retry=${timestamp}` : `${src}?retry=${timestamp}`;
      setIsVisible(false);
      setTimeout(() => setIsVisible(true), 100);
    }
  };

  return (
    <div ref={imgRef} className="relative mb-1" data-chapter-page={index + 1}>
      {!isLoaded && !hasError && (
        <div className="w-full max-w-5xl mx-auto h-[500px] sm:h-[600px] bg-gray-900/50 animate-pulse flex items-center justify-center rounded-lg border border-brutal-dark">
          <div className="text-brutal-dark text-center">
            <div className="mb-2 text-sm sm:text-base">Loading page {index + 1}</div>
            <div className="text-xs text-brutal-dark">Please wait...</div>
          </div>
        </div>
      )}

      {hasError && (
        <div className="w-full max-w-5xl mx-auto h-[500px] sm:h-[600px] bg-gray-950 border-2 border-red-500/30 flex items-center justify-center rounded-lg">
          <div className="text-center px-4">
            <div className="text-red-400 mb-4">
              <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-sm">Failed to load page {index + 1}</div>
              {retryCount > 0 && <div className="text-xs text-red-300/60 mt-1">Retry attempt: {retryCount}/3</div>}
            </div>
            {retryCount < 3 && (
              <button
                onClick={handleRetry}
                className="btn btn-sm bg-red-600/80 hover:bg-red-600 text-white border-red-500/50"
              >
                Retry
              </button>
            )}
            {retryCount >= 3 && (
              <div className="text-xs text-red-300/50 mt-2">Max retries reached</div>
            )}
          </div>
        </div>
      )}

      {isVisible && !hasError && (
        <img
          src={src}
          alt={alt}
          className={`w-full max-w-5xl mx-auto h-auto transition-opacity duration-500 rounded-lg ${isLoaded ? 'opacity-100' : 'opacity-0'
            } ${className || ''}`}
          onLoad={handleLoad}
          onError={handleError}
          loading={index < 4 ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={index < 3 ? "high" : "auto"}
          draggable={draggable}
          onDragStart={onDragStart}
          onContextMenu={onContextMenu}
          style={{
            display: 'block',
            margin: '0 auto',
            pointerEvents: draggable ? 'auto' : 'none',
            userSelect: 'none',
            WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none'
          }}
        />
      )}
    </div>
  );
};

export default LazyImage;