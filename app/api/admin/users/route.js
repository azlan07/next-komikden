import { NextResponse } from 'next/server';
import prisma from '../../../utils/prisma';
import { getUserFromToken } from '../../../utils/auth';

export async function GET(request) {
  try {
    const authUser = await getUserFromToken(request);

    // Pastikan terautentikasi dan role adalah admin
    if (!authUser || authUser.role !== 'admin') {
      return NextResponse.json({ error: 'Akses ditolak' }, { status: 403 });
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        nama: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: { bookmarks: true, readHistory: true }
        }
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ success: true, users });
  } catch (error) {
    console.error('Admin users GET error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan internal' }, { status: 500 });
  }
}
