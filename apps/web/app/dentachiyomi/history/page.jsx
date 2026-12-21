'use client';

import Link from 'next/link';
import { LoadingState } from '../../components/LoadingState';
import DentaShell from '../components/DentaShell';
import ServerImage from '../components/ServerImage';
import ServerProblem from '../components/ServerProblem';
import useQuery from '../components/useQuery';
import { groupByDay } from '../lib/library.mjs';
import { HISTORY } from '../lib/operations.mjs';

const day = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });

export default function HistoryPage() {
  const { data, error, loading, reload } = useQuery(HISTORY);
  const nodes = data?.chapters.nodes || [];

  return (
    <DentaShell active="Riwayat">
      <div className="kd-section-heading"><h1>Riwayat</h1></div>
      {loading && <LoadingState label="Memuat riwayat…" />}
      {error && <ServerProblem error={error} onRetry={reload} />}
      {data && !nodes.length && <p className="kd-state">Belum ada riwayat baca.</p>}
      {groupByDay(nodes, chapter => chapter.lastReadAt).map(group => (
        <section className="kd-detail-section" key={group.day}>
          <h2>{day.format(new Date(group.day))}</h2>
          <ul className="kd-library">
            {group.items.map(chapter => (
              <li key={chapter.id}>
                <Link href={`/dentachiyomi/read/?chapter=${chapter.id}`} prefetch={false}>
                  <ServerImage path={chapter.manga.thumbnailUrl} />
                  <span className="kd-grow"><strong>{chapter.manga.title}</strong><small>{chapter.name} · {chapter.isRead ? 'Selesai' : `Halaman ${chapter.lastPageRead + 1}`}</small></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </DentaShell>
  );
}
