import { NextResponse } from 'next/server';
import { getCachedData, setCachedData } from '../../utils/redis';
import axios from 'axios';
import https from 'https';

export const dynamic = 'force-dynamic';

const agent = new https.Agent({
  rejectUnauthorized: false
});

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
      const response = await axios.get(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': 'https://v3.komikcast.fit/',
          'Origin': 'https://v3.komikcast.fit',
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        httpsAgent: agent,
        timeout: 10000,
      });
      data = response.data;
    } catch (directError) {
      console.warn('Direct fetch to Komikcast failed (probably blocked by Cloudflare), trying fallback proxy:', directError.message);
      
      // 2. Fallback proxy using allorigins.win (bypasses Cloudflare datacenter IP block on Vercel)
      const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`;
      const response = await axios.get(proxyUrl, {
        timeout: 15000
      });
      
      if (!response.data || !response.data.contents) {
        throw new Error(`Fallback proxy failed: ${directError.message}`);
      }
      
      data = JSON.parse(response.data.contents);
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
