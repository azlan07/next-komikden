import { mkdir, writeFile } from 'node:fs/promises';

const fingerprints = [...new Set((process.env.ANDROID_SHA256_FINGERPRINTS || '')
  .split(',').map(value => value.trim().toUpperCase()).filter(Boolean))];
if (fingerprints.some(value => !/^(?:[A-F0-9]{2}:){31}[A-F0-9]{2}$/.test(value))) {
  throw new Error('ANDROID_SHA256_FINGERPRINTS harus berupa SHA-256 dalam format AA:BB:….');
}
const statements = fingerprints.length ? [{
  relation: ['delegate_permission/common.handle_all_urls'],
  target: {
    namespace: 'android_app',
    package_name: 'app.komikden.android',
    sha256_cert_fingerprints: fingerprints,
  },
}] : [];
await mkdir('out/.well-known', { recursive: true });
await writeFile('out/.well-known/assetlinks.json', JSON.stringify(statements, null, 2) + '\n');
