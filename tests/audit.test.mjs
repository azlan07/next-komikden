import test from 'node:test';
import assert from 'node:assert/strict';
import { requestSignal } from '../app/utils/requestSignal.mjs';
import { plainText } from '../app/utils/comicDisplay.js';

test('request signal works without AbortSignal.any and forwards caller aborts', () => {
  const original = AbortSignal.any;
  delete AbortSignal.any;
  try {
    const caller = new AbortController();
    const signal = requestSignal(caller.signal, 50);
    assert.equal(signal.aborted, false);
    caller.abort();
    assert.equal(signal.aborted, true);
    assert.equal(requestSignal(caller.signal, 50).aborted, true);
  } finally {
    AbortSignal.any = original;
  }
});

test('request signal times out', async () => {
  const signal = requestSignal(undefined, 10);
  await new Promise(resolve => setTimeout(resolve, 30));
  assert.equal(signal.reason.name, 'TimeoutError');
});

test('plain text keeps titles in angle brackets and drops real tags', () => {
  assert.equal(plainText('<p>Baca <The Great Demon><br/><I Became A Genius></p>'), 'Baca <The Great Demon><I Became A Genius>');
});
