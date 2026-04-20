import { NextResponse } from 'next/server';
import prisma from '../../../utils/prisma';
import { verifyPassword, generateToken } from '../../../utils/auth';
import { sanitizeUsername } from '../../../utils/sanitize';

export async function POST(request) {
  try {
    const body = await request.json();
    const username = sanitizeUsername(body.username || '');
    const password = body.password || '';

    // Validasi input
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username dan password harus diisi' },
        { status: 400 }
      );
    }

    // Validasi panjang untuk mencegah brute force dengan input yang terlalu panjang
    if (username.length > 50 || password.length > 100) {
      return NextResponse.json(
        { error: 'Input tidak valid' },
        { status: 400 }
      );
    }

    // Cari user berdasarkan username
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Username atau password salah' },
        { status: 401 }
      );
    }

    // Check apakah user aktif
    if (!user.isActive) {
      return NextResponse.json(
        { error: 'Akun Anda tidak aktif. Hubungi administrator' },
        { status: 403 }
      );
    }

    // Verifikasi password
    const isPasswordValid = await verifyPassword(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Username atau password salah' },
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = await generateToken({
      id: user.id,
      username: user.username,
      nama: user.nama,
      role: user.role,
    });

    // Set cookie dengan token
    const response = NextResponse.json({
      success: true,
      message: 'Login berhasil',
      user: {
        id: user.id,
        username: user.username,
        nama: user.nama,
        role: user.role,
      },
    });

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365 * 10, // 10 tahun (login sekali, tidak perlu login ulang)
      path: '/',
    });

    return response;
  } catch (error) {
    // Log error hanya di development
    if (process.env.NODE_ENV === 'development') {
      console.error('Login error:', error);
    }
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat login' },
      { status: 500 }
    );
  }
}

