'use client';

import { useState } from 'react';
import { LoadingState } from '../../components/LoadingState';
import ServerProblem from '../components/ServerProblem';
import useAction from '../components/useAction';
import useQuery from '../components/useQuery';
import { ABOUT, SETTINGS, SET_SETTINGS } from '../lib/operations.mjs';

const GROUPS = {
  'Unduhan': { downloadAsCbz: 'Simpan sebagai CBZ', autoDownloadNewChapters: 'Unduh otomatis chapter baru', autoDownloadNewChaptersLimit: 'Batas unduh otomatis (0 = tanpa batas)', autoDownloadIgnoreReUploads: 'Abaikan unggahan ulang', downloadsPath: 'Folder unduhan' },
  'Update library': { globalUpdateInterval: 'Interval update (jam, 0 = mati)', updateMangas: 'Perbarui info komik', excludeUnreadChapters: 'Lewati yang masih ada chapter belum dibaca', excludeNotStarted: 'Lewati yang belum mulai dibaca', excludeCompleted: 'Lewati yang sudah tamat' },
  'Sumber': { maxSourcesInParallel: 'Sumber paralel', localSourcePath: 'Folder Local source' },
  'Backup otomatis': { backupPath: 'Folder backup', backupTime: 'Jam backup (HH:mm)', backupInterval: 'Interval (hari, 0 = mati)', backupTTL: 'Simpan selama (hari)' },
  'Cloudflare (FlareSolverr)': { flareSolverrEnabled: 'Aktifkan', flareSolverrUrl: 'URL', flareSolverrTimeout: 'Timeout (detik)', flareSolverrSessionName: 'Nama sesi', flareSolverrSessionTtl: 'Umur sesi (menit)', flareSolverrAsResponseFallback: 'Pakai sebagai fallback respons' },
  'Proxy SOCKS': { socksProxyEnabled: 'Aktifkan', socksProxyVersion: 'Versi', socksProxyHost: 'Host', socksProxyPort: 'Port', socksProxyUsername: 'Username', socksProxyPassword: 'Password' },
};

function Form({ values, onSaved }) {
  const [changes, setChanges] = useState({});
  const [busy, run] = useAction();
  const current = { ...values, ...changes };
  const set = (key, value) => setChanges({ ...changes, [key]: value });

  async function submit(event) {
    event.preventDefault();
    if (await run([SET_SETTINGS, { settings: changes }], 'Pengaturan disimpan.')) {
      setChanges({});
      onSaved();
    }
  }

  return (
    <form onSubmit={submit}>
      {Object.entries(GROUPS).map(([title, fields]) => (
        <fieldset className="kd-form" key={title}>
          <legend className="kd-kicker">{title}</legend>
          {Object.entries(fields).map(([key, label]) => typeof values[key] === 'boolean' ? (
            <label className="kd-inline" key={key}><input type="checkbox" className="kd-check" checked={current[key]} onChange={event => set(key, event.target.checked)} />{label}</label>
          ) : (
            <label key={key}>{label}<input className="kd-input" type={key === 'socksProxyPassword' ? 'password' : typeof values[key] === 'number' ? 'number' : 'text'}
              step="any" required={typeof values[key] === 'number'} value={current[key]}
              onChange={event => set(key, typeof values[key] === 'number' && event.target.value !== '' ? Number(event.target.value) : event.target.value)} /></label>
          ))}
        </fieldset>
      ))}
      <button className="kd-button kd-primary" type="submit" disabled={busy || !Object.keys(changes).length}>Simpan pengaturan server</button>
    </form>
  );
}

export default function ServerSettings() {
  const { data, error, loading, reload } = useQuery(SETTINGS);
  const about = useQuery(ABOUT);
  return (
    <>
      {loading && <LoadingState label="Memuat pengaturan…" />}
      {error && <ServerProblem error={error} onRetry={reload} />}
      {data && <Form values={data.settings} onSaved={reload} />}
      <p className="kd-muted">
        Dentachiyomi mengadopsi fitur <a className="kd-link" href="https://github.com/Suwayomi/Tachidesk-Sorayomi" target="_blank" rel="noopener noreferrer">Sorayomi</a>.
        {about.data && ` Server: ${about.data.aboutServer.name} ${about.data.aboutServer.version}.`}
      </p>
    </>
  );
}
