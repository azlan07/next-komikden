'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LoadingState } from '../../components/LoadingState';
import { useToast } from '../../contexts/ToastContext';
import DentaShell from '../components/DentaShell';
import ServerImage from '../components/ServerImage';
import ServerProblem from '../components/ServerProblem';
import useQuery from '../components/useQuery';
import { gql } from '../lib/client.mjs';
import { groupExtensions } from '../lib/lists.mjs';
import { EXTENSIONS, FETCH_EXTENSIONS, UPDATE_EXTENSION } from '../lib/operations.mjs';

const PAGE = 50;

function Group({ title, items, busy, onChange }) {
  const [limit, setLimit] = useState(PAGE);
  if (!items.length) return null;
  return (
    <section className="kd-detail-section">
      <h2>{title} <span className="kd-muted">({items.length})</span></h2>
      <ul className="kd-library">
        {items.slice(0, limit).map(item => (
          <li key={item.pkgName}>
            <ServerImage path={item.iconUrl} className="kd-ext-icon" />
            <span className="kd-grow">
              <strong>{item.name}</strong>
              <small>{[item.lang.toUpperCase(), item.versionName, item.contentWarning === 'NSFW' && '18+', item.isObsolete && 'Usang'].filter(Boolean).join(' · ')}</small>
            </span>
            {item.isInstalled && item.hasUpdate && <button className="kd-button kd-primary" type="button" disabled={busy} onClick={() => onChange(item, { update: true })}>Perbarui</button>}
            {item.isInstalled
              ? <button className="kd-button" type="button" disabled={busy} onClick={() => onChange(item, { uninstall: true })}>Hapus</button>
              : <button className="kd-button" type="button" disabled={busy} onClick={() => onChange(item, { install: true })}>Pasang</button>}
          </li>
        ))}
      </ul>
      {items.length > limit && <div className="kd-more"><button className="kd-button" type="button" onClick={() => setLimit(limit + PAGE)}>Tampilkan lagi</button></div>}
    </section>
  );
}

export default function ExtensionsPage() {
  const { data, error, loading, reload } = useQuery(EXTENSIONS);
  const [q, setQ] = useState('');
  const [lang, setLang] = useState('');
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();
  const list = data?.extensions.nodes || [];
  const langs = [...new Set(list.map(item => item.lang))].sort();
  const groups = groupExtensions(list, { q, lang });

  async function run(operation, variables) {
    setBusy(true);
    try {
      await gql(operation, variables, { timeout: 180000 });
    } catch (failure) {
      showToast(failure.message, 'error');
    } finally {
      reload();
      setBusy(false);
    }
  }
  const change = (item, patch) => run(UPDATE_EXTENSION, { id: item.pkgName, patch });

  return (
    <DentaShell active="Extension">
      <div className="kd-section-heading"><h1>Extension</h1><span role="status">{busy ? 'Memproses…' : ''}</span></div>
      <div className="kd-toolbar">
        <label className="kd-search"><input type="search" aria-label="Cari extension" placeholder="Cari extension…" value={q} onChange={event => setQ(event.target.value)} /></label>
        <select className="kd-button kd-sort" aria-label="Bahasa" value={lang} onChange={event => setLang(event.target.value)}>
          <option value="">Semua bahasa</option>
          {langs.map(code => <option key={code} value={code}>{code.toUpperCase()}</option>)}
        </select>
        <button className="kd-button" type="button" disabled={busy} onClick={() => run(FETCH_EXTENSIONS)}>Segarkan</button>
      </div>
      {loading && <LoadingState label="Memuat extension…" />}
      {error && <ServerProblem error={error} onRetry={reload} />}
      {data && !list.length && <div className="kd-state">
        <p>Belum ada extension. Tambahkan repo di pengaturan, lalu tekan Segarkan.</p>
        <Link className="kd-button" href="/dentachiyomi/settings/">Buka pengaturan</Link>
      </div>}
      <Group title="Ada pembaruan" items={groups.updates} busy={busy} onChange={change} />
      <Group title="Terpasang" items={groups.installed} busy={busy} onChange={change} />
      <Group title="Tersedia" items={groups.available} busy={busy} onChange={change} />
    </DentaShell>
  );
}
