'use client';

import Link from 'next/link';
import { LoadingState } from '../components/LoadingState';
import DentaShell from './components/DentaShell';
import ServerImage from './components/ServerImage';
import ServerProblem from './components/ServerProblem';
import useQuery from './components/useQuery';
import { SOURCES } from './lib/operations.mjs';

export default function SourcesPage() {
  const { data, error, loading, reload } = useQuery(SOURCES);
  const sources = data?.sources.nodes || [];
  const langs = [...new Set(sources.map(source => source.lang))].sort();
  return (
    <DentaShell active="Sumber">
      <div className="kd-section-heading"><h1>Sumber</h1><span>{data ? `${sources.length} sumber` : ''}</span></div>
      {loading && <LoadingState label="Memuat sumber…" />}
      {error && <ServerProblem error={error} onRetry={reload} />}
      {langs.map(lang => (
        <section className="kd-detail-section" key={lang}>
          <h2>{lang.toUpperCase()}</h2>
          <ul className="kd-library">
            {sources.filter(source => source.lang === lang).map(source => (
              <li key={source.id}>
                <Link href={`/dentachiyomi/source/?id=${source.id}`} prefetch={false}>
                  <ServerImage path={source.iconUrl} className="kd-ext-icon" />
                  <strong>{source.displayName}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {data && <p className="kd-muted">Sumber lain muncul setelah extension dipasang.</p>}
    </DentaShell>
  );
}
