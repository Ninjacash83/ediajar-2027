import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '../utils';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, CheckCircle2, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

export default function PasswordSettings() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showReset, setShowReset] = useState(false);
  const [verifyPassword, setVerifyPassword] = useState('');

  // State untuk pengaturan password backdoor (khusus SUPERADMIN)
  const [newBackdoorUsername, setNewBackdoorUsername] = useState('');
  const [newBackdoorPassword, setNewBackdoorPassword] = useState('');
  const [confirmBackdoorPassword, setConfirmBackdoorPassword] = useState('');
  const [showBackdoorPassword, setShowBackdoorPassword] = useState(false);

  // Hanya tampilkan pengaturan Password Admin Backdoor jika login sebagai SUPERADMIN
  const isSuperAdminLogin = (() => {
    try {
      const saved = localStorage.getItem('app_identity');
      const identity = saved ? JSON.parse(saved) : null;
      return identity?.isSuperAdmin === true || identity?.role === 'SUPERADMIN';
    } catch { return false; }
  })();

  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    }
  });

  const hasPassword = !!settings?.password;

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.AppSettings.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success('Password berhasil dibuat');
      setNewPassword('');
      setConfirmPassword('');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.AppSettings.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success('Password berhasil diubah');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  });

  if (isLoading) {
    return (
      <div>
        <PageHeader 
          title="🔐 Pengaturan Password" 
          description="Kelola password aplikasi"
        />
        <Card>
          <CardContent className="p-12 text-center text-gray-500">
            Memuat pengaturan...
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleCreatePassword = (e) => {
    e.preventDefault();
    if (!verifyPassword) {
      toast.error('Password verifikasi harus diisi');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Password tidak sama');
      return;
    }
    if (newPassword.length < 4) {
      toast.error('Password minimal 4 karakter');
      return;
    }
    createMutation.mutate({ password: newPassword, page_settings: {} });
    setVerifyPassword('');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (currentPassword !== settings?.password) {
      toast.error('Password lama salah');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Password baru tidak sama');
      return;
    }
    if (newPassword.length < 4) {
      toast.error('Password minimal 4 karakter');
      return;
    }
    updateMutation.mutate({
      id: settings.id,
      data: { ...settings, password: newPassword }
    });
  };

  const handleResetPassword = () => {
    if (!showReset) {
      setShowReset(true);
      return;
    }
    updateMutation.mutate({
      id: settings.id,
      data: { ...settings, password: '' }
    });
    setShowReset(false);
    toast.success('Password berhasil direset');
  };

  const handleChangeBackdoorPassword = (e) => {
    e.preventDefault();
    if (!isSuperAdminLogin) {
      toast.error('Hanya SUPERADMIN yang dapat mengubah Password Admin Backdoor');
      return;
    }
    if (newBackdoorPassword !== confirmBackdoorPassword) {
      toast.error('Password backdoor tidak sama');
      return;
    }
    if (newBackdoorPassword.length < 4) {
      toast.error('Password minimal 4 karakter');
      return;
    }
    updateMutation.mutate({
      id: settings.id,
      data: {
        ...settings,
        admin_backdoor_username: newBackdoorUsername.trim() || settings?.admin_backdoor_username || 'EDIAJAR2026',
        admin_backdoor_password: newBackdoorPassword
      }
    });
    setNewBackdoorUsername('');
    setNewBackdoorPassword('');
    setConfirmBackdoorPassword('');
    toast.success('Akun admin backdoor berhasil diubah');
  };

  return (
    <div>
      <PageHeader 
          title="🔐 Pengaturan Password" 
          description="Kelola password aplikasi"
          actions={
            <Link to={createPageUrl('Settings')}>
              <Button variant="outline" className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Kembali
              </Button>
            </Link>
          }
        />

        <div className="max-w-2xl space-y-6">
          {!hasPassword ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  Buat Password Baru
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreatePassword} className="space-y-4">
                  <div>
                    <Label>Password Lama (Verifikasi) *</Label>
                    <Input
                      type="password"
                      value={verifyPassword}
                      onChange={(e) => setVerifyPassword(e.target.value)}
                      placeholder="Masukkan password untuk verifikasi"
                      required
                    />
                  </div>
                  <div>
                    <Label>Password Baru *</Label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimal 4 karakter"
                      required
                    />
                  </div>
                  <div>
                    <Label>Konfirmasi Password *</Label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    Buat Password
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    Password Sudah Dibuat
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div>
                      <Label>Password Lama *</Label>
                      <Input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label>Password Baru *</Label>
                      <Input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimal 4 karakter"
                        required
                      />
                    </div>
                    <div>
                      <Label>Konfirmasi Password Baru *</Label>
                      <Input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                      Ubah Password
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="text-red-600">Reset Password</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Menghapus password akan menonaktifkan proteksi password pada semua halaman.
                  </p>
                  {!showReset ? (
                    <Button 
                      variant="outline" 
                      onClick={handleResetPassword}
                      className="border-red-600 text-red-600 hover:bg-red-50"
                    >
                      Reset Password
                    </Button>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-red-600">
                        Apakah Anda yakin ingin mereset password?
                      </p>
                      <div className="flex gap-3">
                        <Button 
                          onClick={handleResetPassword}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Ya, Reset
                        </Button>
                        <Button 
                          variant="outline"
                          onClick={() => setShowReset(false)}
                        >
                          Batal
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
          {/* Bagian Password Admin Backdoor - disembunyikan, khusus login SUPERADMIN */}
          {isSuperAdminLogin && settings && (
            <Card className="border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-700">
                  <AlertCircle className="w-5 h-5" />
                  Password Admin Backdoor (Khusus SUPERADMIN)
                </CardTitle>
                <p className="text-sm text-gray-500 flex items-center flex-wrap gap-1.5">
                  <span>
                    Username saat ini: <span className="font-mono font-semibold text-purple-700">{settings?.admin_backdoor_username || 'EDIAJAR2026'}</span>
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1.5">
                    Password saat ini:{' '}
                    <span className="font-mono font-semibold text-purple-700">
                      {showBackdoorPassword ? (settings?.admin_backdoor_password || 'BISMILLAH83') : '••••••••'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowBackdoorPassword((v) => !v)}
                      className="text-gray-400 hover:text-purple-700 p-0.5"
                      title={showBackdoorPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    >
                      {showBackdoorPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </span>
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleChangeBackdoorPassword} className="space-y-4">
                  <div>
                    <Label>Username Backdoor Baru</Label>
                    <Input
                      value={newBackdoorUsername}
                      onChange={(e) => setNewBackdoorUsername(e.target.value)}
                      placeholder={settings?.admin_backdoor_username || 'EDIAJAR2026'}
                    />
                  </div>
                  <div>
                    <Label>Password Backdoor Baru *</Label>
                    <Input
                      type="password"
                      value={newBackdoorPassword}
                      onChange={(e) => setNewBackdoorPassword(e.target.value)}
                      placeholder="Minimal 4 karakter"
                      required
                    />
                  </div>
                  <div>
                    <Label>Konfirmasi Password Backdoor *</Label>
                    <Input
                      type="password"
                      value={confirmBackdoorPassword}
                      onChange={(e) => setConfirmBackdoorPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
                    Ubah Password Backdoor
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
  );
}