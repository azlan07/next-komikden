'use client';

import { ArrowPathIcon } from '@heroicons/react/24/outline';

export default function RefreshButton() {
  return (
    <button className="kd-button kd-icon" type="button" aria-label="Muat ulang halaman" title="Muat ulang" onClick={() => window.location.reload()}>
      <ArrowPathIcon aria-hidden="true" />
    </button>
  );
}
