/**
 * Cloudflare Worker — KomikCast API Proxy
 * 
 * Deploy ini ke Cloudflare Workers agar request ke be.komikcast.cc
 * tidak diblokir oleh Cloudflare (karena Worker = IP Cloudflare sendiri).
 * 
 * Cara deploy:
 * 1. Buka https://dash.cloudflare.com → Workers & Pages → Create
 * 2. Beri nama worker (misal: "komikcast-proxy")
 * 3. Paste seluruh kode ini di editor
 * 4. Deploy
 * 5. Catat URL worker-nya (misal: https://komikcast-proxy.username.workers.dev)
 * 6. Tambahkan ke .env Vercel: CF_WORKER_URL=https://komikcast-proxy.username.workers.dev
 * 
 * Gratis: 100.000 request/hari
 */

// Daftar origin yang diizinkan (domain kamu)
const ALLOWED_ORIGINS = [
  'https://komikden.utiedev.web.id',
  'https://new-komikden.vercel.app',
  'http://localhost:3000',
  'http://localhost:3001',
];

// Hanya izinkan proxy ke domain komikcast
const ALLOWED_TARGETS = [
  'be.komikcast.cc',
  'komikcast.cc',
];

export default {
  async fetch(request, env, ctx) {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return handleCORS(request);
    }

    // Only allow GET
    if (request.method !== 'GET') {
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    const url = new URL(request.url);
    const targetUrl = url.searchParams.get('url');

    if (!targetUrl) {
      return jsonResponse({ error: 'Missing "url" parameter' }, 400);
    }

    // Validate target URL
    try {
      const target = new URL(targetUrl);
      const isAllowed = ALLOWED_TARGETS.some(domain => target.hostname.endsWith(domain));
      if (!isAllowed) {
        return jsonResponse({ error: 'Target URL not allowed' }, 403);
      }
    } catch {
      return jsonResponse({ error: 'Invalid target URL' }, 400);
    }

    try {
      const response = await fetch(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': 'https://v3.komikcast.fit/',
          'Origin': 'https://v3.komikcast.fit',
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });

      const data = await response.text();
      const origin = request.headers.get('Origin') || '';
      const corsOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];

      return new Response(data, {
        status: response.status,
        headers: {
          'Content-Type': response.headers.get('Content-Type') || 'application/json',
          'Access-Control-Allow-Origin': corsOrigin,
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Cache-Control': 'public, max-age=300', // Cache 5 min di edge
          'X-Proxy': 'cf-worker',
        },
      });
    } catch (err) {
      return jsonResponse({ error: 'Proxy fetch failed', details: err.message }, 502);
    }
  },
};

function handleCORS(request) {
  const origin = request.headers.get('Origin') || '';
  const corsOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];

  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': corsOrigin,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    },
  });
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
