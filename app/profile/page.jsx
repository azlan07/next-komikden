'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserIcon, LockClosedIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../contexts/AuthContext';
import BackButton from '../components/BackButton';

export default function ProfilePage() {
  const router = useRouter();
  const { user, checkAuth } = useAuth();
  
  const [formData, setFormData] = useState({
    username: '',
    nama: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Use checkAuth to get latest user info
  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    
    // Fetch profile data
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/user/profile');
        if (res.ok) {
          const data = await res.json();
          setFormData(prev => ({
            ...prev,
            username: data.user.username || '',
            nama: data.user.nama || ''
          }));
        } else {
          setError('Gagal memuat data profil');
        }
      } catch (err) {
        setError('Terjadi kesalahan memuat data');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user, router]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear status
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validasi
    if (formData.nama.trim().length < 3) {
      setError('Nama minimal 3 karakter');
      return;
    }

    if (formData.password) {
      if (formData.password.length < 6) {
        setError('Password baru minimal 6 karakter');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Password baru dan konfirmasi tidak cocok');
        return;
      }
    }

    setSaving(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nama: formData.nama,
          password: formData.password || undefined
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess('Profil berhasil diperbarui!');
        setFormData(prev => ({
          ...prev,
          password: '',
          confirmPassword: ''
        }));
        // Update context user data
        checkAuth();
      } else {
        setError(data.error || 'Gagal memperbarui profil');
      }
    } catch (err) {
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brutal-bg flex flex-col">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <div className="w-16 h-16 border-8 border-brutal-dark border-t-brutal-lime rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-brutal-bg pb-20">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-8 flex items-center gap-4">
          <BackButton onClick={() => router.back()} />
          <h1 className="text-4xl sm:text-5xl font-black text-brutal-dark uppercase tracking-tight" style={{ textShadow: '2px 2px 0 #fff' }}>Profil Saya</h1>
        </div>
        
        <div className="bg-white border-8 border-brutal-dark shadow-brutal p-6 sm:p-10">
          {error && (
            <div className="bg-brutal-pink border-4 border-brutal-dark text-white font-black uppercase px-6 py-4 mb-8 shadow-[4px_4px_0_rgba(0,0,0,1)]">
              {error}
            </div>
          )}
          
          {success && (
            <div className="bg-brutal-lime border-4 border-brutal-dark text-brutal-dark font-black uppercase px-6 py-4 mb-8 shadow-[4px_4px_0_rgba(0,0,0,1)] flex items-center gap-3">
              <CheckCircleIcon className="w-8 h-8 stroke-2" />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Username (Disabled) */}
            <div className="space-y-2">
              <label className="text-xl font-black text-brutal-dark uppercase">USERNAME</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none bg-brutal-gray border-r-4 border-brutal-dark px-3">
                  <UserIcon className="h-6 w-6 text-brutal-dark stroke-2" />
                </div>
                <input
                  type="text"
                  value={formData.username}
                  disabled
                  className="w-full bg-brutal-gray border-4 border-brutal-dark text-gray-600 font-mono font-bold pl-16 pr-4 py-4 cursor-not-allowed uppercase"
                />
              </div>
              <p className="text-sm font-bold font-mono text-brutal-dark bg-brutal-lime inline-block px-2 border-2 border-brutal-dark mt-2 shadow-[2px_2px_0_rgba(0,0,0,1)]">USERNAME TIDAK DAPAT DIUBAH.</p>
            </div>

            {/* Nama Lengkap */}
            <div className="space-y-2">
              <label className="text-xl font-black text-brutal-dark uppercase">NAMA LENGKAP</label>
              <input
                type="text"
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                required
                className="w-full bg-white border-4 border-brutal-dark text-brutal-dark font-mono font-bold px-4 py-4 focus:outline-none focus:ring-0 focus:bg-brutal-cyan shadow-[4px_4px_0_rgba(0,0,0,1)] transition-colors uppercase"
              />
            </div>

            <div className="pt-8 border-t-8 border-brutal-dark relative mt-8">
              <h3 className="text-3xl font-black text-brutal-dark uppercase mb-2">GANTI PASSWORD</h3>
              <p className="text-sm font-bold font-mono text-brutal-dark bg-brutal-lime inline-block px-2 border-2 border-brutal-dark mb-8 shadow-[2px_2px_0_rgba(0,0,0,1)]">KOSONGKAN JIKA TIDAK INGIN MENGUBAH PASSWORD.</p>
              
              <div className="space-y-6">
                {/* Password Baru */}
                <div className="space-y-2">
                  <label className="text-xl font-black text-brutal-dark uppercase">PASSWORD BARU (OPSIONAL)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none bg-brutal-lime border-r-4 border-brutal-dark px-3">
                      <LockClosedIcon className="h-6 w-6 text-brutal-dark stroke-2" />
                    </div>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full bg-white border-4 border-brutal-dark text-brutal-dark font-mono font-bold pl-16 pr-4 py-4 focus:outline-none focus:ring-0 focus:bg-brutal-cyan shadow-[4px_4px_0_rgba(0,0,0,1)] transition-colors"
                    />
                  </div>
                </div>

                {/* Confirm Password Baru */}
                <div className="space-y-2">
                  <label className="text-xl font-black text-brutal-dark uppercase">KONFIRMASI PASSWORD BARU</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none bg-brutal-pink border-r-4 border-brutal-dark px-3">
                      <LockClosedIcon className="h-6 w-6 text-brutal-dark stroke-2" />
                    </div>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full bg-white border-4 border-brutal-dark text-brutal-dark font-mono font-bold pl-16 pr-4 py-4 focus:outline-none focus:ring-0 focus:bg-brutal-cyan shadow-[4px_4px_0_rgba(0,0,0,1)] transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-8">
              <button
                type="submit"
                disabled={saving}
                className={`w-full py-5 border-4 border-brutal-dark font-black text-2xl uppercase transition-all flex items-center justify-center ${
                  saving
                    ? 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50 shadow-none'
                    : 'bg-brutal-dark text-brutal-lime hover:bg-brutal-lime hover:text-brutal-dark shadow-[8px_8px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none'
                }`}
              >
                {saving ? (
                  <div className="w-8 h-8 border-4 border-gray-500 border-t-brutal-dark rounded-full animate-spin"></div>
                ) : (
                  'SIMPAN PERUBAHAN'
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
