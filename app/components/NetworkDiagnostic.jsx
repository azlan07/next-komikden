'use client';

import { useState, useEffect } from 'react';
import { testConnection, testAlternativeAPIs } from '../utils/apiTest.jsx';

export default function NetworkDiagnostic({ show = false, onClose }) {
  const [isOpen, setIsOpen] = useState(show);
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState({
    axios: null,
    fetch: null,
    timestamp: null
  });

  useEffect(() => {
    setIsOpen(show);
  }, [show]);

  const runDiagnostics = async () => {
    setTesting(true);
    setResults({ axios: null, fetch: null, timestamp: null });

    try {
      if (process.env.NODE_ENV === 'development') {
        console.log('🔍 Running network diagnostics...');
      }

      const axiosTest = await testConnection();
      const fetchTest = await testAlternativeAPIs();

      setResults({
        axios: axiosTest,
        fetch: fetchTest,
        timestamp: new Date().toLocaleString()
      });
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Diagnostics failed:', error);
      }
      setResults({
        axios: false,
        fetch: false,
        timestamp: new Date().toLocaleString(),
        error: error.message
      });
    } finally {
      setTesting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-base-100 rounded-lg max-w-md w-full max-h-96 overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">Network Diagnostics</h3>
            <button
              className="btn btn-sm btn-ghost"
              onClick={() => {
                setIsOpen(false);
                onClose?.();
              }}
            >
              ✕
            </button>
          </div>

          <div className="space-y-4">
            <button
              className={`btn btn-primary w-full ${testing ? 'loading' : ''}`}
              onClick={runDiagnostics}
              disabled={testing}
            >
              {testing ? 'Testing...' : 'Run Diagnostics'}
            </button>

            {results.timestamp && (
              <div className="bg-base-200 p-4 rounded">
                <h4 className="font-semibold mb-2">Test Results</h4>
                <p className="text-sm opacity-70 mb-3">
                  Last run: {results.timestamp}
                </p>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className={`badge ${results.axios ? 'badge-success' : 'badge-error'}`}>
                      {results.axios ? '✓' : '✗'}
                    </span>
                    <span>Axios Connection</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`badge ${results.fetch ? 'badge-success' : 'badge-error'}`}>
                      {results.fetch ? '✓' : '✗'}
                    </span>
                    <span>Fetch API Fallback</span>
                  </div>
                </div>

                {results.error && (
                  <div className="mt-3 p-2 bg-error/10 rounded text-sm">
                    <strong>Error:</strong> {results.error}
                  </div>
                )}

                {!results.axios && !results.fetch && (
                  <div className="mt-3 p-3 bg-warning/10 rounded text-sm">
                    <strong>Recommendation:</strong>
                    <ul className="mt-1 ml-4 list-disc">
                      <li>Check your internet connection</li>
                      <li>Try disabling VPN if you're using one</li>
                      <li>Check if the API server is down</li>
                      <li>Try again in a few minutes</li>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}