'use client';

import { ArrowTopRightOnSquareIcon, CheckIcon } from '@heroicons/react/24/outline';
import { REACTIONS } from '../utils/discussion.mjs';
import { LoadingState, Skeleton, Spinner } from './LoadingState';

const formatNumber = new Intl.NumberFormat('id-ID');
const formatCompact = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 });

export function ShinigamiLink({ href }) {
  return (
    <a className="kd-button" href={href} target="_blank" rel="noopener noreferrer">
      Buka di Shinigami<ArrowTopRightOnSquareIcon aria-hidden="true" />
    </a>
  );
}

/* eslint-disable @next/next/no-img-element -- reaction images are small public PNGs */
function ReactionTile({ artwork, label, count, selected, disabled, onClick }) {
  return (
    <button className="kd-reaction-tile" type="button" aria-pressed={selected}
      aria-label={`${label}, ${formatNumber.format(count)} reaksi`} aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}>
      {selected && <CheckIcon className="kd-reaction-check" aria-hidden="true" />}
      <img src={`/reactions/${artwork}`} alt="" width="48" height="48"
        decoding="async" onError={event => { event.currentTarget.hidden = true; }} />
      <strong title={formatNumber.format(count)}>{formatCompact.format(count)}</strong>
      <span>{label}</span>
    </button>
  );
}

export default function PageReactions({ reactions, sourceHref, hideUnavailable = false }) {
  const { data, enabled, pending, saveError, retry, select } = reactions;
  if (!enabled) return null;
  if (data === undefined) return (
    <div className="kd-reactions">
      <LoadingState label="Memuat reaksi…">
        <Skeleton className="kd-reaction-heading-skeleton" />
        <div className="kd-reaction-grid">
          {REACTIONS.map(({ id }) => <Skeleton className="kd-tile-skeleton" key={id} />)}
        </div>
      </LoadingState>
    </div>
  );
  if (!data) return hideUnavailable ? null : (
    <div className="du-alert kd-discussion-alert" role="status">
      <p>Reaksi gagal dimuat di KomikDen.</p>
      <div className="kd-actions">
        <button className="kd-button" type="button" onClick={retry}>Muat ulang reaksi</button>
        <ShinigamiLink href={sourceHref} />
      </div>
    </div>
  );

  const counts = REACTIONS.map(({ id }) => {
    const count = data.reactions[id];
    return Number.isSafeInteger(count) && count > 0 ? count : 0;
  });
  const total = counts.reduce((sum, count) => sum + count, 0);
  return (
    <section className="kd-reactions" aria-label="Reaksi halaman">
      <p className="kd-reaction-total" aria-live="polite">
        <strong title={formatNumber.format(total)}>{formatNumber.format(total)}</strong> reaksi
      </p>
      <div className="kd-reaction-grid">
        {REACTIONS.map(({ id, label, artwork }, index) => (
          <ReactionTile key={id} artwork={artwork} label={label} count={counts[index]}
            selected={data.my_reaction === id} disabled={pending} onClick={() => select(id)} />
        ))}
      </div>
      {pending && <p className="kd-reaction-feedback" role="status"><Spinner />Menyimpan reaksi…</p>}
      {saveError && <div className="kd-reaction-feedback" role="alert">
        <span>{saveError}</span>
        <a className="kd-link" href={sourceHref} target="_blank" rel="noopener noreferrer">Buka di Shinigami</a>
      </div>}
    </section>
  );
}
