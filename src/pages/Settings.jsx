import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import ProtectedPage from '@/components/ProtectedPage';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Lock, Eye, KeyRound, Shield, MenuSquare, Megaphone, GraduationCap, Image, Trash2, Palette, Type, EyeOff, Building2, Cpu, MessageCircle } from 'lucide-react';

const isAdminBackdoor = () => {
  try {
    const saved = localStorage.getItem('app_identity');
    const identity = saved ? JSON.parse(saved) : null;
    return identity?.isAdmin === true;
  } catch { return false; }
};

export default function Settings() {
  return (
    <ProtectedPage title="Pengaturan">
      <div>
        <PageHeader 
          title="⚙️ Pengaturan" 
          description="Kelola pengaturan aplikasi"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link to={createPageUrl('PasswordSettings')}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <KeyRound className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle>Pengaturan Password</CardTitle>
                    <CardDescription>Kelola password proteksi halaman</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Buat atau ubah password untuk proteksi halaman
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl('PageLockSettings')}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Eye className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <CardTitle>Kunci Halaman</CardTitle>
                    <CardDescription>Mode hanya lihat per halaman</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Aktifkan mode hanya lihat untuk menonaktifkan tambah, edit, dan hapus
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl('PagePasswordProtection')}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <CardTitle>Proteksi Halaman</CardTitle>
                    <CardDescription>Kunci halaman dengan password</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Lindungi halaman dengan password untuk keamanan ekstra
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl('TeacherMenuAccess')}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <MenuSquare className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <CardTitle>Akses Menu Guru</CardTitle>
                    <CardDescription>Atur menu yang tampil per guru</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Tentukan menu apa saja yang dapat diakses setiap guru saat login
                </p>
              </CardContent>
            </Card>
          </Link>
          <Link to="/StudentMenuSettings">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <GraduationCap className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <CardTitle>Menu Siswa</CardTitle>
                    <CardDescription>Sembunyikan menu dashboard siswa</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Sembunyikan semua menu siswa secara global dan atur pesan yang ditampilkan
                </p>
              </CardContent>
            </Card>
          </Link>
          <Link to="/MarqueeSettingsPage">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <Megaphone className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <CardTitle>Marquee Teks</CardTitle>
                    <CardDescription>Atur teks berjalan di header</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Tampilkan pengumuman atau informasi penting di bagian atas halaman
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/PurgeInactiveTeachers">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Trash2 className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <CardTitle>Hapus Data Guru Tidak Aktif</CardTitle>
                    <CardDescription>Bersihkan data guru tidak aktif beserta riwayatnya</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Hapus permanen data guru yang sudah tidak aktif beserta kehadiran, honorarium, jurnal mengajar, dan riwayat lainnya
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/PurgeInactiveStudents">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <Trash2 className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <CardTitle>Hapus Data Siswa Tidak Aktif</CardTitle>
                    <CardDescription>Bersihkan data siswa lulus/keluar beserta riwayatnya</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Hapus permanen data siswa yang sudah tidak aktif beserta pembayaran, nilai, absensi, dan riwayat lainnya
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/ThemeSettings">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-violet-100 rounded-lg flex items-center justify-center">
                    <Palette className="w-6 h-6 text-violet-600" />
                  </div>
                  <div>
                    <CardTitle>Tema Warna Aplikasi</CardTitle>
                    <CardDescription>Ganti warna sidebar aplikasi</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Pilih dari berbagai tema warna menarik untuk tampilan sidebar
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/HalamanMasukBg">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <Image className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <CardTitle>Background Halaman Masuk</CardTitle>
                    <CardDescription>Ganti gambar latar halaman masuk</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Unggah gambar untuk latar belakang halaman login siswa dan guru
                </p>
              </CardContent>
            </Card>
          </Link>

          {isAdminBackdoor() && (
            <Link to="/LoginMenuSettings">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 border-dashed border-orange-300">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      <EyeOff className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <CardTitle>Menu Login</CardTitle>
                      <CardDescription>Sembunyikan menu login & atur pesan</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Sembunyikan semua menu login siswa dan guru, tampilkan pesan pemeliharaan. Hanya admin backdoor.
                  </p>
                </CardContent>
              </Card>
            </Link>
          )}

          {isAdminBackdoor() && (
            <Link to="/AppNameSettings">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 border-dashed border-purple-300">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Type className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <CardTitle>Nama Aplikasi Sidebar</CardTitle>
                      <CardDescription>Ganti tulisan aplikasi di header sidebar</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Ubah nama &amp; gaya animasi tulisan aplikasi yang tampil di sidebar. Hanya admin backdoor.
                  </p>
                </CardContent>
              </Card>
            </Link>
          )}
          <Link to="/RfidMachineSettings">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center">
                    <Cpu className="w-6 h-6 text-cyan-600" />
                  </div>
                  <div>
                    <CardTitle>Mesin RFID Presensi</CardTitle>
                    <CardDescription>Atur alamat IP mesin RFID</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Konfigurasi nama dan alamat IP mesin RFID untuk sistem presensi
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/WhatsAppGatewaySettings">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <CardTitle>WhatsApp Gateway KINTUN</CardTitle>
                    <CardDescription>API Key, Device Number & notifikasi jadwal guru</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Hubungkan WhatsApp Gateway KINTUN dan aktifkan notifikasi pergantian mata pelajaran untuk guru pengampu
                </p>
              </CardContent>
            </Card>
          </Link>

          {isAdminBackdoor() && (
            <Link to="/LockSchoolType">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 border-dashed border-amber-300">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                      <CardTitle>Kunci Jenis Sekolah</CardTitle>
                      <CardDescription>Kunci pilihan jenis sekolah di Profil Sekolah</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Kunci dropdown jenis sekolah (Umum/Madrasah/PKBM) agar tidak bisa diubah. Hanya admin backdoor.
                  </p>
                </CardContent>
              </Card>
            </Link>
          )}
        </div>
      </div>
    </ProtectedPage>
  );
}