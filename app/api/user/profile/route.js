import { NextResponse } from 'next/server';
import prisma from '../../../utils/prisma';
import { getUserFromToken, hashPassword, generateToken } from '../../../utils/auth';
import { sanitizeString } from '../../../utils/sanitize';

export async function GET(request) {
  try {
    const authUser = await getUserFromToken(request);

    if (!authUser) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: { username: true, nama: true, id: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error('Profile GET error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const authUser = await getUserFromToken(request);

    if (!authUser) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const body = await request.json();
    const nama = sanitizeString(body.nama || '');
    const password = body.password || '';

    if (!nama) {
      return NextResponse.json({ error: 'Nama tidak boleh kosong' }, { status: 400 });
    }

    if (nama.length < 3 || nama.length > 100) {
      return NextResponse.json({ error: 'Nama harus antara 3 hingga 100 karakter' }, { status: 400 });
    }

    // Update data
    const updateData = { nama };

    // Jika mengisi password baru
    if (password) {
      if (password.length < 6 || password.length > 100) {
        return NextResponse.json({ error: 'Password harus antara 6 hingga 100 karakter' }, { status: 400 });
      }
      updateData.password = await hashPassword(password);
    }

    const updatedUser = await prisma.user.update({
      where: { id: authUser.id },
      data: updateData,
    });

    // Refresh token if info changed (like name)
    const token = await generateToken({
      id: updatedUser.id,
      username: updatedUser.username,
      nama: updatedUser.nama,
      role: updatedUser.role,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Profil berhasil diperbarui',
      user: {
        id: updatedUser.id,
        username: updatedUser.username,
        nama: updatedUser.nama,
        role: updatedUser.role,
      },
    });

    // Update cookie with new token
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 hari
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Profile PUT error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan saat memperbarui profil' }, { status: 500 });
  }
}
