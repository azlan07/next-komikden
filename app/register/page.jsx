'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { EyeIcon, EyeSlashIcon, BookOpenIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import BackButton from '../components/BackButton.jsx';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '',
    nama: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await register(formData);

    if (result.success) {
      router.push('/');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-brutal-bg flex items-center justify-center p-4 py-12">
      <div className="relative w-full max-w-md">
        <div className="mb-8">
          <BackButton onClick={() => router.push('/')} label="KEMBALI KE HOME" />
        </div>

        {/* Register Card */}
        <div className="bg-white border-8 border-brutal-dark p-8 shadow-[16px_16px_0_rgba(0,0,0,1)]">
          {/* Header */}
          <div className="text-center mb-8 border-b-8 border-brutal-dark pb-6">
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="bg-brutal-pink border-4 border-brutal-dark p-2 shadow-[4px_4px_0_rgba(0,0,0,1)]">
                <BookOpenIcon className="h-10 w-10 text-brutal-dark stroke-2" />
              </div>
              <h1 className="text-4xl font-black text-brutal-dark uppercase tracking-tight" style={{ textShadow: '2px 2px 0 #fff' }}>
                KOMIKDEN
              </h1>
            </div>
            <h2 className="text-3xl font-black text-brutal-dark uppercase mb-2">REGISTER</h2>
            <p className="text-xl font-bold font-mono text-brutal-dark bg-brutal-cyan inline-block px-3 py-1 border-4 border-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)]">BUAT AKUN BARU</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-8 p-4 bg-brutal-pink border-4 border-brutal-dark text-white font-black uppercase shadow-[4px_4px_0_rgba(0,0,0,1)]">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-brutal-dark font-black text-xl uppercase mb-2">
                USERNAME
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full px-4 py-4 bg-white border-4 border-brutal-dark text-brutal-dark font-mono font-bold focus:outline-none focus:bg-brutal-lime shadow-[4px_4px_0_rgba(0,0,0,1)] transition-colors uppercase"
                placeholder="PILIH USERNAME UNIK"
                required
              />
              <p className="text-brutal-dark font-bold font-mono text-xs mt-2 uppercase bg-brutal-gray inline-block px-2 border-2 border-brutal-dark">
                HANYA HURUF, ANGKA, DAN UNDERSCORE
              </p>
            </div>

            <div>
              <label className="block text-brutal-dark font-black text-xl uppercase mb-2">
                NAMA LENGKAP
              </label>
              <input
                type="text"
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                className="w-full px-4 py-4 bg-white border-4 border-brutal-dark text-brutal-dark font-mono font-bold focus:outline-none focus:bg-brutal-lime shadow-[4px_4px_0_rgba(0,0,0,1)] transition-colors uppercase"
                placeholder="MASUKKAN NAMA LENGKAP"
                required
              />
            </div>

            <div>
              <label className="block text-brutal-dark font-black text-xl uppercase mb-2">
                PASSWORD
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-4 bg-white border-4 border-brutal-dark text-brutal-dark font-mono font-bold focus:outline-none focus:bg-brutal-lime shadow-[4px_4px_0_rgba(0,0,0,1)] transition-colors pr-16"
                  placeholder="MINIMAL 6 KARAKTER"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-brutal-dark bg-brutal-cyan border-2 border-brutal-dark p-1 shadow-[2px_2px_0_rgba(0,0,0,1)] hover:bg-white transition-colors"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="w-6 h-6 stroke-2" />
                  ) : (
                    <EyeIcon className="w-6 h-6 stroke-2" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-brutal-dark font-black text-xl uppercase mb-2">
                KONFIRMASI PASSWORD
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full px-4 py-4 bg-white border-4 border-brutal-dark text-brutal-dark font-mono font-bold focus:outline-none focus:bg-brutal-lime shadow-[4px_4px_0_rgba(0,0,0,1)] transition-colors pr-16"
                  placeholder="ULANGI PASSWORD"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-brutal-dark bg-brutal-pink border-2 border-brutal-dark p-1 shadow-[2px_2px_0_rgba(0,0,0,1)] hover:bg-white transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeSlashIcon className="w-6 h-6 stroke-2" />
                  ) : (
                    <EyeIcon className="w-6 h-6 stroke-2" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-5 border-4 border-brutal-dark font-black text-2xl uppercase transition-all flex items-center justify-center mt-8 ${
                loading
                  ? 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50 shadow-none'
                  : 'bg-brutal-dark text-brutal-lime hover:bg-brutal-lime hover:text-brutal-dark shadow-[8px_8px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none'
              }`}
            >
              {loading ? (
                <div className="w-8 h-8 border-4 border-gray-500 border-t-brutal-dark rounded-full animate-spin"></div>
              ) : (
                'DAFTAR SEKARANG'
              )}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-8 text-center border-t-4 border-brutal-dark pt-6">
            <p className="text-brutal-dark font-bold font-mono text-lg uppercase">
              SUDAH PUNYA AKUN?{' '}
              <Link
                href="/login"
                className="text-brutal-cyan font-black hover:text-brutal-dark hover:underline decoration-4 underline-offset-4"
              >
                LOGIN DI SINI
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
