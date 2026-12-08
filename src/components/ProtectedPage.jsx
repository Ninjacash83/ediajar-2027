import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, Shield, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

const PAGE_KEY_MAP = {
  'Dashboard': 'dashboard',
  'Profil Sekolah': 'school_profile',
  'Visi Misi Sekolah': 'vision_mission',
  'Struktur Organisasi': 'school_organization',
  'Data Guru': 'teachers',
  'Data Kelas': 'classes',
  'Data Siswa': 'students',
  'Mata Pelajaran': 'subjects',
  'Jadwal Pelajaran': 'schedule',
  'Kehadiran Siswa': 'student_attendance',
  'Kehadiran Guru': 'teacher_attendance',
  'Nilai Siswa': 'student_grades',
  'Kalender Pendidikan': 'academic_calendar',
  'Ekstrakurikuler': 'extracurricular',
  'Kehadiran Ekstrakurikuler': 'extracurricular_attendance',
  'Kokurikuler': 'cocurricular',
  'Kehadiran Kokurikuler': 'cocurricular_attendance',
  'Pendaftaran Siswa Baru': 'student_registration',
  'Bimbingan Konseling': 'counseling',
  'Tata Tertib Sekolah': 'tata_tertib',
  'Catatan Pelanggaran': 'violations',
  'Buku Mutasi Siswa': 'student_transfer',
  'Buku Kelulusan Siswa': 'student_graduation',
  'Buku Prestasi Siswa': 'student_achievement',
  'Kartu Pelajar': 'student_card',
  'Data Sarana Prasarana': 'facilities',
  'Inventaris Barang': 'inventory',
  'Peminjaman Sarana': 'facility_borrowing',
  'Manajemen Buku': 'books',
  'Anggota Perpustakaan': 'library_members',
  'Peminjaman Buku': 'borrowings',
  'Pembayaran Siswa': 'payments',
  'Pendapatan Sekolah': 'income',
  'Pengeluaran Sekolah': 'expenses',
  'Neraca Keuangan': 'balance',
  'Honorarium Guru': 'teacher_honorarium',
  'Program Indonesia Pintar': 'pip',
  'Absensi Barcode': 'barcode_attendance',
  'Surat Menyurat': 'mail',
  'Generator RPP/Modul Ajar': 'rpp_generator',
  'Bank Soal': 'question_bank',
  'Kuis Interaktif': 'interactive_quiz',
  'Ice Breaking': 'ice_breaking',
  'Arsip Guru Pintar': 'teacher_archive',
  'OSIS': 'osis',
  'Organisasi Kelas': 'class_organization',
  'Jadwal Rapat': 'meeting_schedule',
  'Notulen Rapat': 'meeting_minutes',
  'Presensi Rapat': 'meeting_attendance',
  'Follow Up Rapat': 'meeting_follow_up',
  'Pengumuman': 'announcements',
  'Piket Guru': 'teacher_duty',
  'Piket Siswa': 'student_duty',
  'Manajemen Stok Koperasi': 'cooperative_stock',
  'Penjualan Koperasi': 'cooperative_sales',
  'E-Money Koperasi': 'cooperative_emoney',
  'Riwayat Kunjungan UKS': 'health_visits',
  'Rekam Medis Siswa': 'medical_records',
  'Stok Obat UKS': 'medicine_stock',
  'Denah Sekolah': 'school_layout_map',
  'Tabungan Siswa': 'student_savings',
  'Materi Pelajaran': 'learning_materials',
  'Tugas Online': 'online_assignments',
  'Progres Belajar': 'learning_progress',
  'Forum Diskusi': 'discussion_forum',
  'Pustaka Digital': 'digital_library',

  // Sistem Antrian
  'Dashboard Antrian': 'queue_dashboard',
  'Ambil Nomor Antrian': 'take_number',
  'Jenis Layanan': 'service_manager',
  'Manajemen Loket': 'counter_manager',
  'Panel Petugas': 'officer_panel',
  'Display Antrian': 'display_board',
  'Pengaturan Suara': 'sound_settings',

  // Akreditasi
  'Instrumen Akreditasi': 'accreditation_instrument',
  'Upload Bukti Akreditasi': 'accreditation_evidence',
  'Penilaian Akreditasi': 'accreditation_score',
  'Status Akreditasi': 'accreditation_status',

  // MPLS / MPLM
  'Jadwal MPLS': 'mpls_jadwal',
  'Materi MPLS': 'mpls_materi',
  'Kehadiran MPLS': 'mpls_kehadiran',
  'Evaluasi MPLS': 'mpls_evaluasi',
  'Tes IQ': 'iq_test_admin',
};

export default function ProtectedPage({ children, title = "Area Terbatas" }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');

  const { data: settings, isLoading } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    }
  });

  const currentPassword = settings?.password;
  const pageKey = PAGE_KEY_MAP[title];
  const isPageProtected = pageKey && settings?.page_settings?.[pageKey]?.password_protected === true;

  // Check session for this specific page
  useEffect(() => {
    if (pageKey) {
      const unlocked = sessionStorage.getItem(`protected_page_${pageKey}`);
      if (unlocked === 'true') {
        setIsAuthenticated(true);
      }
    }
  }, [pageKey]);

  // Clear authentication when component unmounts (navigating away)
  useEffect(() => {
    return () => {
      if (pageKey) {
        sessionStorage.removeItem(`protected_page_${pageKey}`);
      }
    };
  }, [pageKey]);

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordInput === currentPassword) {
      setIsAuthenticated(true);
      if (pageKey) {
        sessionStorage.setItem(`protected_page_${pageKey}`, 'true');
      }
      toast.success('Akses diberikan');
    } else {
      toast.error('Password salah');
      setPasswordInput('');
    }
  };

  // If not protected, just return children
  if (!isPageProtected) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-6">
        <Card className="w-full max-w-md shadow-2xl border-0">
          <CardContent className="p-12 text-center text-gray-500">
            Memuat...
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-6">
        <Card className="w-full max-w-md shadow-2xl border-0">
          <CardHeader className="text-center pb-2">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Lock className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold">{title}</CardTitle>
            <CardDescription className="text-base mt-2">
              Halaman ini memerlukan autentikasi untuk mengakses
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Masukkan password"
                  className="mt-1"
                  autoFocus
                />
              </div>
              <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800">
                <Shield className="w-4 h-4 mr-2" />
                Masuk
              </Button>
            </form>
            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800">
                  <p className="font-semibold">Akses Terbatas</p>
                  <p className="mt-1">Halaman ini hanya dapat diakses oleh pengguna yang memiliki otorisasi.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}