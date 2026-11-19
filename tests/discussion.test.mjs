import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { commentThreads, discussionScope } from '../app/utils/discussion.mjs';

test('discussion uses separate scope for series, chapter and KomikCast', () => {
  assert.deepEqual(discussionScope('manga-id'), {
    pageKey: 'manga:manga-id',
    sourceHref: 'https://s1.shinigami.mx/series/manga-id',
  });
  assert.deepEqual(discussionScope('manga-id', 'chapter-id'), {
    pageKey: 'manga:manga-id:chapter:chapter-id',
    sourceHref: 'https://s1.shinigami.mx/chapter/chapter-id#mode=strip',
  });
  assert.equal(discussionScope('komikcast-title', 'chapter-id'), null);
});

test('comments keep root order and attach replies by parent ID', () => {
  const first = { id: 4, rid: 0 };
  const second = { id: 2, rid: 0 };
  const firstReply = { id: 8, rid: 4 };
  const secondReply = { id: 9, rid: 2 };
  assert.deepEqual(commentThreads([first, secondReply, firstReply, second]), [
    { root: first, replies: [firstReply] },
    { root: second, replies: [secondReply] },
  ]);
});

test('hosting forwards only the public discussion routes used by the frontend', () => {
  const { routes } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url)));
  const operations = [];
  for (const rule of routes.filter(route => route.dest?.startsWith('https://'))) {
    const upstream = new URL(rule.dest);
    assert.equal(upstream.origin, 'https://api.shinigami.io');
    const path = upstream.pathname.replace('/comment/api/v2/', '');
    const matcher = new RegExp(rule.src);
    assert.ok(matcher.test(`/api/discussion/${path}`));
    assert.equal(matcher.test(`/api/discussion/${path}/other`), false);
    operations.push(...rule.methods.map(method => `${method} ${path}`));
  }
  assert.deepEqual(operations, [
    'GET comments', 'GET pages/reactions', 'POST pages/reactions', 'POST pages/reactions/guest',
  ]);
});
