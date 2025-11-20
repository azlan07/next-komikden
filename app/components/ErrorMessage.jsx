'use client';

import { useState } from 'react';
import { ExclamationTriangleIcon, WrenchScrewdriverIcon } from '@heroicons/react/24/outline';
import NetworkDiagnostic from './NetworkDiagnostic.jsx';

/**
 * ErrorMessage component untuk menampilkan error
 */
const ErrorMessage = ({ error, onRetry }) => {
  const [showDiagnostic, setShowDiagnostic] = useState(false);
  
  const isNetworkError = error?.includes('Network') || 
                         error?.includes('timeout') || 
                         error?.includes('connection') ||
                         error?.includes('internet');

  return (
    <>
      <div className="flex flex-col items-center justify-center py-8">
        <ExclamationTriangleIcon className="w-16 h-16 text-error mb-4" />
        <h3 className="text-lg font-semibold mb-2">Oops! Something went wrong</h3>
        <p className="text-base-content/70 text-center mb-4 max-w-md">
          {error || 'Failed to load data. Please try again.'}
        </p>
        
        <div className="flex gap-3 flex-wrap justify-center">
          {onRetry && (
            <button 
              className="btn btn-primary"
              onClick={onRetry}
            >
              Try Again
            </button>
          )}
          
          {isNetworkError && (
            <button 
              className="btn btn-outline btn-secondary"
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
};

export default ErrorMessage;
