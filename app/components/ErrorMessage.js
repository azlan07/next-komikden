import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

/**
 * ErrorMessage component untuk menampilkan error
 */
const ErrorMessage = ({ error, onRetry }) => {
  return (
    <div className="flex flex-col items-center justify-center py-8">
      <ExclamationTriangleIcon className="w-16 h-16 text-error mb-4" />
      <h3 className="text-lg font-semibold mb-2">Oops! Something went wrong</h3>
      <p className="text-base-content/70 text-center mb-4">
        {error || 'Failed to load data. Please try again.'}
      </p>
      {onRetry && (
        <button 
          className="btn btn-primary"
          onClick={onRetry}
        >
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
