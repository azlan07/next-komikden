'use client';

import { useRouter } from 'next/navigation';
import { useMangaData } from './hooks/useMangaData.jsx';
import HomeLayout from './components/home/HomeLayout.jsx';

/**
 * Home Page Component
 * Halaman utama dengan landing page
 */
export default function Home() {
  const router = useRouter();
  
  const {
    currentPage,
    totalPage,
    allManga,
    searchQuery,
    currentType,
    loading,
    error,
    handleSearch,
    handleTypeChange,
    handlePageChange,
    resetFilters,
    refetch
  } = useMangaData();

  const handleMangaClick = (mangaId) => {
    router.push(`/comics/${mangaId}`);
  };

  // Props untuk latest update section (menggunakan data yang sama dengan allManga)
  const latestUpdateProps = {
    latestManga: allManga,
    loading,
    error,
    onRetry: refetch,
    onMangaClick: handleMangaClick
  };

  // Props untuk search & filter section
  const searchFilterProps = {
    searchQuery,
    currentType,
    onSearch: handleSearch,
    onTypeChange: handleTypeChange,
    onResetFilters: resetFilters
  };

  // Props untuk manga grid section
  const mangaGridProps = {
    allManga,
    loading,
    error,
    searchQuery,
    currentType,
    currentPage,
    totalPage,
    onMangaClick: handleMangaClick,
    onRetry: refetch,
    onResetFilters: resetFilters,
    onPageChange: handlePageChange,
    onRefresh: refetch
  };

  return (
    <HomeLayout
      latestUpdate={latestUpdateProps}
      searchFilter={searchFilterProps}
      mangaGrid={mangaGridProps}
    />
  );
}