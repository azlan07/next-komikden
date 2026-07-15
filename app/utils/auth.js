import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';

// Validate JWT_SECRET environment variable
if (!process.env.JWT_SECRET) {
  throw new Error('FATAL: JWT_SECRET environment variable is required. Please set it in your .env file.');
}
if (process.env.JWT_SECRET.length < 32) {
  throw new Error('FATAL: JWT_SECRET must be at least 32 characters for security.');
}

const SECRET_KEY = new TextEncoder().encode(process.env.JWT_SECRET);

/**
 * Hash password dengan bcrypt
 */
export async function hashPassword(password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

/**
 * Verifikasi password
 */
export async function verifyPassword(password, hashedPassword) {
  return bcrypt.compare(password, hashedPassword);
}

/**
 * Generate JWT token
 */
export async function generateToken(payload) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d') // Token berlaku 7 hari (sliding window via /api/auth/me)
    .sign(SECRET_KEY);

  return token;
}

/**
 * Verify JWT token
 */
export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return payload;
  } catch (error) {
    return null;
  }
}

/**
 * Get user dari cookies
 */
export async function getUserFromToken(request) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return null;
    }

    const payload = await verifyToken(token);
    return payload;
  } catch (error) {
    return null;
  }
}

/**
 * Check apakah user adalah admin
 */
export function isAdmin(user) {
  return user && user.role === 'admin';
}

/**
 * Check apakah user sudah login
 */
export function isAuthenticated(user) {
  return user !== null;
}
