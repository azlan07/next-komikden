'use client';

import { useState, useSyncExternalStore } from 'react';
import { TrashIcon } from '@heroicons/react/24/outline';
import { LoadingState } from '../../components/LoadingState';
import { useToast } from '../../contexts/ToastContext';
import DentaShell from '../components/DentaShell';
import ServerProblem from '../components/ServerProblem';
import useQuery from '../components/useQuery';
import ReaderSettings from '../read/ReaderSettings';
import { loadPrefs, savePrefs } from '../read/prefs';
import Backup from './Backup';
import Categories from './Categories';
import ServerSettings from './ServerSettings';
import { gql, loadSettings, normalizeServerUrl, saveSettings } from '../lib/client.mjs';
import { ABOUT, ADD_STORE, REMOVE_STORE, STORES } from '../lib/operations.mjs';

function ConnectionForm({ onSaved }) {
  const [form, setForm] = useState(loadSettings);
  const [status, setStatus] = useState(null);
  const field = name => ({ value: form[name], onChange: event => setForm({ ...form, [name]: event.target.value }) });

  async function submit(event) {
    event.preventDefault();
    setStatus({ pending: true });
    try {
      const settings = { ...form, url: normalizeServerUrl(form.url) };
      saveSettings(settings);
      setForm(settings);
      onSaved();
      const { aboutServer } = await gql(ABOUT, {}, { settings, timeout: 8000 });
      setStatus({ text: `Tersambung: ${aboutServer.name} ${aboutServer.version}` });
    } catch (error) {
      setStatus({ error: error instanceof TypeError ? 'Alamat server tidak valid.' : error.message });
    }
  }

  return (
    <form className="kd-form" onSubmit={submit}>
      <label>Alamat server<input className="kd-input" required autoComplete="url" {...field('url')} /></label>
      <label>Username (opsional)<input className="kd-input" autoComplete="username" {...field('username')} /></label>
      <label>Password<input className="kd-input" type="password" autoComplete="current-password" {...field('password')} /></label>
      <button className="kd-button kd-primary" type="submit" disabled={status?.pending}>Simpan dan tes koneksi</button>
      {status?.text && <p role="status">{status.text}</p>}
      {status?.error && <p role="alert">{status.error}</p>}
    </form>
  );
}

function Stores() {
  const { data, error, loading, reload } = useQuery(STORES);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();

  async function change(operation, indexUrl) {
    setBusy(true);
    try {
      await gql(operation, { indexUrl });
      setUrl('');
      reload();
    } catch (failure) {
      showToast(failure.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="kd-detail-section" aria-labelledby="store-title">
      <h2 id="store-title">Repo extension</h2>
      {loading && <LoadingState label="Memuat repo…" />}
      {error && <ServerProblem error={error} onRetry={reload} />}
      {data && !data.extensionStores.nodes.length && <p className="kd-state">Belum ada repo. Tambahkan URL index repo pilihanmu.</p>}
      <ul className="kd-library">
        {data?.extensionStores.nodes.map(store => (
          <li key={store.indexUrl}>
            <span className="kd-grow"><strong>{store.name}</strong><small>{store.indexUrl}</small></span>
            <button className="kd-button kd-icon" type="button" disabled={busy} aria-label={`Hapus repo ${store.name}`}
              onClick={() => change(REMOVE_STORE, store.indexUrl)}><TrashIcon aria-hidden="true" /></button>
          </li>
        ))}
      </ul>
      <form className="kd-form" onSubmit={event => { event.preventDefault(); change(ADD_STORE, url.trim()); }}>
        <label>URL index repo<input className="kd-input" type="url" required value={url} onChange={event => setUrl(event.target.value)} /></label>
        <button className="kd-button" type="submit" disabled={busy}>Tambah repo</button>
      </form>
    </section>
  );
}

function ReaderDefaults() {
  const [prefs, setPrefs] = useState(loadPrefs);
  return <ReaderSettings prefs={prefs} onChange={patch => { const next = { ...prefs, ...patch }; savePrefs(next); setPrefs(next); }} />;
}

// Server-backed sections load only when opened.
function Section({ title, children }) {
  const [opened, setOpened] = useState(false);
  return (
    <details className="kd-detail-section" onToggle={event => { if (event.currentTarget.open) setOpened(true); }}>
      <summary><h2>{title}</h2></summary>
      {opened && children}
    </details>
  );
}

const subscribe = () => () => {};

export default function SettingsPage() {
  // Settings live in localStorage, so the form renders only in the browser.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const [saved, setSaved] = useState(0);
  return (
    <DentaShell active="Pengaturan">
      <div className="kd-section-heading"><h1>Pengaturan</h1><span>Server Suwayomi</span></div>
      {mounted && <>
        <ConnectionForm onSaved={() => setSaved(value => value + 1)} />
        <Stores key={saved} />
        <div key={`sections-${saved}`}>
          <Section title="Reader"><ReaderDefaults /></Section>
          <Section title="Kategori"><Categories /></Section>
          <Section title="Backup dan pemulihan"><Backup /></Section>
          <Section title="Server"><ServerSettings /></Section>
        </div>
      </>}
    </DentaShell>
  );
}
