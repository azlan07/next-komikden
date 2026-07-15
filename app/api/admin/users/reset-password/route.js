import { NextResponse } from 'next/server';
import prisma from '../../../../utils/prisma';
import { getUserFromToken, hashPassword } from '../../../../utils/auth';

export async function POST(request) {
  try {
    // CSRF protection — custom header must be present (cannot be sent by cross-origin HTML forms)
    const requestedWith = request.headers.get('x-requested-with');
    if (requestedWith !== 'XMLHttpRequest') {
      return NextResponse.json({ error: 'Request tidak valid' }, { status: 403 });
    }

    const authUser = await getUserFromToken(request);

    // Verifikasi admin
    if (!authUser || authUser.role !== 'admin') {
      return NextResponse.json({ error: 'Akses ditolak' }, { status: 403 });
    }

    const body = await request.json();
    const { userId, newPassword } = body;

    if (!userId || !newPassword) {
      return NextResponse.json({ error: 'Data tidak lengkap' }, { status: 400 });
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ error: 'Password minimal 6 karakter' }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({ where: { id: parseInt(userId) } });
    if (!targetUser) {
      return NextResponse.json({ error: 'User tidak ditemukan' }, { status: 404 });
    }

    const hashedPassword = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: parseInt(userId) },
      data: { password: hashedPassword },
    });

    return NextResponse.json({ success: true, message: 'Password user berhasil direset' });
  } catch (error) {
    console.error('Admin reset password error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan saat mereset password' }, { status: 500 });
  }
}
