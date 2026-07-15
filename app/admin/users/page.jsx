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
        headers: { 
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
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

      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-brutal-pink border-4 border-brutal-dark p-2 shadow-[4px_4px_0_rgba(0,0,0,1)]">
            <UsersIcon className="w-8 h-8 text-brutal-dark stroke-2" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-brutal-dark uppercase tracking-tight" style={{ textShadow: '2px 2px 0 #fff' }}>
            KELOLA USER
          </h1>
        </div>

        {error && (
          <div className="bg-brutal-pink border-4 border-brutal-dark text-white font-black uppercase px-6 py-4 mb-8 shadow-[4px_4px_0_rgba(0,0,0,1)]">
            {error}
          </div>
        )}

        {/* Tabel Users */}
        <div className="bg-white border-8 border-brutal-dark shadow-[16px_16px_0_rgba(0,0,0,1)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table w-full text-left">
              <thead className="bg-brutal-cyan border-b-8 border-brutal-dark text-brutal-dark font-black uppercase">
                <tr>
                  <th className="pl-6 py-4 text-base">ID</th>
                  <th className="py-4 text-base">USERNAME</th>
                  <th className="py-4 text-base">NAMA</th>
                  <th className="py-4 text-base">ROLE</th>
                  <th className="py-4 text-base">STATISTIK</th>
                  <th className="pr-6 py-4 text-base text-right">AKSI</th>
                </tr>
              </thead>
              <tbody className="text-brutal-dark font-mono font-bold divide-y-4 divide-brutal-dark">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-brutal-lime transition-colors">
                    <td className="pl-6 py-4 whitespace-nowrap">{u.id}</td>
                    <td className="py-4 text-xl font-black uppercase">{u.username}</td>
                    <td className="py-4 uppercase">{u.nama}</td>
                    <td className="py-4">
                      {u.role === 'admin' ? (
                        <span className="px-3 py-1 bg-brutal-pink border-2 border-brutal-dark text-white font-black uppercase">ADMIN</span>
                      ) : (
                        <span className="px-3 py-1 bg-brutal-cyan border-2 border-brutal-dark text-brutal-dark font-black uppercase">USER</span>
                      )}
                    </td>
                    <td className="py-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm"><span className="text-brutal-dark font-black text-base">{u._count?.bookmarks || 0}</span> KOLEKSI</span>
                        <span className="text-sm"><span className="text-brutal-dark font-black text-base">{u._count?.readHistory || 0}</span> HISTORY</span>
                      </div>
                    </td>
                    <td className="pr-6 py-4 text-right">
                      <button
                        onClick={() => openResetModal(u)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-brutal-pink border-4 border-brutal-dark text-brutal-dark font-black uppercase shadow-[4px_4px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all"
                        title="RESET PASSWORD"
                      >
                        <KeyIcon className="w-5 h-5 stroke-2" />
                        RESET
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-brutal-dark font-black uppercase text-xl">
                      BELUM ADA USER YANG TERDAFTAR
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Reset Password */}
        <dialog id="reset_modal" className="modal modal-bottom sm:modal-middle bg-brutal-bg/90 backdrop-blur-sm">
          <div className="modal-box bg-white border-8 border-brutal-dark shadow-[16px_16px_0_rgba(0,0,0,1)] max-w-xl p-0 overflow-hidden">
            <div className="bg-brutal-cyan border-b-8 border-brutal-dark px-6 py-4 flex items-center gap-4">
              <ArrowPathIcon className="w-8 h-8 text-brutal-dark stroke-2" /> 
              <h3 className="font-black text-3xl text-brutal-dark uppercase tracking-tight">
                RESET PASSWORD
              </h3>
            </div>
            
            <div className="p-8">
              {selectedUser && (
                <p className="text-lg font-bold font-mono text-brutal-dark mb-8">
                  ANDA AKAN MERESET PASSWORD UNTUK USER <span className="bg-brutal-pink px-2 py-1 border-2 border-brutal-dark text-white ml-1">{selectedUser.username}</span>
                </p>
              )}

              {resetStatus.message && (
                <div className={`px-4 py-4 mb-8 font-black uppercase border-4 border-brutal-dark flex items-center gap-3 shadow-[4px_4px_0_rgba(0,0,0,1)] ${
                  resetStatus.type === 'success' 
                    ? 'bg-brutal-lime text-brutal-dark' 
                    : 'bg-brutal-pink text-white'
                }`}>
                  {resetStatus.type === 'success' ? <CheckCircleIcon className="w-8 h-8 stroke-2"/> : <XCircleIcon className="w-8 h-8 stroke-2"/>}
                  <span className="text-lg">{resetStatus.message}</span>
                </div>
              )}

              <form onSubmit={handleResetPassword}>
                <div className="space-y-2 mb-8">
                  <label className="text-xl font-black text-brutal-dark uppercase">MASUKKAN PASSWORD BARU</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="MINIMAL 6 KARAKTER"
                    className="w-full bg-white border-4 border-brutal-dark text-brutal-dark font-mono font-bold px-4 py-4 focus:outline-none focus:bg-brutal-lime shadow-[4px_4px_0_rgba(0,0,0,1)] transition-colors uppercase"
                    required
                  />
                </div>

                <div className="flex justify-end gap-4">
                  <button
                    type="button"
                    onClick={closeResetModal}
                    className="px-6 py-3 bg-white hover:bg-brutal-gray border-4 border-brutal-dark text-brutal-dark font-black text-lg uppercase shadow-[4px_4px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all"
                  >
                    BATAL
                  </button>
                  <button
                    type="submit"
                    disabled={resetting || !newPassword}
                    className={`px-6 py-3 border-4 border-brutal-dark font-black text-lg uppercase transition-all flex items-center gap-3 ${
                      resetting || !newPassword
                        ? 'bg-brutal-gray text-gray-500 cursor-not-allowed opacity-50 shadow-none'
                        : 'bg-brutal-pink text-white hover:bg-white hover:text-brutal-dark shadow-[4px_4px_0_rgba(0,0,0,1)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none'
                    }`}
                  >
                    {resetting && <div className="w-5 h-5 border-2 border-white border-t-brutal-dark rounded-full animate-spin"></div>}
                    SIMPAN PASSWORD
                  </button>
                </div>
              </form>
            </div>
          </div>
          <form method="dialog" className="modal-backdrop">
            <button onClick={closeResetModal}>close</button>
          </form>
        </dialog>
      </main>
    </div>
  );
}
