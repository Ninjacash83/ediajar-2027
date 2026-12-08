'use client';

import React, { useState } from 'react';
import {
  Search,
  UserPlus,
  KeyRound,
  LogIn,
  Power,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import SuperadminShell from '@/components/superadmin/SuperadminShell';
import {
  ROLE_PERMISSIONS,
  ROLE_SIMULATION_KEY,
  type UserRole,
} from '@/config/rolePermissions';

interface GlobalUser {
  id: string;
  name: string;
  email: string;
  school: string;
  role: UserRole;
  active: boolean;
}

const INITIAL_USERS: GlobalUser[] = [
  { id: 'u-1', name: 'Platform Owner HCG', email: 'superadmin@ediajar.id', school: 'PT. Hanjuang Cipta Gemilang', role: 'superadmin', active: true },
  { id: 'u-2', name: 'H. Dedi Kurniawan', email: 'ketua@yayasan-cakrawala.id', school: 'Yayasan Pendidikan Cakrawala', role: 'yayasan_komite', active: true },
  { id: 'u-3', name: 'Admin SMK KDB', email: 'admin@smkkdb.sch.id', school: 'SMK Kimia Dharma Bhakti', role: 'admin_sekolah', active: true },
  { id: 'u-4', name: 'Siti Nurhaliza, S.Pd.', email: 'siti.guru@smkkdb.sch.id', school: 'SMK Kimia Dharma Bhakti', role: 'guru', active: true },
  { id: 'u-5', name: 'Ibu Ratna Sari', email: 'ratna.ortu@gmail.com', school: 'SMK Kimia Dharma Bhakti', role: 'orang_tua', active: true },
  { id: 'u-6', name: 'Rizky Ramadhan', email: '2026001@siswa.smkkdb.sch.id', school: 'SMK Kimia Dharma Bhakti', role: 'siswa', active: true },
];

export default function SuperadminPenggunaPage() {
  const [users, setUsers] = useState<GlobalUser[]>(INITIAL_USERS);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    school: 'SMK Kimia Dharma Bhakti',
    role: 'guru' as UserRole,
  });

  const filtered = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.school.toLowerCase().includes(q)
    );
  });

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name.trim() || !newUser.email.trim()) {
      toast.error('Nama dan email wajib diisi');
      return;
    }
    const created: GlobalUser = {
      id: `u-${Date.now()}`,
      name: newUser.name.trim(),
      email: newUser.email.trim(),
      school: newUser.school,
      role: newUser.role,
      active: true,
    };
    setUsers((prev) => [created, ...prev]);
    setShowAddModal(false);
    setNewUser({ name: '', email: '', school: 'SMK Kimia Dharma Bhakti', role: 'guru' });
    toast.success(`Pengguna ${created.name} berhasil ditambahkan`);
  };

  const handleImpersonate = (u: GlobalUser) => {
    localStorage.setItem(ROLE_SIMULATION_KEY, u.role);
    localStorage.setItem(
      'app_identity',
      JSON.stringify({
        type: u.role === 'siswa' || u.role === 'orang_tua' ? 'Siswa' : 'Guru',
        id: u.id,
        name: `${u.name} (Impersonate)`,
        isAdmin: u.role === 'admin_sekolah' || u.role === 'superadmin',
        isSuperAdmin: u.role === 'superadmin',
        role: u.role,
      })
    );
    localStorage.setItem('app_identity_timestamp', Date.now().toString());
    toast.success(`Masuk sebagai ${u.name} (${ROLE_PERMISSIONS[u.role].shortLabel})`);
    window.location.href = ROLE_PERMISSIONS[u.role].homePath;
  };

  return (
    <SuperadminShell
      title="Manajemen Pengguna Global"
      subtitle="Kelola akun lintas sekolah, reset password, dan bantuan teknis via Login Sebagai (Impersonate)"
      actions={
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Tambah Pengguna
        </button>
      }
    >
      <div className="space-y-4">
        {/* Search & Role Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, email, atau sekolah..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0F172A] border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
            className="rounded-xl bg-[#0F172A] border border-slate-800 text-xs font-semibold text-white px-3.5 py-2.5"
          >
            <option value="all">Semua Peran (6)</option>
            <option value="superadmin">Superadmin</option>
            <option value="yayasan_komite">Yayasan / Komite</option>
            <option value="admin_sekolah">Admin Sekolah</option>
            <option value="guru">Guru</option>
            <option value="orang_tua">Orang Tua</option>
            <option value="siswa">Siswa</option>
          </select>
        </div>

        {/* Users Table */}
        <div className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 pr-3">Pengguna</th>
                <th className="py-2.5 px-3">Sekolah / Tenant</th>
                <th className="py-2.5 px-3">Peran</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/40">
                  <td className="py-3 pr-3">
                    <p className="font-bold text-white">{u.name}</p>
                    <p className="text-[11px] text-slate-400">{u.email}</p>
                  </td>
                  <td className="py-3 px-3 text-slate-300">{u.school}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${ROLE_PERMISSIONS[u.role].badgeColor}`}
                    >
                      {ROLE_PERMISSIONS[u.role].shortLabel}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`text-[11px] font-bold ${
                        u.active ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {u.active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toast.success(`Link reset password dikirim ke ${u.email}`)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                        title="Reset Password"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUsers((prev) =>
                            prev.map((x) => (x.id === u.id ? { ...x, active: !x.active } : x))
                          );
                          toast.info(`Status akun ${u.name} diperbarui`);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                        title={u.active ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleImpersonate(u)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/30 text-[11px] font-bold"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        Login Sebagai
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddUser}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#0F172A] border border-slate-700 p-6 space-y-4 text-white"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Tambah Pengguna Global</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Lengkap</label>
              <input
                type="text"
                required
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email</label>
              <input
                type="email"
                required
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Peran</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
                >
                  <option value="superadmin">Superadmin</option>
                  <option value="yayasan_komite">Yayasan / Komite</option>
                  <option value="admin_sekolah">Admin Sekolah</option>
                  <option value="guru">Guru</option>
                  <option value="orang_tua">Orang Tua</option>
                  <option value="siswa">Siswa</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Sekolah</label>
                <input
                  type="text"
                  value={newUser.school}
                  onChange={(e) => setNewUser({ ...newUser, school: e.target.value })}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
            >
              Simpan Pengguna
            </button>
          </form>
        </div>
      )}
    </SuperadminShell>
  );
}
