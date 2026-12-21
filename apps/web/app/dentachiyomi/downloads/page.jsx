'use client';

import Link from 'next/link';
import { ArrowDownIcon, ArrowUpIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { LoadingState } from '../../components/LoadingState';
import DentaShell from '../components/DentaShell';
import ServerProblem from '../components/ServerProblem';
import useAction from '../components/useAction';
import usePoll from '../components/usePoll';
import useQuery from '../components/useQuery';
import { CLEAR_DOWNLOADER, DEQUEUE, DOWNLOADS, REORDER, START_DOWNLOADER, STOP_DOWNLOADER } from '../lib/operations.mjs';

const STATES = { QUEUED: 'Menunggu', DOWNLOADING: 'Mengunduh', FINISHED: 'Selesai', ERROR: 'Gagal' };

export default function DownloadsPage() {
  const { data, error, loading, reload } = useQuery(DOWNLOADS);
  const [busy, run] = useAction();
  const status = data?.downloadStatus;
  const queue = status?.queue || [];
  usePoll(queue.length > 0, reload);
  const act = async (operation, variables) => { await run([operation, variables]); reload(); };
  const running = status?.state === 'STARTED';

  return (
    <DentaShell active="Antrean">
      <div className="kd-section-heading"><h1>Antrean unduhan</h1><span>Disimpan di server</span></div>
      {loading && <LoadingState label="Memuat antrean…" />}
      {error && <ServerProblem error={error} onRetry={reload} />}
      {status && !queue.length && <p className="kd-state">Antrean kosong.</p>}
      {queue.length > 0 && (
        <div className="kd-actions">
          <button className="kd-button kd-primary" type="button" disabled={busy} onClick={() => act(running ? STOP_DOWNLOADER : START_DOWNLOADER)}>{running ? 'Jeda' : 'Lanjutkan'}</button>
          <button className="kd-button" type="button" disabled={busy} onClick={() => { if (window.confirm('Kosongkan antrean unduhan?')) act(CLEAR_DOWNLOADER); }}>Kosongkan</button>
        </div>
      )}
      <ul className="kd-library kd-filters">
        {queue.map((item, index) => (
          <li key={item.chapter.id}>
            <Link href={`/dentachiyomi/manga/?id=${item.manga.id}`} prefetch={false}>
              <span className="kd-grow">
                <strong>{item.manga.title}</strong>
                <small>{item.chapter.name} · {STATES[item.state]}{item.tries > 0 && ` · percobaan ${item.tries + 1}`}</small>
                <progress className="du-progress kd-progress" max="1" value={item.progress} aria-label={`Progres ${item.chapter.name}`} />
              </span>
            </Link>
            <button className="kd-button kd-icon" type="button" disabled={busy || index === 0} aria-label={`Naikkan ${item.chapter.name}`} onClick={() => act(REORDER, { id: item.chapter.id, to: index - 1 })}><ArrowUpIcon aria-hidden="true" /></button>
            <button className="kd-button kd-icon" type="button" disabled={busy || index === queue.length - 1} aria-label={`Turunkan ${item.chapter.name}`} onClick={() => act(REORDER, { id: item.chapter.id, to: index + 1 })}><ArrowDownIcon aria-hidden="true" /></button>
            <button className="kd-button kd-icon" type="button" disabled={busy} aria-label={`Batalkan ${item.chapter.name}`} onClick={() => act(DEQUEUE, { ids: [item.chapter.id] })}><XMarkIcon aria-hidden="true" /></button>
          </li>
        ))}
      </ul>
    </DentaShell>
  );
}
