// Validates every operation against a running server's schema.
// Usage: node apps/web/scripts/check-operations.mjs [serverUrl]
import * as operations from '../app/dentachiyomi/lib/operations.mjs';

const url = `${process.argv[2] || 'http://localhost:4567'}/api/graphql`;
let failed = 0;

for (const [name, query] of Object.entries(operations)) {
  const variables = Object.fromEntries([...query.matchAll(/\$(\w+):/g)].map(([, key]) => [key, {}]));
  // An unknown root field makes validation fail, so no mutation ever executes against the server.
  const probe = query.replace(/\}\s*$/, ' zzzProbe }');
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: probe, variables }),
  });
  const all = (await response.json()).errors || [];
  const errors = all.some(error => error.message.includes('zzzProbe'))
    ? all.filter(error => !error.message.includes('zzzProbe'))
    : [{ message: `probe not rejected: ${all[0]?.message}` }];
  if (errors.length) failed += 1;
  console.log(errors.length ? `FAIL ${name}: ${errors.map(error => error.message).join('; ')}` : `ok   ${name}`);
}
process.exit(failed ? 1 : 0);
