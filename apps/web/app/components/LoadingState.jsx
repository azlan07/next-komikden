export function Spinner() {
  return <span className="du-loading du-loading-spinner du-loading-sm kd-spinner" aria-hidden="true" />;
}

export function Skeleton({ className = '' }) {
  return <span className={`du-skeleton kd-skeleton ${className}`} aria-hidden="true" />;
}

export function LoadingState({ label, children }) {
  if (children) return (
    <div role="status">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
  return <p className="kd-state kd-loading" role="status"><Spinner />{label}</p>;
}
