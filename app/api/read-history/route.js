import { NextResponse } from 'next/server';
import prisma from '../../utils/prisma';
import { getUserFromToken } from '../../utils/auth';

// GET - Get read history for a manga
export async function GET(request) {
  try {
    const user = await getUserFromToken(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const mangaId = searchParams.get('mangaId');

    if (!mangaId) {
      return NextResponse.json(
        { error: 'mangaId harus diisi' },
        { status: 400 }
      );
    }

    const history = await prisma.readHistory.findMany({
      where: { 
        userId: user.id,
        mangaId: mangaId
      },
      orderBy: { chapterNumber: 'desc' }
    });

    return NextResponse.json({ history });
  } catch (error) {
    console.error('Get read history error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Mark chapter as read
export async function POST(request) {
  try {
    const user = await getUserFromToken(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { mangaId, chapterId, chapterNumber } = await request.json();

    if (!mangaId || !chapterId || chapterNumber === undefined) {
      return NextResponse.json(
        { error: 'mangaId, chapterId, dan chapterNumber harus diisi' },
        { status: 400 }
      );
    }

    // Upsert - create or update
    const history = await prisma.readHistory.upsert({
      where: {
        userId_mangaId_chapterId: {
          userId: user.id,
          mangaId,
          chapterId
        }
      },
      update: {
        readAt: new Date()
      },
      create: {
        userId: user.id,
        mangaId,
        chapterId,
        chapterNumber: parseInt(chapterNumber)
      }
    });

    return NextResponse.json({ 
      message: 'Chapter ditandai sudah dibaca',
      history 
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
