import { NextResponse } from 'next/server';
import prisma from '../../../utils/prisma';
import { verifyPassword, generateToken } from '../../../utils/auth';
import { sanitizeUsername } from '../../../utils/sanitize';
import { rateLimit } from '../../../utils/rateLimit';

const loginLimiter = rateLimit({ windowMs: 60000, max: 5 });

export async function POST(request) {
  try {
    const body = await request.json();
    const username = sanitizeUsername(body.username || '');
    const password = body.password || '';

    // Rate limiting — 5 attempts per minute per IP
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
    const limiterResult = loginLimiter(ip);
    if (!limiterResult.success) {
      return NextResponse.json(
        { error: `Terlalu banyak percobaan. Coba lagi dalam ${limiterResult.retryAfter} detik.` },
        { status: 429, headers: { 'Retry-After': String(limiterResult.retryAfter) } }
      );
    }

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
      maxAge: 60 * 60 * 24 * 7, // 7 hari, sliding window via /api/auth/me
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

