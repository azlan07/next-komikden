import { memo } from 'react';

/**
 * LoadingSpinner component untuk indikator loading
 * Optimized with memo to prevent unnecessary re-renders
 */
const LoadingSpinner = memo(({ size = 'md', text = 'Loading...', className = '' }) => {
  const sizeClasses = {
    xs: 'loading-xs',
    sm: 'loading-sm',
    md: 'loading-md',
    lg: 'loading-lg',
    xl: 'w-16 h-16'
  };

  const textSizeClasses = {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  return (
    <div className={`flex flex-col items-center justify-center py-8 ${className}`}>
      <span className={`loading loading-spinner ${sizeClasses[size]} text-purple-500`}></span>
      {text && (
        <p className={`mt-2 text-purple-200/70 ${textSizeClasses[size]}`}>{text}</p>
      )}
    </div>
  );
});

LoadingSpinner.displayName = 'LoadingSpinner';

export default LoadingSpinner;
