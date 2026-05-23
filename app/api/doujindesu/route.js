import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { configureAdGuardDNS } from '../../utils/dns';

export async function GET(request) {
  try {
    // 1. Ensure DNS is configured to use AdGuard DNS
    configureAdGuardDNS();

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (!action) {
      return NextResponse.json({ error: 'Action parameter is required' }, { status: 400 });
    }

    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)',
      'Referer': 'https://doujindesu.tv/',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      'Accept-Language': 'id,en-US;q=0.7,en;q=0.3',
    };

    if (action === 'list') {
      const page = searchParams.get('page') || '1';
      const q = searchParams.get('q') || '';
      
      let targetUrl = '';
      if (q) {
        targetUrl = `https://client.nhentai.now/?s=${encodeURIComponent(q)}&page=${page}`;
      } else {
        targetUrl = `https://client.nhentai.now/page/${page}/`;
      }

      console.log(`Scraping list URL: ${targetUrl}`);
      const response = await fetch(targetUrl, { headers });

      if (!response.ok) {
        return NextResponse.json({ error: `Failed to fetch from source: ${response.statusText}` }, { status: response.status });
      }

      const html = await response.text();
      const $ = cheerio.load(html);
      const items = [];

      // WP-MangaStream theme selectors for Doujindesu listing:
      // Typically entries are inside ".mainholder" or ".listupd" -> ".bsx" or ".utao"
      $('.listupd .bsx, .mainholder .bsx').each((i, el) => {
        const title = $(el).find('a').attr('title') || $(el).find('.tt').text().trim() || 'UNTITLED';
        const link = $(el).find('a').attr('href') || '';
        const coverImage = $(el).find('img').attr('src') || $(el).find('img').attr('data-src') || '';
        const rating = $(el).find('.numscore').text().trim() || null;
        const latestChText = $(el).find('.epxs').text().trim() || '';
        const statusText = $(el).find('.status').text().trim().toLowerCase() || 'ongoing';

        // Extract slug from URL: e.g. "https://doujindesu.tv/manga/slug/"
        const slugMatch = link.match(/\/manga\/([^/]+)/);
        const slug = slugMatch ? slugMatch[1] : '';

        if (slug) {
          items.push({
            id: `doujindesu-${slug}`,
            manga_id: `doujindesu-${slug}`,
            title: title,
            cover_image_url: coverImage,
            status: statusText.includes('completed') || statusText.includes('tamat') ? 2 : 1,
            latest_chapter_number: parseFloat(latestChText.replace(/[^0-9.]/g, '')) || 0,
            latest_chapter_time: null,
            user_rate: rating,
          });
        }
      });

      // Pagination detection
      let totalPage = 1;
      const paginationLink = $('.pagination .page-numbers, .pagination a').last();
      if (paginationLink.length > 0) {
        const text = paginationLink.text().trim();
        const pageNum = parseInt(text);
        if (!isNaN(pageNum)) {
          totalPage = pageNum;
        } else {
          // If the last button is "Next" or similar icon, try extracting from href
          const href = paginationLink.attr('href') || '';
          const match = href.match(/\/page\/(\d+)/);
          if (match) {
            totalPage = parseInt(match[1]);
          }
        }
      }

      return NextResponse.json({
        data: items,
        meta: {
          total: items.length,
          page: parseInt(page),
          total_page: totalPage || 1,
        }
      });
    }

    if (action === 'detail') {
      const slug = searchParams.get('slug');
      if (!slug) {
        return NextResponse.json({ error: 'Slug parameter is required for detail' }, { status: 400 });
      }

      const targetUrl = `https://client.nhentai.now/manga/${slug}/`;
      console.log(`Scraping detail URL: ${targetUrl}`);
      const response = await fetch(targetUrl, { headers });

      if (!response.ok) {
        return NextResponse.json({ error: `Failed to fetch detail: ${response.statusText}` }, { status: response.status });
      }

      const html = await response.text();
      const $ = cheerio.load(html);

      const title = $('.info-content h1, .entry-title').text().trim() || 'UNTITLED';
      const alternativeTitle = $('.alternative, .info-content .altname').text().trim() || null;
      const coverImage = $('.thumb img').attr('src') || $('.thumb img').attr('data-src') || '';
      const synopsis = $('.entry-content p, .sinopsis p').text().trim() || '';
      const rating = $('.numscore').text().trim() || null;

      // Extract details metadata (Author, Released, Status, etc.)
      let author = null;
      let statusText = 'ongoing';
      let releaseDate = null;

      $('.info-content .spe span, .info-content p').each((i, el) => {
        const label = $(el).find('b').text().trim().toLowerCase();
        const value = $(el).text().replace($(el).find('b').text(), '').trim();
        
        if (label.includes('author') || label.includes('penulis')) {
          author = value;
        } else if (label.includes('status')) {
          statusText = value.toLowerCase();
        } else if (label.includes('released') || label.includes('rilis')) {
          releaseDate = value;
        }
      });

      // Genres
      const genres = [];
      $('.genre-info a, .info-content .genx a').each((i, el) => {
        genres.push({ name: $(el).text().trim() });
      });

      const detail = {
        id: `doujindesu-${slug}`,
        manga_id: `doujindesu-${slug}`,
        title,
        alternative_title: alternativeTitle,
        cover_image_url: coverImage,
        status: statusText.includes('completed') || statusText.includes('tamat') ? 2 : 1,
        user_rate: rating,
        views: 0,
        author,
        release_date: releaseDate,
        latest_chapter_number: 0,
        updated_at: null,
        description: synopsis,
        taxonomy: {
          Genre: genres,
          Format: [],
          Type: []
        }
      };

      return NextResponse.json({ data: detail });
    }

    if (action === 'chapters') {
      const slug = searchParams.get('slug');
      if (!slug) {
        return NextResponse.json({ error: 'Slug parameter is required for chapters' }, { status: 400 });
      }

      const targetUrl = `https://client.nhentai.now/manga/${slug}/`;
      console.log(`Scraping chapters list URL: ${targetUrl}`);
      const response = await fetch(targetUrl, { headers });

      if (!response.ok) {
        return NextResponse.json({ error: `Failed to fetch chapters: ${response.statusText}` }, { status: response.status });
      }

      const html = await response.text();
      const $ = cheerio.load(html);
      const chaptersList = [];

      // WPMangaStream structure uses "#chapterlist" -> "ul li" or ".clru ul li"
      $('#chapterlist ul li, .clru ul li').each((i, el) => {
        const link = $(el).find('a').attr('href') || '';
        const chapterTitle = $(el).find('.chapternum').text().trim() || $(el).find('a').text().trim();
        const dateText = $(el).find('.chapterdate').text().trim() || null;

        // URL parsing: e.g. "https://doujindesu.tv/tannin-no-meido-ni-nacchatta-kuro-gal-3/"
        // Extract chapter number
        const numMatch = chapterTitle.match(/chapter\s*([0-9.]+)/i) || link.match(/-([0-9.]+)\/?$/);
        const chapterIdx = numMatch ? parseFloat(numMatch[1]) : i + 1;

        chaptersList.push({
          id: `doujindesu-${slug}-${chapterIdx}`,
          chapter_id: `doujindesu-${slug}-${chapterIdx}`,
          chapter_number: chapterIdx,
          title: chapterTitle.replace(/chapter\s*\d+/i, '').replace(/^-/, '').trim(),
          release_date: dateText ? new Date(dateText).toISOString() : null,
        });
      });

      return NextResponse.json({ data: chaptersList });
    }

    if (action === 'chapter_detail') {
      const slug = searchParams.get('slug');
      const chapterIndex = searchParams.get('index');

      if (!slug || !chapterIndex) {
        return NextResponse.json({ error: 'Slug and index parameters are required for chapter detail' }, { status: 400 });
      }

      const targetUrl = `https://client.nhentai.now/${slug}-${chapterIndex}/`;
      console.log(`Scraping chapter detail URL: ${targetUrl}`);
      const response = await fetch(targetUrl, { headers });

      if (!response.ok) {
        return NextResponse.json({ error: `Failed to fetch chapter images: ${response.statusText}` }, { status: response.status });
      }

      const html = await response.text();
      const $ = cheerio.load(html);
      const images = [];

      // Find images inside reader section: usually inside "#readerarea" -> "img"
      $('#readerarea img').each((i, el) => {
        const url = $(el).attr('src') || $(el).attr('data-src') || $(el).attr('data-lazy-src') || '';
        if (url && !url.includes('blank.gif')) {
          images.push(url.trim());
        }
      });

      return NextResponse.json({
        data: {
          id: `doujindesu-${slug}-${chapterIndex}`,
          chapter_id: `doujindesu-${slug}-${chapterIndex}`,
          chapter_number: parseFloat(chapterIndex) || 0,
          manga_id: `doujindesu-${slug}`,
          images: images,
          is_komikcast: false, // will handle via Custom/Doujindesu type loader
          is_doujindesu: true
        }
      });
    }

    return NextResponse.json({ error: 'Invalid action specified' }, { status: 400 });
  } catch (error) {
    console.error('Doujindesu Scraper Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
