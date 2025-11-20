'use client';

import { useState, useEffect } from 'react';

export default function ErrorBoundary({ children, fallback }) {
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleError = (event) => {
      console.error('Global error caught:', event.error);
      setHasError(true);
      setError(event.error);
    };

    const handleUnhandledRejection = (event) => {
      console.error('Unhandled promise rejection:', event.reason);
      setHasError(true);
      setError(event.reason);
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  const retry = () => {
    setHasError(false);
    setError(null);
  };

  if (hasError) {
    if (fallback) {
      return fallback(error, retry);
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-base-100">
        <div className="card w-96 bg-base-200 shadow-xl">
          <div className="card-body">
            <h2 className="card-title text-error">Something went wrong</h2>
            <p className="text-sm opacity-70">
              {error?.message || 'An unexpected error occurred'}
            </p>
            {process.env.NODE_ENV === 'development' && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm opacity-60">
                  Error Details
                </summary>
                <pre className="text-xs mt-2 overflow-auto">
                  {error?.stack || error?.toString() || 'No stack trace available'}
                </pre>
              </details>
            )}
            <div className="card-actions justify-end">
              <button 
                className="btn btn-primary"
                onClick={retry}
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return children;
}