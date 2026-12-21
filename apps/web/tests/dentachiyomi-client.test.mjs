import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assetUrl, authHeaders, gql, loadSettings, normalizeServerUrl } from '../app/dentachiyomi/lib/client.mjs';

const settings = { url: 'http://h', username: '', password: '' };
// A short timeout keeps the request timer from holding the test process open.
const timeout = 10;
const reply = (status, body) => async () => new Response(body ? JSON.stringify(body) : 'Not Found', { status });

test('server address is normalized', () => {
  assert.equal(normalizeServerUrl(' localhost:4567/ '), 'http://localhost:4567');
  assert.equal(normalizeServerUrl('https://rumah.lan/suwayomi//'), 'https://rumah.lan/suwayomi');
  assert.throws(() => normalizeServerUrl('ftp://x'));
  assert.throws(() => normalizeServerUrl('   '));
});

test('asset paths stay under the server subpath', () => {
  assert.equal(assetUrl('/api/v1/manga/1/thumbnail', { url: 'http://h/s' }), 'http://h/s/api/v1/manga/1/thumbnail');
  assert.equal(assetUrl('https://cdn.example/x.png', settings), 'https://cdn.example/x.png');
});

test('settings default without a browser', () => {
  assert.deepEqual(loadSettings(), { url: 'https://suwayomi.utiedev.web.id', username: '', password: '' });
});

test('gql posts to the server and returns data', async () => {
  let seen;
  const fetchImpl = async (url, init) => { seen = { url, init }; return new Response('{"data":{"ok":1}}'); };
  assert.deepEqual(await gql('q', { id: '9223372036854775807' }, { settings, fetchImpl, timeout }), { ok: 1 });
  assert.equal(seen.url, 'http://h/api/graphql');
  assert.equal(JSON.parse(seen.init.body).variables.id, '9223372036854775807');
  assert.equal(seen.init.headers.Authorization, undefined);
});

test('gql reports failures by kind', async () => {
  const run = fetchImpl => gql('q', {}, { settings, fetchImpl, timeout });
  await assert.rejects(run(reply(200, { errors: [{ message: 'boom' }] })), { kind: 'graphql', message: 'boom' });
  await assert.rejects(run(reply(401)), { kind: 'auth' });
  // Suwayomi answers unauthorized GraphQL calls with 404.
  await assert.rejects(run(reply(404)), { kind: 'auth' });
  await assert.rejects(run(reply(500)), { kind: 'offline' });
  await assert.rejects(run(() => Promise.reject(new TypeError())), { kind: 'offline' });
});

test('an aborted request stays an abort', async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(gql('q', {}, { settings, timeout, signal: controller.signal, fetchImpl: async (url, { signal }) => { throw signal.reason; } }), { name: 'AbortError' });
});

test('basic auth is sent only with a username, non-ASCII included', () => {
  assert.deepEqual(authHeaders(settings), {});
  const { Authorization } = authHeaders({ username: 'a', password: 'pässword' });
  assert.equal(Buffer.from(Authorization.slice(6), 'base64').toString('utf8'), 'a:pässword');
});
