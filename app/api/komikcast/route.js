import { NextResponse } from 'next/server';
import { getCachedData, setCachedData } from '../../utils/redis';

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

    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)',
      },
    });

    if (!response.ok) {
      return NextResponse.json({ error: `Failed to fetch data: ${response.statusText}` }, { status: response.status });
    }

    const data = await response.json();

    const isChapterDetail = /\/chapters\/\d+(\.\d+)?$/.test(targetUrl);
    const ttl = isChapterDetail ? 86400 : 1800;
    
    await setCachedData(cacheKey, data, ttl);

    return NextResponse.json(data, {
      headers: {
        'X-Cache': 'MISS',
      },
    });
  } catch (error) {
    console.error('KomikCast Proxy Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
