// Validates every operation against a running server's schema.
// Usage: node apps/web/scripts/check-operations.mjs [serverUrl]
import * as operations from '../app/dentachiyomi/lib/operations.mjs';

const url = `${process.argv[2] || 'http://localhost:4567'}/api/graphql`;
let failed = 0;

for (const [name, query] of Object.entries(operations)) {
  // A variable of the wrong type stops execution after validation. FETCH_EXTENSIONS has none and runs; it only refreshes the list.
  const variables = Object.fromEntries([...query.matchAll(/\$(\w+):/g)].map(([, key]) => [key, {}]));
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const errors = ((await response.json()).errors || []).filter(error => /validation error|ValidationError|UnknownType|FieldUndefined|UnknownArgument/i.test(error.message));
  if (errors.length) failed += 1;
  console.log(errors.length ? `FAIL ${name}: ${errors.map(error => error.message).join('; ')}` : `ok   ${name}`);
}
process.exit(failed ? 1 : 0);
