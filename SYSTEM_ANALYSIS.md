# Komik-Den System Analysis

## Overview
Komik-Den adalah aplikasi web React untuk membaca manga/manhwa online yang menggunakan API dari `api.shngm.io` sebagai sumber data utama dan `commento.shngm.io` untuk sistem komentar.

## Tech Stack
- **Frontend**: React 19.1.1 + Vite
- **Routing**: React Router DOM
- **Styling**: TailwindCSS 4.1.13 + DaisyUI
- **State Management**: React Hooks (useState, useEffect, useCallback)
- **Build Tool**: Vite

## System Architecture

### Routing Structure
```
/ (App.jsx) - Homepage dengan daftar manga terbaru
├── /comics/:mangaId (Comics.jsx) - Detail manga & daftar chapter
└── /chapters/:chapterId (Chapters.jsx) - Reader chapter dengan gambar
```

### Core Components
1. **App.jsx** - Homepage dengan grid manga terbaru
2. **Comics.jsx** - Halaman detail manga dengan daftar chapter
3. **Chapters.jsx** - Reader chapter dengan gambar dan navigasi

## API Endpoints

### 1. API Manga (api.shngm.io)

#### Base URL: `https://api.shngm.io/v1/`

#### Manga List API
- **URL**: `manga/list`
- **Method**: GET
- **Parameters**:
  - `page`: Nomor halaman (default: 1)
  - `page_size`: Jumlah item per halaman (default: 24)
  - `type`: Filter jenis (`project` | `mirror`)
  - `is_update`: Boolean untuk update terbaru
  - `sort`: Metode sorting (`latest`)
  - `sort_order`: Urutan sorting (`desc` | `asc`)
  - `format`: Format konten (`manhwa`)
  - `is_recommended`: Boolean untuk rekomendasi
  - `q`: Query pencarian

#### Search API
- **URL**: `manga/list?q={search_query}`
- **Method**: GET
- **Parameters**:
  - `page`: Nomor halaman
  - `page_size`: Jumlah item per halaman
  - `q`: Kata kunci pencarian

#### Manga Detail API
- **URL**: `manga/detail/{mangaId}`
- **Method**: GET
- **Description**: Mendapatkan informasi detail manga/manhwa

#### Chapter List API
- **URL**: `chapter/{mangaId}/list`
- **Method**: GET
- **Parameters**:
  - `page`: Nomor halaman
  - `page_size`: Jumlah chapter per halaman (max: 1000)
  - `sort_by`: Sorting berdasarkan (`chapter_number`)
  - `sort_order`: Urutan sorting (`desc` | `asc`)

#### Chapter Detail API
- **URL**: `chapter/detail/{chapterId}`
- **Method**: GET
- **Description**: Mendapatkan detail chapter termasuk gambar-gambar

### 2. Comments API (commento.shngm.io)

#### Base URL: `https://commento.shngm.io/api/`

#### Get Comments
- **URL**: `comment`
- **Method**: GET
- **Parameters**:
  - `path`: Path chapter (`chapter%2F{chapterId}`)
  - `pageSize`: Jumlah komentar per halaman (10)
  - `page`: Nomor halaman
  - `lang`: Bahasa (`en`)
  - `sortBy`: Metode sorting (`insertedAt_desc`)

## Workflow System

### 1. Homepage Workflow (App.jsx)

```
User visits homepage
    ↓
Load recommended manhwa (useRecommendedManhwa)
    ↓ API Call
GET /v1/manga/list?format=manhwa&page=1&page_size=10&is_recommended=true&sort=latest&sort_order=desc
    ↓
Load latest manga (useMangaData)
    ↓ API Call  
GET /v1/manga/list?type=project&page=1&page_size=24&is_update=true&sort=latest&sort_order=desc
    ↓
Display manga grid with pagination
    ↓
User interactions:
- Search: API call dengan parameter ?q={searchQuery}
- Filter type: API call dengan parameter ?type={project|mirror}
- Pagination: API call dengan parameter ?page={pageNumber}
```

### 2. Search Workflow

```
User types in search box
    ↓
Debounce 500ms (searchTimeoutRef)
    ↓
If query length >= 2 or empty:
    ↓ API Call
GET /v1/manga/list?page=1&page_size=24&q={encodedSearchQuery}
    ↓
Update manga grid with search results
    ↓
Pagination works with search query preserved
```

### 3. Manga Detail Workflow (Comics.jsx)

```
User clicks on manga card
    ↓
Navigate to /comics/{mangaId}
    ↓
Load manga info (useComicsData)
    ↓ API Calls
GET /v1/manga/detail/{mangaId}
GET /v1/chapter/{mangaId}/list?page=1&page_size=24&sort_by=chapter_number&sort_order=desc
    ↓
Display manga info + chapter grid
    ↓
User interactions:
- Pagination: Load more chapters
- Click chapter: Navigate to chapter reader
```

### 4. Chapter Reader Workflow (Chapters.jsx)

```
User clicks on chapter
    ↓
Navigate to /chapters/{chapterId}
    ↓
Load chapter data (useChapterData)
    ↓ API Calls
GET /v1/chapter/detail/{chapterId}
GET /v1/manga/detail/{mangaId} (from chapter data)
GET /v1/chapter/{mangaId}/list?page=1&page_size=1000&sort_by=chapter_number&sort_order=desc
    ↓
Load comments (useComments)
    ↓ API Call
GET commento.shngm.io/api/comment?path=chapter%2F{chapterId}&pageSize=10&page=1&lang=en&sortBy=insertedAt_desc
    ↓
Build chapter images from:
base_url + chapter.path + image_filename
    ↓
Display chapter with:
- Manga header & chapter info
- Chapter images 
- Navigation (prev/next chapter)
- Comments section
- Floating navigation buttons
    ↓
Mark chapter as read (localStorage)
```

### 5. State Management

#### Global States per Component:
- **useMangaData**: currentPage, totalPage, allManga, searchQuery, currentType, loading, error
- **useComicsData**: mangaInfo, chapters, currentPage, totalPage, loading, error
- **useChapterData**: mangaInfo, chapterData, chapterImages, chapterList, loading, error
- **useComments**: comments, currentCommentPage, hasMoreComments, commentsLoading
- **useReadChapters**: readChapters (localStorage)

## Key Features

### 1. Search & Filter
- Real-time search dengan debouncing 500ms
- Filter berdasarkan type (project/mirror)
- Pagination untuk hasil pencarian

### 2. Reading Experience
- Chapter reader dengan gambar full-size
- Navigation antar chapter (prev/next)
- Chapter list modal untuk jumping
- Reading progress tracking (localStorage)
- Floating navigation buttons

### 3. Comments System
- Menampilkan komentar per chapter
- Load more comments dengan pagination
- Menggunakan service eksternal (Commento)

### 4. Responsive Design
- Grid layout responsive untuk manga cards
- Mobile-optimized navigation
- Floating buttons untuk UX mobile

### 5. Performance Optimizations
- Image lazy loading
- Debounced search
- Pagination untuk data besar
- Loading states dan error handling
- React.memo dan useCallback optimizations

## Data Flow

```
API Response → React Hooks → Component State → UI Rendering
     ↑                                               ↓
User Interactions ← Event Handlers ← Component Props
```

## Error Handling
- Try-catch di semua API calls
- Error states di setiap hook
- Graceful fallbacks untuk failed requests
- Loading states untuk better UX

## Local Storage Usage
- **Read chapters tracking**: `readChapters_{comicId}` - Array of read chapter IDs
- **Scroll position**: Auto-scroll functionality dengan useScrollNavigation
