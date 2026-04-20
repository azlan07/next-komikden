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
      <div className="min-h-screen bg-gray-950 flex flex-col">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <span className="loading loading-spinner text-purple-500 w-12 h-12"></span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-950">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-6 flex items-center gap-2">
          <BackButton onClick={() => router.back()} />
          <h1 className="text-2xl sm:text-3xl font-bold text-white ml-2">Profil Saya</h1>
        </div>
        
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-gray-800 shadow-xl">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl mb-6">
              {error}
            </div>
          )}
          
          {success && (
            <div className="bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
              <CheckCircleIcon className="w-5 h-5" />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username (Disabled) */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-400">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  value={formData.username}
                  disabled
                  className="w-full bg-gray-800/50 border border-gray-700 text-gray-500 pl-10 pr-4 py-3 rounded-xl cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-gray-500 ml-1">Username tidak dapat diubah.</p>
            </div>

            {/* Nama Lengkap */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Nama Lengkap</label>
              <input
                type="text"
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                required
                className="w-full bg-gray-800 border border-gray-700 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
              />
            </div>

            <div className="pt-4 border-t border-gray-800 relative">
              <h3 className="text-lg font-medium text-white mb-4">Ganti Password</h3>
              <p className="text-sm text-gray-400 mb-6 -mt-2">Kosongkan jika tidak ingin mengubah password.</p>
              
              <div className="space-y-4">
                {/* Password Baru */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Password Baru (opsional)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <LockClosedIcon className="h-5 w-5 text-gray-500" />
                    </div>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full bg-gray-800 border border-gray-700 text-white pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Confirm Password Baru */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Konfirmasi Password Baru</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <LockClosedIcon className="h-5 w-5 text-gray-500" />
                    </div>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full bg-gray-800 border border-gray-700 text-white pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-medium rounded-xl transition-all shadow-lg hover:shadow-purple-500/25 flex items-center justify-center min-w-[120px]"
              >
                {saving ? (
                  <span className="loading loading-spinner loading-sm"></span>
                ) : (
                  'Simpan Perubahan'
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
