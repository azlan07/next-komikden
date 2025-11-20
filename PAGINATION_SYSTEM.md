# Sistem Pagination pada Komik-Den

## Overview
Dokumentasi ini menjelaskan implementasi sistem pagination pada aplikasi Komik-Den. Sistem ini menggunakan API pagination untuk menangani data dalam jumlah besar pada tiga area utama: manga list, chapter list, dan comments.

## Alur Kerja Pagination

### 1. Homepage Manga Pagination (App.jsx)

#### Flow Pagination Homepage:
```
User membuka homepage
    ↓
Load page 1 (default) - useMangaData hook
    ↓ API Call
GET /v1/manga/list?type=project&page=1&page_size=24&is_update=true&sort=latest&sort_order=desc
    ↓
Response contains:
{
  "data": [...], // Array manga (24 items)
  "meta": {
    "page": 1,
    "total_page": 150,
    "page_size": 24,
    "total_items": 3600
  }
}
    ↓
Update state: currentPage=1, totalPage=150, allManga=[...]
    ↓
User clicks "Next" button
    ↓
handlePageChange(2) called
    ↓ API Call
GET /v1/manga/list?type=project&page=2&page_size=24&is_update=true&sort=latest&sort_order=desc
    ↓
Update page data with new results
```

#### Implementation dalam useMangaData.js:
```javascript
export function useMangaData() {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [allManga, setAllManga] = useState([]);

  const fetchManga = useCallback(async (page = 1, { search = '', type = currentType } = {}) => {
    setLoading(true);
    setError(false);
    setAllManga([]); // Clear previous data

    try {
      let url;
      if (search && search.trim()) {
        // Search API
        url = `https://api.shngm.io/v1/manga/list?page=${page}&page_size=24&q=${encodeURIComponent(search.trim())}`;
      } else {
        // Regular list API dengan type filter
        url = `https://api.shngm.io/v1/manga/list?type=${type}&page=${page}&page_size=24&is_update=true&sort=latest&sort_order=desc`;
      }

      const res = await fetch(url);
      const json = await res.json();
      
      if (!json.data) throw new Error('No data');

      // Update pagination state dari API response
      setCurrentPage(json.meta?.page || 1);
      setTotalPage(json.meta?.total_page || 1);
      setAllManga(json.data);
      
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [currentType]);

  const handlePageChange = (page) => {
    // Preserve search query saat pagination
    fetchManga(page, { search: searchQuery });
  };

  return {
    currentPage,
    totalPage,
    allManga,
    handlePageChange
    // ... other states
  };
}
```

#### Pagination Component (Pagination.jsx):
```jsx
export default function Pagination({ 
  currentPage, 
  totalPage, 
  onPageChange, 
  searchQuery, 
  loading, 
  error 
}) {
  // Hide pagination saat search, loading, atau error
  if (searchQuery || loading || error) {
    return null;
  }

  return (
    <div className="flex items-center justify-center gap-4 mt-10">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="btn disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Previous
      </button>
      
      <span className="text-light font-medium bg-dark-tertiary border border-dark px-4 py-2 rounded-lg">
        Halaman {currentPage} dari {totalPage}
      </span>
      
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPage}
        className="btn disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Next
      </button>
    </div>
  );
}
```

### 2. Chapter List Pagination (Comics.jsx)

#### Flow Pagination Chapter List:
```
User mengakses /comics/{mangaId}
    ↓
Load chapter list page 1 - useComicsData hook
    ↓ API Call
GET /v1/chapter/{mangaId}/list?page=1&page_size=24&sort_by=chapter_number&sort_order=desc
    ↓
Response contains:
{
  "data": [...], // Array chapters (24 items)
  "meta": {
    "page": 1,
    "total_page": 15,
    "page_size": 24
  }
}
    ↓
Display chapters with pagination controls
    ↓
User navigates to next page
    ↓
Update chapter list dengan data page berikutnya
```

#### Implementation dalam useComicsData.js:
```javascript
export function useComicsData(mangaId) {
  const [chapters, setChapters] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);

  const fetchChapters = useCallback(async (page = 1) => {
    setLoading(true);
    setError(false);
    setChapters([]); // Clear previous chapters

    try {
      // Fetch manga info first
      await fetchKomikInfo();
      
      // Then fetch chapters with pagination
      const res = await fetch(
        `https://api.shngm.io/v1/chapter/${mangaId}/list?page=${page}&page_size=24&sort_by=chapter_number&sort_order=desc`
      );
      const json = await res.json();
      
      if (!json.data) throw new Error('No data');

      // Update pagination state
      setCurrentPage(json.meta?.page || 1);
      setTotalPage(json.meta?.total_page || 1);
      setChapters(json.data);
      
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [mangaId, fetchKomikInfo]);

  const handlePageChange = (page) => {
    fetchChapters(page);
  };

  return {
    chapters,
    currentPage,
    totalPage,
    handlePageChange
    // ... other states
  };
}
```

#### Comics Pagination Component (ComicsPagination.jsx):
```jsx
export default function ComicsPagination({ 
  currentPage, 
  totalPage, 
  onPageChange, 
  loading, 
  error 
}) {
  // Hide jika loading, error, atau hanya 1 halaman
  if (loading || error || totalPage <= 1) {
    return null;
  }

  return (
    <div className="flex items-center justify-center gap-6">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="btn disabled:opacity-50"
      >
        Previous
      </button>
      
      <span className="text-light font-medium">
        Halaman {currentPage} dari {totalPage}
      </span>
      
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPage}
        className="btn disabled:opacity-50"
      >
        Next
      </button>
    </div>
  );
}
```

### 3. Comments Pagination (Load More Pattern)

#### Penjelasan Khusus API Comments

**Base URL**: `https://commento.shngm.io/api/`

**Endpoint**: `comment`

**Method**: GET

**Special Notes**: 
- API comments menggunakan service eksternal (Commento)
- Menggunakan path encoding untuk chapter ID
- Struktur response berbeda dari API utama Komik-Den

#### Parameter Details:

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `path` | string | Yes | Encoded path chapter | `chapter%2F12345` |
| `pageSize` | integer | Yes | Jumlah komentar per halaman | `10` |
| `page` | integer | Yes | Nomor halaman (mulai dari 1) | `1`, `2`, `3` |
| `lang` | string | Yes | Bahasa komentar | `en` |
| `sortBy` | string | Yes | Metode sorting | `insertedAt_desc` |

#### Path Encoding Explanation:
```javascript
// Chapter ID: "12345"
// Raw path: "chapter/12345"  
// URL encoded: "chapter%2F12345"

const chapterId = "12345";
const encodedPath = `chapter%2F${chapterId}`;
// Result: "chapter%2F12345"
```

#### Flow Comments Pagination:
```
User membuka chapter reader (/chapters/12345)
    ↓
Extract chapterId from URL params
    ↓
useComments(chapterId) hook dipanggil
    ↓
Load comments page 1 - fetchComments(1, false)
    ↓ API Call
GET commento.shngm.io/api/comment?path=chapter%2F12345&pageSize=10&page=1&lang=en&sortBy=insertedAt_desc
    ↓
Response Structure:
{
  "success": true,
  "data": {
    "data": [
      {
        "id": "comment_id_1", 
        "nick": "username",
        "avatar": "https://avatar.url",
        "comment": "<p>Komentar HTML content</p>",
        "time": "2025-11-20T10:30:00Z",
        "like": 5,
        "level": 1,
        "children": []
      },
      // ... 9 more comments
    ],
    "totalPages": 5,
    "currentPage": 1,
    "pageSize": 10
  }
}
    ↓
Process response:
- Extract comments array dari data.data.data
- Check totalPages untuk hasMoreComments
- Display 10 comments dengan "Load More" button
    ↓
User scrolls down dan clicks "Load More"
    ↓
handleLoadMoreComments() dipanggil
    ↓
currentCommentPage incremented (1 → 2)
    ↓
fetchComments(2, true) // append=true
    ↓ API Call
GET commento.shngm.io/api/comment?path=chapter%2F12345&pageSize=10&page=2&lang=en&sortBy=insertedAt_desc
    ↓
Response contains next 10 comments
    ↓
Append new comments ke existing array
    ↓
Total comments sekarang: 20 items
    ↓
Check if page 2 < totalPages (5) → hasMoreComments = true
    ↓
Process berlanjut sampai semua pages dimuat
```

#### Implementation dalam useComments.js:
```javascript
export function useComments(chapterId) {
  const [comments, setComments] = useState([]);
  const [currentCommentPage, setCurrentCommentPage] = useState(1);
  const [hasMoreComments, setHasMoreComments] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);

  const fetchComments = useCallback(async (page = 1, append = false) => {
    setCommentsLoading(true);
    
    try {
      // Encode chapter ID untuk path parameter
      const encodedPath = `chapter%2F${chapterId}`;
      
      // Build complete URL dengan semua required parameters
      const url = `https://commento.shngm.io/api/comment` +
                  `?path=${encodedPath}` +
                  `&pageSize=10` +
                  `&page=${page}` +
                  `&lang=en` +
                  `&sortBy=insertedAt_desc`;
      
      const res = await fetch(url);
      
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      
      const data = await res.json();
      
      // Check response structure - API comments punya nested data
      if (data.data?.data && data.data.data.length > 0) {
        const newComments = data.data.data;
        
        if (append) {
          // Load More pattern: append ke existing comments
          setComments(prev => [...prev, ...newComments]);
        } else {
          // Initial load: replace semua comments
          setComments(newComments);
        }
        
        // Check pagination state dari response
        const totalPages = data.data.totalPages || 0;
        setHasMoreComments(page < totalPages);
        
      } else {
        // No comments found
        if (!append) {
          setComments([]);
        }
        setHasMoreComments(false);
      }
      
    } catch (error) {
      console.error('Error fetching comments:', error);
      
      // Error handling: don't clear existing comments on append failure
      if (!append) {
        setComments([]);
      }
      setHasMoreComments(false);
      
    } finally {
      setCommentsLoading(false);
    }
  }, [chapterId]);

  // Initial load comments saat component mount atau chapterId berubah
  useEffect(() => {
    if (chapterId) {
      // Reset state untuk chapter baru
      setComments([]);
      setCurrentCommentPage(1);
      setHasMoreComments(true);
      
      // Load page 1
      fetchComments(1, false);
    }
  }, [chapterId, fetchComments]);

  const handleLoadMoreComments = () => {
    const nextPage = currentCommentPage + 1;
    setCurrentCommentPage(nextPage);
    fetchComments(nextPage, true); // append=true untuk Load More
  };

  return {
    comments,
    commentsLoading,
    hasMoreComments,
    handleLoadMoreComments
  };
}
```

## API Endpoints untuk Pagination

### 1. Manga List API
```
URL: https://api.shngm.io/v1/manga/list
Method: GET
Parameters:
- page: nomor halaman (integer, default: 1)
- page_size: jumlah item per halaman (integer, default: 24)
- type: filter jenis manga (string: "project" | "mirror")
- q: search query (string, optional)
- sort: metode sorting (string: "latest")
- sort_order: urutan sorting (string: "desc" | "asc")

Response Format:
{
  "data": [
    {
      "manga_id": "string",
      "title": "string",
      "cover_image_url": "string",
      // ... manga properties
    }
  ],
  "meta": {
    "page": 1,
    "total_page": 150,
    "page_size": 24,
    "total_items": 3600
  }
}
```

### 2. Chapter List API
```
URL: https://api.shngm.io/v1/chapter/{mangaId}/list
Method: GET
Parameters:
- page: nomor halaman (integer, default: 1)
- page_size: jumlah chapter per halaman (integer, default: 24, max: 1000)
- sort_by: field untuk sorting (string: "chapter_number")
- sort_order: urutan sorting (string: "desc" | "asc")

Response Format:
{
  "data": [
    {
      "chapter_id": "string",
      "chapter_number": "string",
      "release_date": "string",
      // ... chapter properties
    }
  ],
  "meta": {
    "page": 1,
    "total_page": 15,
    "page_size": 24
  }
}
```

### 3. Comments API
```
URL: https://commento.shngm.io/api/comment
Method: GET
Parameters:
- path: path chapter (string: "chapter%2F{chapterId}")
- pageSize: jumlah komentar per halaman (integer: 10)
- page: nomor halaman (integer, default: 1)
- lang: bahasa (string: "en")
- sortBy: metode sorting (string: "insertedAt_desc")

Response Format:
{
  "data": {
    "data": [
      {
        "comment": "string",
        "nick": "string",
        "avatar": "string",
        // ... comment properties
      }
    ],
    "totalPages": 5
  }
}
```

## State Management untuk Pagination

### 1. Homepage Pagination States
```javascript
// useMangaData.js
const [currentPage, setCurrentPage] = useState(1);
const [totalPage, setTotalPage] = useState(1);
const [allManga, setAllManga] = useState([]);
const [searchQuery, setSearchQuery] = useState('');
const [currentType, setCurrentType] = useState('project');
const [loading, setLoading] = useState(false);
const [error, setError] = useState(false);
```

### 2. Chapter List Pagination States
```javascript
// useComicsData.js
const [chapters, setChapters] = useState([]);
const [currentPage, setCurrentPage] = useState(1);
const [totalPage, setTotalPage] = useState(1);
const [mangaInfo, setMangaInfo] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(false);
```

### 3. Comments Pagination States
```javascript
// useComments.js
const [comments, setComments] = useState([]);
const [currentCommentPage, setCurrentCommentPage] = useState(1);
const [hasMoreComments, setHasMoreComments] = useState(true);
const [commentsLoading, setCommentsLoading] = useState(false);
```

## Pola Pagination yang Digunakan

### 1. Replace Pattern (Homepage & Chapter List)
- Data lama diganti dengan data baru saat navigasi halaman
- Cocok untuk browsing systematic data
- UI menggunakan Previous/Next buttons dengan page indicator

### 2. Append Pattern (Comments)
- Data baru ditambahkan ke data yang sudah ada
- Cocok untuk infinite scroll atau load more pattern
- UI menggunakan "Load More" button

## Optimasi dan Best Practices

### 1. Performance Optimizations
```javascript
// Clear data sebelum fetch untuk menghindari flash of old content
setAllManga([]);
setChapters([]);

// Debouncing untuk search pagination
const searchTimeoutRef = useRef(null);
searchTimeoutRef.current = setTimeout(() => {
  setCurrentPage(1); // Reset ke halaman 1 saat search
  fetchManga(1, { search: query });
}, 500);
```

### 2. Error Handling
```javascript
// Graceful fallback untuk pagination metadata
setCurrentPage(json.meta?.page || 1);
setTotalPage(json.meta?.total_page || 1);

// Hide pagination saat error atau loading
if (loading || error) {
  return null;
}
```

### 3. URL State Management
```javascript
// Preserve search query dalam pagination
const handlePageChange = (page) => {
  fetchManga(page, { search: searchQuery });
};

// Reset ke halaman 1 saat filter berubah
const handleTypeChange = (type) => {
  setCurrentType(type);
  setCurrentPage(1);
  fetchManga(1, { search: searchQuery, type });
};
```

### 4. Loading States
```javascript
// Component-level loading untuk better UX
if (loading) {
  return <MangaGridSkeleton />;
}

// Button disabled states
disabled={currentPage <= 1}
disabled={currentPage >= totalPage}
```

## Integration dengan Router

### 1. URL Parameters (Optional Enhancement)
```javascript
// Potential enhancement: URL state management
const [searchParams, setSearchParams] = useSearchParams();

const handlePageChange = (page) => {
  setSearchParams({ page: page.toString() });
  fetchManga(page);
};

// Sync URL dengan state
useEffect(() => {
  const page = parseInt(searchParams.get('page')) || 1;
  if (page !== currentPage) {
    fetchManga(page);
  }
}, [searchParams]);
```

### 2. Navigation dengan State Preservation
```javascript
// Chapter list preserves manga context
const handleChapterClick = (chapterId) => {
  navigate(`/chapters/${chapterId}`, {
    state: { 
      mangaId, 
      currentPage, // Preserve page untuk back navigation
      returnPath: `/comics/${mangaId}?page=${currentPage}`
    }
  });
};
```

## Testing Pagination

### 1. Unit Tests
```javascript
// Test pagination state updates
test('should update currentPage when handlePageChange called', () => {
  const { result } = renderHook(() => useMangaData());
  
  act(() => {
    result.current.handlePageChange(2);
  });
  
  expect(result.current.currentPage).toBe(2);
});

// Test pagination API calls
test('should call API with correct page parameter', async () => {
  const fetchSpy = jest.spyOn(global, 'fetch');
  
  const { result } = renderHook(() => useMangaData());
  
  act(() => {
    result.current.handlePageChange(3);
  });
  
  expect(fetchSpy).toHaveBeenCalledWith(
    expect.stringContaining('page=3')
  );
});
```

### 2. Integration Tests
```javascript
// Test pagination component interactions
test('pagination buttons work correctly', async () => {
  render(<App />);
  
  const nextButton = screen.getByText('Next');
  fireEvent.click(nextButton);
  
  await waitFor(() => {
    expect(screen.getByText('Halaman 2')).toBeInTheDocument();
  });
});
```

Sistem pagination pada Komik-Den ini dirancang untuk menangani data dalam jumlah besar secara efisien dengan UX yang responsif dan performa yang optimal.