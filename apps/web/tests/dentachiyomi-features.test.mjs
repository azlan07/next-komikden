import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gqlUpload } from '../app/dentachiyomi/lib/client.mjs';
import { viewLibrary, groupByDay } from '../app/dentachiyomi/lib/library.mjs';
import { tapAction, stepPage } from '../app/dentachiyomi/lib/reader.mjs';
import { filterChange, preferenceChange } from '../app/dentachiyomi/lib/sources.mjs';
import { matchChapters } from '../app/dentachiyomi/lib/migrate.mjs';

const manga = (title, extra) => ({ title, unreadCount: 0, downloadCount: 0, status: 'ONGOING', inLibraryAt: '0', latestUploadedChapter: null, categories: { nodes: [] }, ...extra });
const titles = list => list.map(item => item.title);

test('library filters by category, search, and state', () => {
  const list = [manga('B', { unreadCount: 2, categories: { nodes: [{ id: 3 }] } }), manga('A', { downloadCount: 1, status: 'COMPLETED' })];
  const view = options => titles(viewLibrary(list, { category: null, q: '', unread: null, downloaded: null, completed: null, sort: 'alphabetical', desc: false, ...options }));
  assert.deepEqual(view({}), ['A', 'B']);
  assert.deepEqual(view({ category: 3 }), ['B']);
  assert.deepEqual(view({ category: 0 }), ['A']);
  assert.deepEqual(view({ unread: true }), ['B']);
  assert.deepEqual(view({ downloaded: false }), ['B']);
  assert.deepEqual(view({ completed: true, q: 'a' }), ['A']);
});

test('library sorts numeric strings as numbers', () => {
  const list = [manga('A', { inLibraryAt: '9' }), manga('B', { inLibraryAt: '100', latestUploadedChapter: { uploadDate: '5' } })];
  const view = (sort, desc) => titles(viewLibrary(list, { category: null, q: '', sort, desc }));
  assert.deepEqual(view('dateAdded', true), ['B', 'A']);
  assert.deepEqual(view('lastUpdated', false), ['A', 'B']);
});

test('history entries group by local day in input order', () => {
  const at = date => String(Math.floor(date.getTime() / 1000));
  const groups = groupByDay([{ id: 1, at: at(new Date(2026, 0, 2, 23)) }, { id: 2, at: at(new Date(2026, 0, 2, 1)) }, { id: 3, at: at(new Date(2026, 0, 1, 12)) }], item => item.at);
  assert.deepEqual(groups.map(group => group.items.map(item => item.id)), [[1, 2], [3]]);
});

test('tap zones follow the Sorayomi layouts', () => {
  assert.equal(tapAction('rightAndLeft', 0.1, 0.5), 'prev');
  assert.equal(tapAction('rightAndLeft', 0.5, 0.5), null);
  assert.equal(tapAction('rightAndLeft', 0.9, 0.5), 'next');
  assert.equal(tapAction('lShaped', 0.9, 0.1), 'prev');
  assert.equal(tapAction('lShaped', 0.1, 0.9), 'next');
  assert.equal(tapAction('kindlish', 0.5, 0.1), null);
  assert.equal(tapAction('kindlish', 0.1, 0.8), 'prev');
  assert.equal(tapAction('edge', 0.1, 0.5), 'next');
  assert.equal(tapAction('edge', 0.5, 0.9), 'prev');
  assert.equal(tapAction('disabled', 0.1, 0.5), null);
  assert.equal(tapAction('rightAndLeft', 0.1, 0.5, true), 'next');
});

test('paging stops at both ends', () => {
  assert.equal(stepPage(0, 1, 3), 1);
  assert.equal(stepPage(2, 1, 3), 'next');
  assert.equal(stepPage(0, -1, 3), 'prev');
});

test('filter and preference changes use the field of their type', () => {
  assert.deepEqual(filterChange(2, 'SelectFilter', 1), { position: 2, selectState: 1 });
  assert.deepEqual(filterChange(1, 'GroupFilter', { position: 0, triState: 'INCLUDE' }), { position: 1, groupChange: { position: 0, triState: 'INCLUDE' } });
  assert.deepEqual(preferenceChange(0, 'SwitchPreference', false), { position: 0, switchState: false });
  assert.deepEqual(preferenceChange(3, 'MultiSelectListPreference', ['a']), { position: 3, multiSelectState: ['a'] });
});

test('migration carries read state by chapter number', () => {
  const from = [{ id: 1, chapterNumber: 1, isRead: true, isBookmarked: false }, { id: 2, chapterNumber: 2, isRead: false, isBookmarked: true }, { id: 3, chapterNumber: -1, isRead: true }];
  const to = [{ id: 11, chapterNumber: 1 }, { id: 12, chapterNumber: 2 }, { id: 13, chapterNumber: -1 }];
  assert.deepEqual(matchChapters(from, to), { read: [11], bookmarked: [12] });
});

test('uploads follow the GraphQL multipart request spec', async () => {
  let body;
  const fetchImpl = async (url, init) => { body = init.body; assert.equal(init.headers['Content-Type'], undefined); return new Response('{"data":{}}'); };
  await gqlUpload('q', 'backup', new Blob(['x']), { flags: null }, { settings: { url: 'http://h', username: '' }, fetchImpl, timeout: 10 });
  assert.deepEqual(JSON.parse(body.get('operations')), { query: 'q', variables: { flags: null, backup: null } });
  assert.deepEqual(JSON.parse(body.get('map')), { 0: ['variables.backup'] });
  assert.equal(await body.get('0').text(), 'x');
});

test('a rejected upload under basic auth explains itself', async () => {
  const fetchImpl = async () => new Response('CSRF mismatch', { status: 401 });
  await assert.rejects(gqlUpload('q', 'backup', new Blob(['x']), {}, { settings: { url: 'http://h', username: 'a', password: 'b' }, fetchImpl, timeout: 10 }), { kind: 'graphql', message: /WebUI/ });
});
