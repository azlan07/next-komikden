'use client';

import { useRef, useState } from 'react';
import useAction from '../components/useAction';
import { assetUrl, authHeaders, gqlUpload, loadSettings } from '../lib/client.mjs';
import { CREATE_BACKUP, RESTORE_BACKUP, RESTORE_STATUS, VALIDATE_BACKUP } from '../lib/operations.mjs';

export default function Backup() {
  const [busy, run] = useAction();
  const [progress, setProgress] = useState('');
  const input = useRef(null);

  const download = () => run(async gql => {
    const { createBackup } = await gql(CREATE_BACKUP, {}, { timeout: 300000 });
    const settings = loadSettings();
    const response = await fetch(assetUrl(createBackup.url, settings), { headers: authHeaders(settings), credentials: 'omit' });
    if (!response.ok) throw new Error('File backup gagal diunduh.');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(await response.blob());
    link.download = createBackup.url.split('/').pop();
    link.click();
    // Revoking at once can cancel the download in Safari.
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  });

  async function restore(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    await run(async gql => {
      const { validateBackup } = await gqlUpload(VALIDATE_BACKUP, 'backup', file, {});
      const missing = validateBackup.missingSources.map(source => source.name).join(', ');
      if (!window.confirm(`Pulihkan ${file.name}? Data di server akan digabung dengan isi backup.${missing ? `\nSumber yang belum terpasang: ${missing}` : ''}`)) return;
      const { restoreBackup } = await gqlUpload(RESTORE_BACKUP, 'backup', file, {});
      let status = restoreBackup.status;
      while (status && !['SUCCESS', 'FAILURE'].includes(status.state)) {
        setProgress(`Memulihkan ${status.mangaProgress}/${status.totalManga}…`);
        await new Promise(resolve => setTimeout(resolve, 1500));
        status = (await gql(RESTORE_STATUS, { id: restoreBackup.id })).restoreStatus;
      }
      if (status?.state === 'FAILURE') throw new Error('Pemulihan gagal.');
      setProgress('Pemulihan selesai.');
    });
  }

  return (
    <div className="kd-form">
      <p className="kd-muted">Format backup kompatibel dengan Mihon. Jika server memakai password, pemulihan hanya bisa dari WebUI server.</p>
      <button className="kd-button" type="button" disabled={busy} onClick={download}>Buat dan unduh backup</button>
      <input ref={input} type="file" accept=".tachibk,.gz" hidden onChange={restore} />
      <button className="kd-button" type="button" disabled={busy} onClick={() => input.current.click()}>Pulihkan dari file</button>
      {progress && <p role="status">{progress}</p>}
    </div>
  );
}
