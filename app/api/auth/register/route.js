import { NextResponse } from 'next/server';
import prisma from '../../../utils/prisma';
import { hashPassword, generateToken } from '../../../utils/auth';
import { sanitizeUsername, sanitizeString } from '../../../utils/sanitize';
import { rateLimit } from '../../../utils/rateLimit';

const registerLimiter = rateLimit({ windowMs: 300000, max: 3 });

export async function POST(request) {
  try {
    const body = await request.json();
    const username = sanitizeUsername(body.username || '');
    const nama = sanitizeString(body.nama || '');
    const password = body.password || '';
    const confirmPassword = body.confirmPassword || '';

    // Rate limiting — 3 registrations per 5 minutes per IP
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
    const limiterResult = registerLimiter(ip);
    if (!limiterResult.success) {
      return NextResponse.json(
        { error: `Terlalu banyak percobaan registrasi. Coba lagi dalam ${limiterResult.retryAfter} detik.` },
        { status: 429, headers: { 'Retry-After': String(limiterResult.retryAfter) } }
      );
    }

    // Validasi input
    if (!username || !password || !nama || !confirmPassword) {
      return NextResponse.json(
        { error: 'Semua field harus diisi' },
        { status: 400 }
      );
    }

    // Validasi panjang
    if (username.length > 50 || password.length > 100 || nama.length > 100) {
      return NextResponse.json(
        { error: 'Input terlalu panjang' },
        { status: 400 }
      );
    }

    // Validasi password match
    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'Password dan konfirmasi password tidak cocok' },
        { status: 400 }
      );
    }

    // Validasi panjang password
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password minimal 6 karakter' },
        { status: 400 }
      );
    }

    // Validasi username (hanya alphanumeric dan underscore)
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(username)) {
      return NextResponse.json(
        { error: 'Username hanya boleh berisi huruf, angka, dan underscore' },
        { status: 400 }
      );
    }

    // Validasi panjang username
    if (username.length < 3) {
      return NextResponse.json(
        { error: 'Username minimal 3 karakter' },
        { status: 400 }
      );
    }

    // Check apakah username sudah digunakan
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Username sudah digunakan' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Buat user baru (role default: user)
    const newUser = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        nama,
        role: 'user',
        isActive: true,
        passwordChanged: true,
      },
    });

    // Generate JWT token untuk auto-login setelah register
    const token = await generateToken({
      id: newUser.id,
      username: newUser.username,
      nama: newUser.nama,
      role: newUser.role,
    });

    // Set cookie dengan token
    const response = NextResponse.json({
      success: true,
      message: 'Registrasi berhasil',
      user: {
        id: newUser.id,
        username: newUser.username,
        nama: newUser.nama,
        role: newUser.role,
      },
    });

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 hari
      path: '/',
    });

    return response;
  } catch (error) {
    // Log error hanya di development
    if (process.env.NODE_ENV === 'development') {
      console.error('Register error:', error);
    }
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat registrasi' },
      { status: 500 }
    );
  }
}

