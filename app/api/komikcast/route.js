import { NextResponse } from 'next/server';
import { getCachedData, setCachedData } from '../../utils/redis';
import axios from 'axios';
import https from 'https';

export const dynamic = 'force-dynamic';
// Allow up to 30s on Vercel Pro, 10s on free plan (this tells Vercel the max we want)
export const maxDuration = 30;

const agent = new https.Agent({
  rejectUnauthorized: false
});

// Multiple CORS proxy fallbacks in case one is down or blocked
const CORS_PROXIES = [
  (url) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
  (url) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
  (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
];

async function fetchViaProxy(targetUrl, proxies = CORS_PROXIES) {
  let lastError = null;

  for (const buildProxyUrl of proxies) {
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
    try {
      // 1. Try direct fetch first (works locally / on residential IPs)
      // Reduced timeout to 5s to leave room for proxy fallback within Vercel's limit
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
      console.warn('Direct fetch to Komikcast failed, trying fallback proxies:', directError.message);
      
      // 2. Try multiple CORS proxy fallbacks (cycles through them until one works)
      data = await fetchViaProxy(targetUrl);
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
