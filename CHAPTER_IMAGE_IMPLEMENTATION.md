# Implementasi Menampilkan Gambar Chapter - Komik-Den

## Overview
Dokumentasi ini menjelaskan cara mengimplementasikan sistem penampilan gambar chapter pada aplikasi Komik-Den berdasarkan analisis sistem yang ada.

## Cara Kerja System Image Chapter

### 1. Flow Data Gambar Chapter

```
User mengakses /chapters/{chapterId}
    ↓
API Call: GET /v1/chapter/detail/{chapterId}
    ↓
Response JSON berisi:
{
  "data": {
    "chapter_id": "12345",
    "manga_id": "67890", 
    "base_url": "https://cdn.example.com/",
    "chapter": {
      "path": "manga/chapter-1/",
      "data": ["page-1.jpg", "page-2.jpg", "page-3.jpg"]
    }
  }
}
    ↓
Build complete image URLs:
base_url + chapter.path + image_filename
    ↓
Render images dengan lazy loading
```

### 2. Struktur URL Gambar

**Format**: `{base_url}{chapter.path}{image_filename}`

**Contoh**:
- `base_url`: `"https://cdn.shngm.io/storage/"`
- `chapter.path`: `"manhwa/solo-leveling/chapter-100/"`
- `image_files`: `["001.jpg", "002.jpg", "003.jpg"]`

**Hasil URL**:
```
https://cdn.shngm.io/storage/manhwa/solo-leveling/chapter-100/001.jpg
https://cdn.shngm.io/storage/manhwa/solo-leveling/chapter-100/002.jpg
https://cdn.shngm.io/storage/manhwa/solo-leveling/chapter-100/003.jpg
```

## Implementasi Code

### 1. Hook untuk Chapter Data (useChapterData.js)

```javascript
import { useState, useEffect, useCallback } from 'react';

export function useChapterImages(chapterId) {
  const [chapterImages, setChapterImages] = useState([]);
  const [chapterData, setChapterData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const fetchChapterImages = useCallback(async () => {
    if (!chapterId) return;
    
    setLoading(true);
    setError(false);
    setChapterImages([]);

    try {
      // API Call untuk detail chapter
      const response = await fetch(`https://api.shngm.io/v1/chapter/detail/${chapterId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const json = await response.json();
      
      if (!json.data) {
        throw new Error('No chapter data found');
      }
      
      const data = json.data;
      setChapterData(data);
      
      // Build image URLs
      const baseUrl = data.base_url;
      const chapterPath = data.chapter.path;
      const imageFiles = data.chapter.data;
      
      if (!baseUrl || !chapterPath || !imageFiles) {
        throw new Error('Incomplete image data');
      }
      
      // Construct complete image URLs
      const imageUrls = imageFiles.map(filename => {
        return `${baseUrl}${chapterPath}${filename}`;
      });
      
      setChapterImages(imageUrls);
      
    } catch (error) {
      console.error('Error fetching chapter images:', error);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [chapterId]);

  useEffect(() => {
    fetchChapterImages();
  }, [fetchChapterImages]);

  return {
    chapterImages,
    chapterData,
    loading,
    error,
    refetch: fetchChapterImages
  };
}
```

### 2. Component untuk Menampilkan Gambar (ChapterImageViewer.jsx)

```jsx
import React, { useState, useCallback } from 'react';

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

  // Loading state
  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, index) => (
          <div
            key={index}
            className="w-full h-96 bg-gray-800 animate-pulse rounded-lg flex items-center justify-center"
          >
            <div className="text-gray-400">Loading page {index + 1}...</div>
          </div>
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-400 mb-4">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-xl font-bold mb-2">Gagal memuat chapter</h3>
          <p className="text-gray-400">Terjadi kesalahan saat memuat gambar chapter</p>
        </div>
      </div>
    );
  }

  // No images
  if (!chapterImages || chapterImages.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400">
          <p>Tidak ada gambar untuk ditampilkan</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {chapterImages.map((imageUrl, index) => (
        <div key={index} className="relative">
          {/* Loading placeholder */}
          {!loadedImages.has(index) && !failedImages.has(index) && (
            <div className="w-full h-96 bg-gray-800 animate-pulse rounded-lg flex items-center justify-center absolute inset-0 z-10">
              <div className="text-gray-400 text-center">
                <div className="mb-2">Loading page {index + 1}</div>
                <div className="text-sm text-gray-500">Please wait...</div>
              </div>
            </div>
          )}

          {/* Error placeholder */}
          {failedImages.has(index) && (
            <div className="w-full h-96 bg-gray-900 border-2 border-red-600 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <div className="text-red-400 mb-4">
                  <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="text-sm">Failed to load page {index + 1}</div>
                </div>
                <button
                  onClick={() => handleImageRetry(index)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* Actual image */}
          {!failedImages.has(index) && (
            <img
              src={imageUrl}
              alt={`Chapter page ${index + 1}`}
              className={`w-full max-w-full h-auto rounded-lg transition-opacity duration-300 ${
                loadedImages.has(index) ? 'opacity-100' : 'opacity-0'
              }`}
              loading="lazy"
              onLoad={() => handleImageLoad(index)}
              onError={() => handleImageError(index)}
              style={{
                display: 'block',
                margin: '0 auto'
              }}
            />
          )}
        </div>
      ))}

      {/* Chapter completion indicator */}
      <div className="text-center py-8">
        <div className="text-gray-400 text-sm">
          End of Chapter ({chapterImages.length} pages)
        </div>
      </div>
    </div>
  );
};

export default ChapterImageViewer;
```

### 3. Integration dalam Chapter Reader (Chapters.jsx)

```jsx
import React from 'react';
import { useParams } from 'react-router-dom';
import { useChapterImages } from './hooks/useChapterData';
import ChapterImageViewer from './components/ChapterImageViewer';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

const ChapterReader = () => {
  const { chapterId } = useParams();
  
  const {
    chapterImages,
    chapterData,
    loading,
    error,
    refetch
  } = useChapterImages(chapterId);

  return (
    <div className="bg-dark min-h-screen text-light">
      <Navbar showSearch={false} showFilters={false} />
      
      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* Chapter Header */}
        {chapterData && (
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold mb-2">
              {chapterData.title || `Chapter ${chapterData.chapter_number || ''}`}
            </h1>
            <p className="text-gray-400">
              {chapterImages.length} pages
            </p>
          </div>
        )}

        {/* Chapter Images */}
        <ChapterImageViewer 
          chapterImages={chapterImages}
          loading={loading}
          error={error}
        />

        {/* Error retry button */}
        {error && (
          <div className="text-center py-8">
            <button
              onClick={refetch}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Retry Loading Chapter
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ChapterReader;
```

### 4. Optimasi Performance

#### A. Lazy Loading Implementation
```jsx
// Enhanced lazy loading dengan Intersection Observer
import { useState, useEffect, useRef } from 'react';

const LazyImage = ({ src, alt, index, onLoad, onError }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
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
    onLoad(index);
  };

  return (
    <div ref={imgRef} className="relative">
      {!isLoaded && (
        <div className="w-full h-96 bg-gray-800 animate-pulse rounded-lg flex items-center justify-center">
          <div className="text-gray-400">Loading page {index + 1}...</div>
        </div>
      )}
      
      {isVisible && (
        <img
          src={src}
          alt={alt}
          className={`w-full h-auto rounded-lg transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={handleLoad}
          onError={() => onError(index)}
        />
      )}
    </div>
  );
};
```

#### B. Image Preloading
```jsx
// Preload next few images
const preloadImages = (imageUrls, currentIndex) => {
  const preloadCount = 3; // Preload 3 images ahead
  
  for (let i = currentIndex + 1; i <= Math.min(currentIndex + preloadCount, imageUrls.length - 1); i++) {
    const img = new Image();
    img.src = imageUrls[i];
  }
};
```

### 5. Error Handling & Fallbacks

```jsx
const ImageWithFallback = ({ src, fallbackSrc, alt, ...props }) => {
  const [error, setError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  const handleError = () => {
    if (!error && fallbackSrc) {
      setError(true);
      setCurrentSrc(fallbackSrc);
    }
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      onError={handleError}
      {...props}
    />
  );
};
```

### 6. Mobile Optimization

```jsx
// Touch gestures untuk mobile reading
const TouchGestures = ({ onPrevPage, onNextPage, children }) => {
  const [startX, setStartX] = useState(0);
  
  const handleTouchStart = (e) => {
    setStartX(e.touches[0].clientX);
  };
  
  const handleTouchEnd = (e) => {
    const endX = e.changedTouches[0].clientX;
    const diff = startX - endX;
    
    if (Math.abs(diff) > 50) { // Minimum swipe distance
      if (diff > 0) {
        onNextPage(); // Swipe left = next page
      } else {
        onPrevPage(); // Swipe right = previous page  
      }
    }
  };
  
  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="touch-pan-y"
    >
      {children}
    </div>
  );
};
```

## Best Practices

### 1. Performance
- Gunakan lazy loading untuk gambar
- Preload 2-3 gambar berikutnya
- Compress dan optimize ukuran gambar
- Gunakan WebP format jika didukung

### 2. User Experience  
- Loading states yang informatif
- Error handling dengan retry option
- Smooth transitions antar gambar
- Touch gestures untuk mobile

### 3. Accessibility
- Alt text yang descriptive
- Keyboard navigation support
- Screen reader friendly
- High contrast mode support

### 4. Error Recovery
- Automatic retry pada network failure
- Fallback ke resolusi lebih rendah
- Cache busting untuk gambar corrupt
- User-friendly error messages

## Testing

```jsx
// Unit test example
import { render, screen, waitFor } from '@testing-library/react';
import ChapterImageViewer from './ChapterImageViewer';

test('renders loading state initially', () => {
  render(<ChapterImageViewer loading={true} chapterImages={[]} />);
  expect(screen.getByText(/loading page 1/i)).toBeInTheDocument();
});

test('renders images when loaded', async () => {
  const mockImages = [
    'https://example.com/page1.jpg',
    'https://example.com/page2.jpg'
  ];
  
  render(<ChapterImageViewer loading={false} chapterImages={mockImages} />);
  
  await waitFor(() => {
    expect(screen.getAllByRole('img')).toHaveLength(2);
  });
});
```

Implementasi ini menyediakan sistem menampilkan gambar chapter yang robust, optimal, dan user-friendly sesuai dengan arsitektur Komik-Den yang sudah ada.