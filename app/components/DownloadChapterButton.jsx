import { useState } from 'react';
import { getChapterDetail } from '../utils/api.jsx';
import { downloadChapterToPDF } from '../utils/pdfDownloader.js';
import { useDownloads } from '../hooks/useDownloads.jsx';
import { useToast } from '../contexts/ToastContext';
import { ArrowDownTrayIcon, DocumentCheckIcon } from '@heroicons/react/24/outline';

export default function DownloadChapterButton({ mangaInfo, chapter }) {
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [success, setSuccess] = useState(false);

  const { isDownloaded, markAsDownloaded } = useDownloads();
  const { showToast } = useToast();
  const chapterId = chapter?.chapter_id || chapter?.id;
  const downloaded = isDownloaded(chapterId);

  const handleDownload = async (e) => {
    e.stopPropagation(); // prevent triggering chapter navigation
    if (downloading || success || downloaded) return;

    try {
      setDownloading(true);
      const res = await getChapterDetail(chapterId);
      const data = res?.data;
      
      let images;
      if (data?.is_komikcast && Array.isArray(data.images)) {
        images = data.images.map(url => `/api/proxy-image?url=${encodeURIComponent(url)}`);
      } else {
        if (!data || !data.chapter?.data) throw new Error("Invalid chapter data");
        images = data.chapter.data.map(filename => `${data.base_url}${data.chapter.path}${filename}`);
      }
      
      await downloadChapterToPDF(mangaInfo, data, images, (p) => setDownloadProgress(p));
      markAsDownloaded(chapterId);
      setSuccess(true);
      showToast("CHAPTER BERHASIL DIUNDUH!", "success");
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      showToast("Gagal mengunduh chapter.", "error");
    } finally {
      setDownloading(false);
      setDownloadProgress(0);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={downloaded}
      className={`p-2 rounded-xl transition-all flex items-center justify-center relative ${downloading ? '' : downloaded ? 'text-green-500/70 cursor-default opacity-80' : 'hover:bg-purple-500/20 text-gray-400 hover:text-purple-300'}`}
      title={downloaded ? "Sudah diunduh" : "Unduh PDF"}
    >
      {downloading ? (
        <div className="radial-progress text-purple-400" style={{"--value":downloadProgress, "--size": "1.2rem", "--thickness": "2px"}} role="progressbar">
           <span className="text-[7px] font-semibold">{downloadProgress}%</span>
        </div>
      ) : success || downloaded ? (
        <DocumentCheckIcon className="w-5 h-5" />
      ) : (
        <ArrowDownTrayIcon className="w-5 h-5" />
      )}
    </button>
  );
}
