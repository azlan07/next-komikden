'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LoadingState } from '../../components/LoadingState';
import DentaShell from '../components/DentaShell';
import ServerImage from '../components/ServerImage';
import ServerProblem from '../components/ServerProblem';
import useAction from '../components/useAction';
import useQuery from '../components/useQuery';
import { groupByDay } from '../lib/library.mjs';
import { ENQUEUE, UPDATES } from '../lib/operations.mjs';

const day = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });

function Batch({ offset, onMore }) {
  const { data, error, loading, reload } = useQuery(UPDATES, { offset });
  const [busy, run] = useAction();
  if (loading) return <LoadingState label="Memuat update…" />;
  if (!data) return <ServerProblem error={error} onRetry={reload} />;
  const { nodes, pageInfo } = data.chapters;
  return (
    <>
      {!offset && !nodes.length && <p className="kd-state">Belum ada chapter di library.</p>}
      {groupByDay(nodes, chapter => chapter.fetchedAt).map(group => (
        <section className="kd-detail-section" key={group.day}>
          <h2>{day.format(new Date(group.day))}</h2>
          <ul className="kd-library">
            {group.items.map(chapter => (
              <li key={chapter.id}>
                <Link href={`/dentachiyomi/read/?chapter=${chapter.id}`} prefetch={false} className={chapter.isRead ? 'kd-muted' : undefined}>
                  <ServerImage path={chapter.manga.thumbnailUrl} />
                  <span className="kd-grow"><strong>{chapter.manga.title}</strong><small>{chapter.name}</small></span>
                </Link>
                <button className="kd-button" type="button" disabled={busy || chapter.isDownloaded}
                  onClick={() => run([ENQUEUE, { ids: [chapter.id] }], 'Masuk antrean unduhan.')}>
                  {chapter.isDownloaded ? 'Terunduh' : 'Unduh'}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {pageInfo.hasNextPage && onMore && <div className="kd-more"><button className="kd-button" type="button" onClick={onMore}>Muat lagi</button></div>}
    </>
  );
}

export default function UpdatesPage() {
  const [pages, setPages] = useState(1);
  return (
    <DentaShell active="Update">
      <div className="kd-section-heading"><h1>Update</h1></div>
      {Array.from({ length: pages }, (_, index) => <Batch key={index} offset={index * 50} onMore={index === pages - 1 ? () => setPages(pages + 1) : null} />)}
    </DentaShell>
  );
}
