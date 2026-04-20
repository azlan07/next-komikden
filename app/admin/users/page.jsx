'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UsersIcon, KeyIcon, ArrowPathIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import Navbar from '../../components/Navbar.jsx';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminUsersPage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading } = useAuth();
  
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal state
  const [selectedUser, setSelectedUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetting, setResetting] = useState(false);
  const [resetStatus, setResetStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    if (authLoading) return;
    
    // Proteksi rute admin
    if (!user || !isAdmin()) {
      router.push('/');
      return;
    }

    fetchUsers();
  }, [user, isAdmin, authLoading, router]);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      } else {
        setError('Gagal mengambil data user');
      }
    } catch (err) {
      setError('Terjadi kesalahan memuat data');
    } finally {
      setLoading(false);
    }
  };

  const openResetModal = (targetUser) => {
    setSelectedUser(targetUser);
    setNewPassword('');
    setResetStatus({ type: '', message: '' });
    document.getElementById('reset_modal').showModal();
  };

  const closeResetModal = () => {
    document.getElementById('reset_modal').close();
    setSelectedUser(null);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setResetStatus({ type: 'error', message: 'Password minimal 6 karakter' });
      return;
    }

    setResetting(true);
    setResetStatus({ type: '', message: '' });

    try {
      const res = await fetch('/api/admin/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedUser.id,
          newPassword: newPassword,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setResetStatus({ type: 'success', message: `Password ${selectedUser.username} berhasil direset!` });
        setNewPassword('');
        // Tutup modal setelah jeda
        setTimeout(() => closeResetModal(), 2000);
      } else {
        setResetStatus({ type: 'error', message: data.error || 'Gagal mereset password' });
      }
    } catch (err) {
      setResetStatus({ type: 'error', message: 'Terjadi kesalahan sistem' });
    } finally {
      setResetting(false);
    }
  };

  if (authLoading || loading) {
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

      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-800">
          <UsersIcon className="w-8 h-8 text-purple-500" />
          <h1 className="text-3xl font-bold text-white">Kelola User</h1>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Tabel Users */}
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table w-full text-left">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400">
                  <th className="bg-transparent pl-6 py-4 font-medium text-sm">ID</th>
                  <th className="bg-transparent py-4 font-medium text-sm">Username</th>
                  <th className="bg-transparent py-4 font-medium text-sm">Nama</th>
                  <th className="bg-transparent py-4 font-medium text-sm">Role</th>
                  <th className="bg-transparent py-4 font-medium text-sm">Statistik</th>
                  <th className="bg-transparent pr-6 py-4 font-medium text-sm text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-gray-300 relative divide-y divide-gray-800/50">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="pl-6 py-4 whitespace-nowrap">{u.id}</td>
                    <td className="py-4 font-medium text-purple-400">{u.username}</td>
                    <td className="py-4">{u.nama}</td>
                    <td className="py-4">
                      {u.role === 'admin' ? (
                        <span className="px-2.5 py-1 bg-red-500/20 text-red-400 text-xs rounded-full border border-red-500/20">Admin</span>
                      ) : (
                        <span className="px-2.5 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full border border-blue-500/20">User</span>
                      )}
                    </td>
                    <td className="py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-gray-400"><span className="text-purple-400 font-medium">{u._count?.bookmarks || 0}</span> Koleksi</span>
                        <span className="text-xs text-gray-400"><span className="text-blue-400 font-medium">{u._count?.readHistory || 0}</span> History</span>
                      </div>
                    </td>
                    <td className="pr-6 py-4 text-right">
                      <button
                        onClick={() => openResetModal(u)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 text-sm font-medium rounded-lg transition-colors border border-yellow-500/20"
                        title="Reset Password"
                      >
                        <KeyIcon className="w-4 h-4" />
                        Reset
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-12 text-gray-500">
                      Belum ada user yang terdaftar
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Reset Password */}
        <dialog id="reset_modal" className="modal modal-bottom sm:modal-middle backdrop-blur-sm">
          <div className="modal-box bg-gray-900 border border-gray-800">
            <h3 className="font-bold text-xl text-white mb-2 flex items-center gap-2">
              <ArrowPathIcon className="w-6 h-6 text-yellow-500" /> 
              Reset Password User
            </h3>
            {selectedUser && (
              <p className="text-sm text-gray-400 mb-6">
                Anda akan mereset password untuk user <span className="text-purple-400 font-semibold">{selectedUser.username}</span>.
              </p>
            )}

            {resetStatus.message && (
              <div className={`px-4 py-3 rounded-xl mb-4 flex items-center gap-2 ${
                resetStatus.type === 'success' 
                  ? 'bg-green-500/10 text-green-400 border border-green-500/30' 
                  : 'bg-red-500/10 text-red-400 border border-red-500/30'
              }`}>
                {resetStatus.type === 'success' ? <CheckCircleIcon className="w-5 h-5"/> : <XCircleIcon className="w-5 h-5"/>}
                <span className="text-sm">{resetStatus.message}</span>
              </div>
            )}

            <form onSubmit={handleResetPassword}>
              <div className="space-y-2 mb-8">
                <label className="text-sm font-medium text-gray-300">Masukkan Password Baru</label>
                <input
                  type="text" // Type text agar admin bisa melihat apa yang diketik
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full bg-gray-800 border border-gray-700 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
                  required
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeResetModal}
                  className="px-4 py-2 bg-transparent hover:bg-gray-800 text-gray-300 rounded-xl transition-colors font-medium border border-gray-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={resetting || !newPassword}
                  className="px-6 py-2 bg-yellow-600 hover:bg-yellow-500 disabled:opacity-50 text-white font-medium rounded-xl flex items-center gap-2 transition-all shadow-lg hover:shadow-yellow-500/20"
                >
                  {resetting && <span className="loading loading-spinner w-4 h-4"></span>}
                  Simpan Password
                </button>
              </div>
            </form>
          </div>
          <form method="dialog" className="modal-backdrop">
            <button onClick={closeResetModal}>close</button>
          </form>
        </dialog>
      </main>
    </div>
  );
}
