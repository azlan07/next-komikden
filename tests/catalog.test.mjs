import test from 'node:test';
import assert from 'node:assert/strict';
import { appendUnique, chapterHref, chapterImagesOf, getCatalogParams, mangaIdOf, seriesHref } from '../app/utils/catalog.mjs';

test('the default requests the first 24 titles across all sources', () => {
  assert.deepEqual(getCatalogParams(new URLSearchParams()), {
    offset: 0, limit: 24, sort: 'latest', sort_order: 'desc',
  });
});

test('filters, search and sorting survive pagination using upstream parameter names', () => {
  const query = new URLSearchParams('type=mirror&min=50&format=manhwa&genre=action&sort=popular&q=Pick+Me+Up');
  assert.deepEqual(getCatalogParams(query, 24), {
    type: 'mirror', min_chapters: '50', format: 'manhwa', genre: 'action',
    sort: 'popularity', sort_order: 'desc', q: 'Pick Me Up', offset: 24, limit: 24,
  });
});

test('KomikCast keeps page-based requests', () => {
  assert.deepEqual(getCatalogParams(new URLSearchParams('type=komikcast&q=99%25'), 24), {
    type: 'komikcast', page: 2, page_size: 24, q: '99%',
  });
});

test('appended titles stay ordered and duplicate IDs are replaced', () => {
  const first = [{ manga_id: 'a' }, { manga_id: 'b', title: 'Before update' }];
  const next = [{ manga_id: 'b', title: 'After update' }, { manga_id: 'c' }];
  assert.deepEqual(appendUnique(first, next, mangaIdOf), [first[0], ...next]);
});

test('chapter images follow manifest order and retain the downloaded source path', () => {
  const chapter = {
    base_url: 'https://cdn.shinigami.gg/',
    chapter: { path: '/chapter/example/', data: ['p2.jpg', 'p1.jpg'] },
  };
  assert.deepEqual(chapterImagesOf(chapter).map(image => image.url), [
    'https://cdn.shinigami.gg/chapter/example/p2.jpg',
    'https://cdn.shinigami.gg/chapter/example/p1.jpg',
  ]);
  assert.deepEqual(chapterImagesOf({}), []);
});


test('series and offline chapter links work with static entry pages', () => {
  assert.equal(seriesHref('manga 1'), '/comics/?id=manga%201');
  assert.equal(chapterHref('chapter 1', true), '/chapters/?id=chapter%201&offline=true');
});
