import { NextResponse } from 'next/server';
import { getCachedData, setCachedData } from '../../utils/redis';
import axios from 'axios';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

// In-memory cache — fallback when Redis is not configured
const memCache = new Map();
const MEM_CACHE_TTL = 10 * 60 * 1000;

function memGet(key) {
  const entry = memCache.get(key);
  if (entry && Date.now() - entry.ts < MEM_CACHE_TTL) return entry.data;
  if (entry) memCache.delete(key);
  return null;
}

function memSet(key, data) {
  memCache.set(key, { data, ts: Date.now() });
  if (memCache.size > 200) {
    const now = Date.now();
    for (const [k, v] of memCache) {
      if (now - v.ts >= MEM_CACHE_TTL) memCache.delete(k);
    }
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const targetUrl = searchParams.get('url');

    if (!targetUrl) {
      return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 });
    }

    const isValidUrl = /^https:\/\/be\.komikcast\.[a-z]+(\/|$)/.test(targetUrl);
    if (!isValidUrl) {
      return NextResponse.json({ error: 'Invalid target URL' }, { status: 400 });
    }

    // Check cache
    const cacheKey = `komikcast:api:${targetUrl}`;
    const cachedData = (await getCachedData(cacheKey)) || memGet(cacheKey);
    if (cachedData) {
      return NextResponse.json(cachedData, {
        headers: { 'X-Cache': 'HIT' },
      });
    }

    // Direct fetch — hanya works dari localhost (residential IP)
    const response = await axios.get(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://v3.komikcast.fit/',
        'Origin': 'https://v3.komikcast.fit',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 10000,
    });

    const data = response.data;

    const isChapterDetail = /\/chapters\/\d+(\.\d+)?$/.test(targetUrl);
    const ttl = isChapterDetail ? 86400 : 1800;

    await setCachedData(cacheKey, data, ttl);
    memSet(cacheKey, data);

    return NextResponse.json(data, {
      headers: { 'X-Cache': 'MISS' },
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Gagal fetch data KomikCast' },
      { status: error.response?.status || 500 }
    );
  }
}
