import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as operations from '../app/dentachiyomi/lib/operations.mjs';

test('every operation is a GraphQL query or mutation', () => {
  const all = Object.values(operations);
  assert.ok(all.length >= 12);
  for (const text of all) assert.match(text, /^(query|mutation)\b/);
});

test('source ids travel as LongString', () => {
  assert.match(operations.SOURCE_MANGA, /\$source: LongString!/);
});
