import { memo } from 'react';

const LoadingSpinner = memo(({ size = 'md', text = 'LOADING...', className = '' }) => {
  const sizeClasses = {
    xs: 'w-4 h-4',
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20'
  };

  const textSizeClasses = {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
    xl: 'text-2xl'
  };

  return (
    <div className={`flex flex-col items-center justify-center py-8 ${className}`}>
      <div className={`${sizeClasses[size]} bg-brutal-lime border-4 border-brutal-dark animate-spin shadow-brutal-sm mb-4`}></div>
      {text && (
        <p className={`mt-2 text-brutal-dark font-black font-mono uppercase bg-brutal-pink px-2 border-2 border-brutal-dark shadow-brutal-sm ${textSizeClasses[size]}`}>
          {text}
        </p>
      )}
    </div>
  );
});

LoadingSpinner.displayName = 'LoadingSpinner';

export default LoadingSpinner;
