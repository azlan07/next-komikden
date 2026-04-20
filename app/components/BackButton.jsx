'use client';

import { ArrowLeftIcon } from '@heroicons/react/24/outline';

/**
 * Standard dynamic back button with consistent premium styling.
 * @param {Function} onClick - Custom back handler
 * @param {string} label - Text label (default: "Kembali")
 */
export default function BackButton({ onClick, label = 'Kembali' }) {
  return (
    <button
      onClick={onClick}
      className="group inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 bg-gray-900/60 hover:bg-gray-800/80 backdrop-blur-md text-gray-300 hover:text-white text-xs sm:text-sm font-medium rounded-full transition-all duration-300 shadow-md hover:shadow-lg border border-gray-700/50"
    >
      <ArrowLeftIcon className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:-translate-x-1" />
      <span>{label}</span>
    </button>
  );
}
