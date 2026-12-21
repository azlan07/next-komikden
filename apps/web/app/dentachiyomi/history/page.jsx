'use client';

import Link from 'next/link';
import { TrashIcon } from '@heroicons/react/24/outline';
import { LoadingState } from '../../components/LoadingState';
import DentaShell from '../components/DentaShell';
import ServerImage from '../components/ServerImage';
import ServerProblem from '../components/ServerProblem';
import useAction from '../components/useAction';
import useQuery from '../components/useQuery';
import { groupByDay } from '../lib/library.mjs';
import { HISTORY, UPDATE_CHAPTERS } from '../lib/operations.mjs';

const day = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });

export default function HistoryPage() {
  const { data, error, loading, reload } = useQuery(HISTORY);
  const [busy, run] = useAction();
  const nodes = data?.chapters.nodes || [];

  async function remove(chapter) {
    if (!window.confirm(`Hapus riwayat ${chapter.name}? Status bacanya direset.`)) return;
    if (await run([UPDATE_CHAPTERS, { ids: [chapter.id], patch: { isRead: false, lastPageRead: 0 } }])) reload();
  }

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
                <button className="kd-button kd-icon" type="button" disabled={busy} aria-label={`Hapus riwayat ${chapter.name}`} onClick={() => remove(chapter)}><TrashIcon aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </DentaShell>
  );
}
