'use client';

import { useState } from 'react';
import { ArrowDownTrayIcon, DocumentCheckIcon } from '@heroicons/react/24/outline';
import { getChapterDetail } from '../utils/api.js';
import { chapterIdOf, chapterImagesOf } from '../utils/catalog.mjs';
import { downloadChapterToPDF } from '../utils/pdfDownloader.js';
import { useToast } from '../contexts/ToastContext';

export default function DownloadChapterButton({ mangaInfo, chapter, images, downloads }) {
  const [progress, setProgress] = useState(null);
  const { showToast } = useToast();
  const id = chapterIdOf(chapter);
  const downloaded = downloads.isDownloaded(id);
  const label = downloaded ? 'Sudah diunduh' : 'Unduh PDF';
  const Icon = downloaded ? DocumentCheckIcon : ArrowDownTrayIcon;

  async function handleDownload() {
    if (progress != null || downloaded) return;
    setProgress(0);
    try {
      const data = images ? chapter : (await getChapterDetail(id)).data;
      const { offlineReady } = await downloadChapterToPDF(mangaInfo, data, images || chapterImagesOf(data), setProgress);
      downloads.markAsDownloaded(id);
      if (offlineReady) showToast('Chapter tersimpan di Unduhan.', 'success');
      else showToast('Chapter tersimpan, tetapi reader offline belum siap. Buka Unduhan saat online.', 'error', 6000);
    } catch {
      showToast('Chapter gagal diunduh.', 'error');
    } finally {
      setProgress(null);
    }
  }

  return (
    <button type="button" className="kd-button kd-icon" title={label} aria-label={`${label} Chapter ${chapter.chapter_number}`}
      disabled={downloaded || progress != null} aria-busy={progress != null} onClick={handleDownload}>
      {progress != null ? <small>{progress}%</small> : <Icon aria-hidden="true" />}
    </button>
  );
}
