'use client';

import { useState, memo, useMemo } from 'react';
import { ExclamationTriangleIcon, WrenchScrewdriverIcon } from '@heroicons/react/24/outline';
import NetworkDiagnostic from './NetworkDiagnostic.jsx';

/**
 * ErrorMessage component untuk menampilkan error
 * Optimized with memo and useMemo
 */
const ErrorMessage = memo(({ error, onRetry }) => {
  const [showDiagnostic, setShowDiagnostic] = useState(false);

  const isNetworkError = useMemo(() => {
    return error?.includes('Network') ||
      error?.includes('timeout') ||
      error?.includes('connection') ||
      error?.includes('internet');
  }, [error]);

  return (
    <>
      <div className="flex flex-col items-center justify-center py-8">
        <ExclamationTriangleIcon className="w-16 h-16 text-red-400 mb-4" />
        <h3 className="text-lg font-semibold mb-2 text-white">Oops! Something went wrong</h3>
        <p className="text-purple-200/70 text-center mb-4 max-w-md">
          {error || 'Failed to load data. Please try again.'}
        </p>

        <div className="flex gap-3 flex-wrap justify-center">
          {onRetry && (
            <button
              className="btn bg-gradient-to-r from-purple-600 to-purple-500 border-none text-white hover:from-purple-500 hover:to-purple-400"
              onClick={onRetry}
            >
              Try Again
            </button>
          )}

          {isNetworkError && (
            <button
              className="btn btn-outline border-purple-500/50 text-purple-300 hover:bg-purple-500/20 hover:border-purple-400"
              onClick={() => setShowDiagnostic(true)}
            >
              <WrenchScrewdriverIcon className="w-4 h-4 mr-2" />
              Network Test
            </button>
          )}
        </div>
      </div>

      <NetworkDiagnostic
        show={showDiagnostic}
        onClose={() => setShowDiagnostic(false)}
      />
    </>
  );
});

ErrorMessage.displayName = 'ErrorMessage';

export default ErrorMessage;
