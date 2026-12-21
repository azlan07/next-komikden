import Link from 'next/link';

export default function ServerProblem({ error, onRetry }) {
  return (
    <div className="kd-state" role="alert">
      <p>{error.message}</p>
      <div className="kd-actions kd-center">
        {onRetry && <button className="kd-button" type="button" onClick={onRetry}>Coba lagi</button>}
        {error.kind && error.kind !== 'graphql' && <Link className="kd-button" href="/dentachiyomi/settings/">Buka pengaturan</Link>}
      </div>
    </div>
  );
}
