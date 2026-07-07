import { NextResponse } from 'next/server';
import axios from 'axios';
import https from 'https';

export const dynamic = 'force-dynamic';

const agent = new https.Agent({
  rejectUnauthorized: false
});

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const imageUrl = searchParams.get('url');

    if (!imageUrl) {
      return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 });
    }

    // Determine the correct referer
    let referer = new URL(imageUrl).origin;
    if (imageUrl.includes('komikcast') || imageUrl.includes('imgkc1') || imageUrl.includes('imgkc')) {
      referer = 'https://v3.komikcast.fit/';
    }

    // Fetch from origin using axios with disabled SSL verification
    const response = await axios.get(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': referer,
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      responseType: 'arraybuffer',
      httpsAgent: agent,
      timeout: 20000, // 20s timeout
    });

    const contentType = response.headers['content-type'] || 'image/jpeg';
    const buffer = Buffer.from(response.data);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400', // Cache 1 day
        'Access-Control-Allow-Origin': '*', // Crucial for client-side drawing
      },
    });
  } catch (error) {
    console.error('Proxy Image Error detail:', {
      message: error.message,
      code: error.code,
      responseStatus: error.response?.status,
      responseStatusText: error.response?.statusText,
      url: request.url
    });
    
    return NextResponse.json({ 
      error: 'Failed to fetch image', 
      details: error.message,
      status: error.response?.status || 500
    }, { 
      status: error.response?.status || 500 
    });
  }
}
