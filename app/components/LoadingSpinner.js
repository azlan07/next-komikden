/**
 * LoadingSpinner component untuk indikator loading
 */
const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const sizeClasses = {
    sm: 'loading-sm',
    md: 'loading-md', 
    lg: 'loading-lg'
  };

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <span className={`loading loading-spinner ${sizeClasses[size]} text-primary`}></span>
      {text && (
        <p className="mt-2 text-base-content/70">{text}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;
