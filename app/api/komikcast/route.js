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

    if (!targetUrl.startsWith('https://be.komikcast.cc/')) {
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

    // Fetch from Komikcast API using axios with correct Referer/Origin and bypass SSL
    const response = await axios.get(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://v3.komikcast.fit/',
        'Origin': 'https://v3.komikcast.fit',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      httpsAgent: agent,
      timeout: 15000,
    });

    const data = response.data;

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
