'use client';

import { memo } from 'react';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const BackButton = memo(({ onClick, label = 'Kembali' }) => {
  return (
    <button
      onClick={onClick}
      className="group inline-flex items-center justify-center gap-2 px-4 py-2 sm:px-6 sm:py-3 bg-brutal-lime border-4 border-brutal-dark text-brutal-dark font-black text-sm sm:text-base uppercase shadow-[4px_4px_0_rgba(0,0,0,1)] hover:bg-brutal-pink hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all duration-200"
    >
      <ArrowLeftIcon className="w-5 h-5 sm:w-6 sm:h-6 stroke-2 transition-transform group-hover:-translate-x-1" />
      <span>{label}</span>
    </button>
  );
});

BackButton.displayName = 'BackButton';

export default BackButton;
