'use client';

import { memo, useMemo } from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const ErrorMessage = memo(({ error, onRetry }) => {
  const isNetworkError = useMemo(() => {
    return error?.includes('Network') ||
      error?.includes('timeout') ||
      error?.includes('connection') ||
      error?.includes('internet');
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className="bg-brutal-pink border-4 border-brutal-dark shadow-brutal p-8 text-center max-w-lg w-full">
        <ExclamationTriangleIcon className="w-20 h-20 text-brutal-dark mx-auto mb-6 stroke-2" />
        <h3 className="text-3xl font-black mb-4 text-brutal-dark uppercase">SYSTEM ERROR</h3>
        <p className="font-mono font-bold text-brutal-dark bg-white border-2 border-brutal-dark p-2 mb-6">
          {error || 'FAILED TO LOAD DATA. PLEASE TRY AGAIN.'}
        </p>

        {onRetry && (
          <button
            className="px-6 py-3 bg-brutal-lime border-4 border-brutal-dark shadow-brutal-sm font-black uppercase text-xl hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all text-brutal-dark"
            onClick={onRetry}
          >
            TRY AGAIN
          </button>
        )}

        {isNetworkError && (
          <p className="mt-4 text-sm font-mono text-brutal-dark">
            Check your internet connection and try again.
          </p>
        )}
      </div>
    </div>
  );
});

ErrorMessage.displayName = 'ErrorMessage';

export default ErrorMessage;
