import { NextResponse } from 'next/server';
import { getCachedData, setCachedData } from '../../utils/redis';
import axios from 'axios';
import https from 'https';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const agent = new https.Agent({
  rejectUnauthorized: false
});

// Cloudflare Worker proxy URL (set this in your .env / Vercel env vars)
const CF_WORKER_URL = process.env.CF_WORKER_URL || '';

// Fallback CORS proxies (most will fail due to Cloudflare blocking datacenter IPs)
const CORS_PROXIES = [
  (url) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
  (url) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
  (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
];

async function fetchViaCloudflareWorker(targetUrl) {
  if (!CF_WORKER_URL) {
    throw new Error('CF_WORKER_URL not configured');
  }

  const response = await axios.get(CF_WORKER_URL, {
    params: { url: targetUrl },
    timeout: 8000,
    headers: {
      'Accept': 'application/json, text/plain, */*',
    }
  });

  return response.data;
}

async function fetchViaFallbackProxies(targetUrl) {
  let lastError = null;

  for (const buildProxyUrl of CORS_PROXIES) {
    try {
      const proxyUrl = buildProxyUrl(targetUrl);
      const response = await axios.get(proxyUrl, {
        timeout: 8000,
        headers: {
          'Accept': 'application/json, text/plain, */*',
        }
      });

      // allorigins wraps in { contents: "..." }
      if (response.data && typeof response.data.contents === 'string') {
        return JSON.parse(response.data.contents);
      }

      // codetabs and corsproxy return raw data
      if (response.data) {
        return typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
      }
    } catch (err) {
      console.warn(`Proxy fallback failed: ${err.message}`);
      lastError = err;
      continue;
    }
  }

  throw lastError || new Error('All proxy fallbacks failed');
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const targetUrl = searchParams.get('url');

    if (!targetUrl) {
      return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 });
    }

    // Dynamic URL validation to support any TLD of be.komikcast.xxx
    const isValidUrl = /^https:\/\/be\.komikcast\.[a-z]+(\/|$)/.test(targetUrl) || targetUrl.includes('komikcast');
    if (!isValidUrl) {
      return NextResponse.json({ error: 'Invalid target URL' }, { status: 400 });
    }

    const cacheKey = `komikcast:api:${targetUrl}`;
    const cachedData = await getCachedData(cacheKey);
    if (cachedData) {
      return NextResponse.json(cachedData, {
        headers: {
          'X-Cache': 'HIT',
        },
      });
    }

    let data;

    // Strategy order:
    // 1. Cloudflare Worker (most reliable — CF won't block its own IPs)
    // 2. Direct fetch (works on localhost / residential IPs)
    // 3. Fallback CORS proxies (last resort, usually blocked too)

    // --- 1. Cloudflare Worker ---
    if (CF_WORKER_URL) {
      try {
        data = await fetchViaCloudflareWorker(targetUrl);
      } catch (cfError) {
        console.warn('Cloudflare Worker proxy failed:', cfError.message);
      }
    }

    // --- 2. Direct fetch ---
    if (!data) {
      try {
        const response = await axios.get(targetUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Referer': 'https://v3.komikcast.fit/',
            'Origin': 'https://v3.komikcast.fit',
            'Accept': 'application/json, text/plain, */*',
            'Accept-Language': 'en-US,en;q=0.9',
          },
          httpsAgent: agent,
          timeout: 5000,
        });
        data = response.data;
      } catch (directError) {
        console.warn('Direct fetch to Komikcast failed:', directError.message);
      }
    }

    // --- 3. Fallback CORS proxies ---
    if (!data) {
      try {
        data = await fetchViaFallbackProxies(targetUrl);
      } catch (proxyError) {
        console.warn('All fallback proxies failed:', proxyError.message);
      }
    }

    // If nothing worked, throw
    if (!data) {
      throw new Error('All fetch strategies failed. Cloudflare is blocking datacenter IPs.');
    }

    const isChapterDetail = /\/chapters\/\d+(\.\d+)?$/.test(targetUrl);
    const ttl = isChapterDetail ? 86400 : 1800;
    
    await setCachedData(cacheKey, data, ttl);

    return NextResponse.json(data, {
      headers: {
        'X-Cache': 'MISS',
      },
    });
  } catch (error) {
    console.error('KomikCast Proxy Error detail:', {
      message: error.message,
      code: error.code,
      responseStatus: error.response?.status,
      responseStatusText: error.response?.statusText,
      url: request.url
    });
    return NextResponse.json({ 
      error: 'Failed to fetch data from KomikCast',
      details: error.message,
      status: error.response?.status || 500
    }, { 
      status: error.response?.status || 500 
    });
  }
}
