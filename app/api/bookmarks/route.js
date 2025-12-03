import { NextResponse } from 'next/server';
import prisma from '../../utils/prisma';
import { getUserFromToken } from '../../utils/auth';

// GET - Get all bookmarks for user
export async function GET(request) {
  try {
    const user = await getUserFromToken(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: 'desc' }
    });

    return NextResponse.json({ bookmarks });
  } catch (error) {
    console.error('Get bookmarks error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Add bookmark
export async function POST(request) {
  try {
    const user = await getUserFromToken(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { mangaId, mangaTitle, coverImageUrl, latestChapter } = await request.json();

    if (!mangaId || !mangaTitle) {
      return NextResponse.json(
        { error: 'mangaId dan mangaTitle harus diisi' },
        { status: 400 }
      );
    }

    // Check if already bookmarked
    const existing = await prisma.bookmark.findUnique({
      where: {
        userId_mangaId: {
          userId: user.id,
          mangaId: mangaId
        }
      }
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Komik sudah ada di favorit' },
        { status: 409 }
      );
    }

    const bookmark = await prisma.bookmark.create({
      data: {
        userId: user.id,
        mangaId,
        mangaTitle,
        coverImageUrl,
        latestChapter
      }
    });

    return NextResponse.json({ 
      message: 'Berhasil ditambahkan ke favorit',
      bookmark 
    });
  } catch (error) {
    console.error('Add bookmark error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Remove bookmark
export async function DELETE(request) {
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

    await prisma.bookmark.delete({
      where: {
        userId_mangaId: {
          userId: user.id,
          mangaId: mangaId
        }
      }
    });

    return NextResponse.json({ 
      message: 'Berhasil dihapus dari favorit'
    });
  } catch (error) {
    console.error('Delete bookmark error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
