import assert from 'node:assert/strict';
import { test } from 'node:test';
import { groupExtensions, mergePage, neighbors } from '../app/dentachiyomi/lib/lists.mjs';

const ext = (name, extra) => ({ pkgName: name, name, lang: 'id', isInstalled: false, hasUpdate: false, ...extra });

test('extensions are grouped once each and sorted by name', () => {
  const groups = groupExtensions([ext('Zeta'), ext('Beta', { isInstalled: true, hasUpdate: true }), ext('Alfa'), ext('Gama', { isInstalled: true })], { q: '', lang: '' });
  assert.deepEqual(groups.updates.map(e => e.name), ['Beta']);
  assert.deepEqual(groups.installed.map(e => e.name), ['Gama']);
  assert.deepEqual(groups.available.map(e => e.name), ['Alfa', 'Zeta']);
});

test('extension search ignores case and filters by language', () => {
  const list = [ext('MangaDex', { lang: 'en' }), ext('Manga Indo')];
  assert.deepEqual(groupExtensions(list, { q: 'MANGA', lang: 'id' }).available.map(e => e.name), ['Manga Indo']);
  assert.deepEqual(groupExtensions([], { q: '', lang: '' }), { updates: [], installed: [], available: [] });
});

test('a title repeated on the next page is listed once', () => {
  assert.deepEqual(mergePage([{ id: 1 }, { id: 2 }], [{ id: 2 }, { id: 3 }, { id: 3 }]).map(m => m.id), [1, 2, 3]);
});

test('neighbors follow source order, not list order', () => {
  const chapters = [{ id: 7, sourceOrder: 2 }, { id: 9, sourceOrder: 3 }, { id: 4, sourceOrder: 1 }];
  assert.deepEqual([neighbors(chapters, 7).prev.id, neighbors(chapters, 7).next.id], [4, 9]);
  assert.equal(neighbors(chapters, 4).prev, null);
  assert.equal(neighbors(chapters, 9).next, null);
  assert.deepEqual(neighbors(chapters, 100), { prev: null, next: null });
});
