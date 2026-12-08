import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '../utils';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Lock, Eye, LockKeyhole, Unlock, ArrowLeft, Search } from 'lucide-react';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const PAGES = [
  { name: 'Dashboard', label: 'Dashboard', key: 'dashboard' },
  { name: 'SchoolProfile', label: 'Profil Sekolah', key: 'school_profile' },
  { name: 'VisionMission', label: 'Visi Misi Sekolah', key: 'vision_mission' },
  { name: 'SchoolOrganization', label: 'Struktur Organisasi', key: 'school_organization' },
  { name: 'Teachers', label: 'Data Guru', key: 'teachers' },
  { name: 'Classes', label: 'Data Kelas', key: 'classes' },
  { name: 'Students', label: 'Data Siswa', key: 'students' },
  { name: 'Subjects', label: 'Mata Pelajaran', key: 'subjects' },
  { name: 'Schedule', label: 'Jadwal Pelajaran', key: 'schedule' },
  { name: 'StudentAttendance', label: 'Kehadiran Siswa', key: 'student_attendance' },
  { name: 'TeacherAttendance', label: 'Kehadiran Guru', key: 'teacher_attendance' },
  { name: 'StudentGrades', label: 'Nilai Siswa', key: 'student_grades' },
  { name: 'AcademicCalendar', label: 'Kalender Pendidikan', key: 'academic_calendar' },
  { name: 'Extracurricular', label: 'Ekstrakurikuler', key: 'extracurricular' },
  { name: 'ExtracurricularAttendance', label: 'Kehadiran Ekstrakurikuler', key: 'extracurricular_attendance' },
  { name: 'Cocurricular', label: 'Kokurikuler', key: 'cocurricular' },
  { name: 'CocurricularAttendance', label: 'Kehadiran Kokurikuler', key: 'cocurricular_attendance' },
  { name: 'StudentRegistration', label: 'Pendaftaran Siswa Baru', key: 'student_registration' },
  { name: 'Counseling', label: 'Bimbingan Konseling', key: 'counseling' },
  { name: 'TataTertib', label: 'Tata Tertib Sekolah', key: 'tata_tertib' },
  { name: 'Violations', label: 'Catatan Pelanggaran', key: 'violations' },
  { name: 'StudentTransfer', label: 'Buku Mutasi Siswa', key: 'student_transfer' },
  { name: 'StudentGraduation', label: 'Buku Kelulusan Siswa', key: 'student_graduation' },
  { name: 'StudentAchievement', label: 'Buku Prestasi Siswa', key: 'student_achievement' },
  { name: 'StudentCard', label: 'Kartu Pelajar', key: 'student_card' },
  { name: 'TeacherCard', label: 'Kartu Guru', key: 'teacher_card' },
  { name: 'Facilities', label: 'Data Sarana Prasarana', key: 'facilities' },
  { name: 'Inventory', label: 'Inventaris Barang', key: 'inventory' },
  { name: 'KartuInventarisBarang', label: 'Kartu Inventaris Barang (KIB)', key: 'kartu_inventaris_barang' },
  { name: 'FacilityBorrowing', label: 'Peminjaman Sarana', key: 'facility_borrowing' },
  { name: 'Books', label: 'Manajemen Buku', key: 'books' },
  { name: 'LibraryMembers', label: 'Anggota Perpustakaan', key: 'library_members' },
  { name: 'Borrowings', label: 'Peminjaman Buku', key: 'borrowings' },
  { name: 'BookRequestAdmin', label: 'Permintaan Peminjaman Buku', key: 'book_request_admin' },
  { name: 'Payments', label: 'Pembayaran Siswa', key: 'payments' },
  { name: 'Income', label: 'Pendapatan', key: 'income' },
  { name: 'Expenses', label: 'Pengeluaran', key: 'expenses' },
  { name: 'Balance', label: 'Neraca Keuangan', key: 'balance' },
  { name: 'TeacherHonorarium', label: 'Honorarium Guru', key: 'teacher_honorarium' },
  { name: 'PIP', label: 'Program Indonesia Pintar', key: 'pip' },
  { name: 'BarcodeAttendance', label: 'Absensi Barcode', key: 'barcode_attendance' },
  { name: 'StandaloneBarcodeAttendance', label: 'Absensi Barcode Standalone', key: 'standalone_barcode_attendance' },
  { name: 'Mail', label: 'Surat Menyurat', key: 'mail' },
  { name: 'RPPGenerator', label: 'Generator RPP/Modul Ajar', key: 'rpp_generator' },
  { name: 'QuestionBank', label: 'Bank Soal', key: 'question_bank' },
  { name: 'InteractiveQuiz', label: 'Kuis Interaktif', key: 'interactive_quiz' },
  { name: 'IceBreaking', label: 'Ice Breaking', key: 'ice_breaking' },
  { name: 'TeacherArchive', label: 'Arsip Guru Pintar', key: 'teacher_archive' },
  { name: 'LearningMaterials', label: 'Materi Pelajaran', key: 'learning_materials' },
  { name: 'OnlineAssignments', label: 'Tugas Online', key: 'online_assignments' },
  { name: 'LearningProgress', label: 'Progres Belajar', key: 'learning_progress' },
  { name: 'DiscussionForum', label: 'Forum Diskusi', key: 'discussion_forum' },
  { name: 'DigitalLibrary', label: 'Pustaka Digital', key: 'digital_library' },
  { name: 'DigitalReport', label: 'Rapor Digital', key: 'digital_report' },
  { name: 'GradeLedger', label: 'Leger Nilai', key: 'grade_ledger' },
  { name: 'AdvancedAnalytics', label: 'Analitik & Laporan Lanjutan', key: 'advanced_analytics' },
  { name: 'LibraryDashboard', label: 'Dashboard Perpustakaan', key: 'library_dashboard' },
  { name: 'SchoolLayoutMap', label: 'Denah Sekolah', key: 'school_layout_map' },
  { name: 'StudentSavings', label: 'Tabungan Siswa', key: 'student_savings' },
  { name: 'MedicalRecords', label: 'Rekam Medis Siswa', key: 'medical_records' },
  { name: 'HealthVisits', label: 'Riwayat Kunjungan', key: 'health_visits' },
  { name: 'MedicineStock', label: 'Stok Obat', key: 'medicine_stock' },
  { name: 'CooperativeStock', label: 'Manajemen Stok', key: 'cooperative_stock' },
  { name: 'CooperativeSales', label: 'Penjualan', key: 'cooperative_sales' },
  { name: 'PublicCooperativeSales', label: 'Kasir Koperasi (Standalone)', key: 'public_cooperative_sales' },
  { name: 'CooperativeEMoney', label: 'E-Money', key: 'cooperative_emoney' },
  { name: 'CooperativeFinancialReport', label: 'Laporan Keuangan Koperasi', key: 'cooperative_financial_report' },
  { name: 'CooperativeSimpanan', label: 'Simpanan Koperasi', key: 'cooperative_simpanan' },
  { name: 'CantinStock', label: 'Menu & Stok Kantin', key: 'cantin_stock' },
  { name: 'CantinSales', label: 'Penjualan Kantin', key: 'cantin_sales' },
  { name: 'PublicCantinSales', label: 'Kasir Kantin (Standalone)', key: 'public_cantin_sales' },
  { name: 'CantinFinancialReport', label: 'Laporan Keuangan Kantin', key: 'cantin_financial_report' },
  { name: 'TeacherDuty', label: 'Piket Guru', key: 'teacher_duty' },
  { name: 'StudentDuty', label: 'Piket Siswa', key: 'student_duty' },
  { name: 'MeetingSchedule', label: 'Jadwal Rapat', key: 'meeting_schedule' },
  { name: 'MeetingMinutes', label: 'Notulen', key: 'meeting_minutes' },
  { name: 'MeetingAttendance', label: 'Presensi', key: 'meeting_attendance' },
  { name: 'MeetingFollowUp', label: 'Follow Up', key: 'meeting_follow_up' },
  { name: 'OSIS', label: 'OSIS', key: 'osis' },
  { name: 'ClassOrganization', label: 'Organisasi Kelas', key: 'class_organization' },
  { name: 'ExtracurricularOrganization', label: 'Organisasi Ekskul', key: 'extracurricular_organization' },
  { name: 'Announcements', label: 'Pengumuman', key: 'announcements' },
  { name: 'GraduationAnnouncementAdmin', label: 'Pengumuman Kelulusan', key: 'graduation_announcement_admin' },
  { name: 'StudentPermission', label: 'Perizinan Siswa', key: 'student_permission' },
  { name: 'PublicStudentPermission', label: 'Perizinan Siswa Publik', key: 'public_student_permission' },
  { name: 'CBTExams', label: 'Daftar Ujian CBT', key: 'cbt_exams' },
  { name: 'CBTQuestions', label: 'Bank Soal CBT', key: 'cbt_questions' },
  { name: 'CBTResults', label: 'Hasil Ujian CBT', key: 'cbt_results' },
  { name: 'CBTTakeExam', label: 'Ikuti Ujian CBT', key: 'cbt_take_exam' },
  { name: 'CBTTakeExamStandalone', label: 'Ikuti Ujian Standalone', key: 'cbt_take_exam_standalone' },
  { name: 'ElectionManagement', label: 'Manajemen Pemilihan', key: 'election_management' },
  { name: 'Candidates', label: 'Kandidat', key: 'candidates' },
  { name: 'ViolationDashboard', label: 'Dasbor Pelanggaran', key: 'violation_dashboard' },
  { name: 'StudentPositivePoints', label: 'Poin Prestasi Siswa', key: 'student_positive_points' },
  { name: 'SchoolChat', label: 'School Chat', key: 'school_chat' },
  { name: 'SchoolChatPublic', label: 'School Chat Publik', key: 'school_chat_public' },
  { name: 'PublicSchedule', label: 'Jadwal Pelajaran Publik', key: 'public_schedule' },
  { name: 'TournamentManager', label: 'Turnamen Edukatif', key: 'tournament_manager' },
  { name: 'KahootAdmin', label: 'Kahoot! Live', key: 'kahoot_admin' },
  { name: 'OnlineLearningAttendance', label: 'Absensi Pembelajaran Online', key: 'online_learning_attendance' },
  { name: 'TeachingJournal', label: 'Jurnal Mengajar', key: 'teaching_journal' },
  { name: 'StudentBehavior', label: 'Penilaian Sikap', key: 'student_behavior' },
  { name: 'BannerManager', label: 'Banner & Poster Layar Penuh', key: 'banner_manager' },
  { name: 'ExamNameManagement', label: 'Nama Ujian', key: 'exam_name_management' },
  { name: 'ExamSchedule', label: 'Jadwal Ujian', key: 'exam_schedule' },
  { name: 'ExamParticipants', label: 'Daftar Peserta Ujian', key: 'exam_participants' },
  { name: 'ExamCard', label: 'Kartu Ujian', key: 'exam_card' },
  { name: 'TeacherSupervision', label: 'Supervisi Guru', key: 'teacher_supervision' },
  { name: 'LearningMonitoring', label: 'Monitoring Pembelajaran', key: 'learning_monitoring' },
  { name: 'TeacherPerformanceAssessment', label: 'Penilaian Kinerja Guru', key: 'teacher_performance_assessment' },
  { name: 'TeacherEvaluation', label: 'Evaluasi Kinerja Guru', key: 'teacher_evaluation' },
  { name: 'LibraryOrganization', label: 'Struktur Organisasi Perpustakaan', key: 'library_organization' },
  { name: 'UKSOrganization', label: 'Struktur Organisasi UKS', key: 'uks_organization' },
  { name: 'RKAS', label: 'RKAS', key: 'rkas' },
  { name: 'SuratKeteranganAktif', label: 'Surat Keterangan Aktif', key: 'surat_keterangan_aktif' },
  { name: 'BukuIndukSiswa', label: 'Buku Induk Siswa', key: 'buku_induk_siswa' },
  { name: 'BukuKlapper', label: 'Buku Klapper', key: 'buku_klapper' },
  { name: 'BukuTamu', label: 'Buku Tamu', key: 'buku_tamu' },
  { name: 'BukuKunjunganSiswa', label: 'Buku Kunjungan Siswa', key: 'buku_kunjungan_siswa' },
  { name: 'ArsipIjazah', label: 'Arsip Ijazah', key: 'arsip_ijazah' },
  // Buku Administrasi
  { name: 'BukuAgendaSurat', label: 'Buku Agenda Surat', key: 'buku_agenda_surat' },
  { name: 'BukuNotulenRapat', label: 'Buku Notulen Rapat', key: 'buku_notulen_rapat' },
  { name: 'BukuInventarisKelas', label: 'Buku Inventaris Kelas', key: 'buku_inventaris_kelas' },
  { name: 'BukuDaftarHadir', label: 'Buku Daftar Hadir', key: 'buku_daftar_hadir' },
  { name: 'BukuCatatanBK', label: 'Buku Catatan BK', key: 'buku_catatan_bk' },
  { name: 'BukuPiketGuru', label: 'Buku Piket Guru', key: 'buku_piket_guru' },
  { name: 'BukuSupervisiKelas', label: 'Buku Supervisi Kelas', key: 'buku_supervisi_kelas' },
  { name: 'BukuMutasiGuru', label: 'Buku Mutasi Guru', key: 'buku_mutasi_guru' },
  { name: 'BukuKasUmum', label: 'Buku Kas Umum', key: 'buku_kas_umum' },
  { name: 'BukuDataAset', label: 'Buku Data Aset / BMN', key: 'buku_data_aset' },
  { name: 'BukuIndukGuru', label: 'Buku Induk Guru', key: 'buku_induk_guru' },
  { name: 'DocumentManager', label: 'Berkas & Dokumen', key: 'document_manager' },
  { name: 'PhotoGallery', label: 'Galeri Foto Sekolah', key: 'photo_gallery' },
  { name: 'LJK', label: 'Lembar Jawaban Komputer (LJK)', key: 'ljk' },
  { name: 'BukuAlumni', label: 'Buku Alumni', key: 'buku_alumni' },
  { name: 'ArsipRapor', label: 'Arsip Rapor', key: 'arsip_rapor' },
  { name: 'StudentSpecialNotes', label: 'Catatan Khusus Siswa', key: 'student_special_notes' },
  { name: 'KenaikanKelas', label: 'Kenaikan Kelas', key: 'kenaikan_kelas' },
  { name: 'ProsesKelulusan', label: 'Proses Kelulusan', key: 'proses_kelulusan' },
  { name: 'BelSekolah', label: 'Bel Sekolah', key: 'bel_sekolah' },
  { name: 'LibraryVisitorBook', label: 'Buku Pengunjung Perpustakaan', key: 'library_visitor_book' },
  { name: 'DigitalBookLibrary', label: 'Buku Digital', key: 'digital_book_library' },
  { name: 'DataArchive', label: 'Arsip Data', key: 'data_archive' },
  { name: 'Regions', label: 'Data Wilayah', key: 'regions' },
  { name: 'BackupData', label: 'Backup & Hapus Data', key: 'backup' },

  // Sistem Antrian
  { name: 'QueueDashboard', label: 'Dashboard Antrian', key: 'queue_dashboard' },
  { name: 'TakeNumber', label: 'Ambil Nomor Antrian', key: 'take_number' },
  { name: 'ServiceManager', label: 'Jenis Layanan', key: 'service_manager' },
  { name: 'CounterManager', label: 'Manajemen Loket', key: 'counter_manager' },
  { name: 'OfficerPanel', label: 'Panel Petugas', key: 'officer_panel' },
  { name: 'DisplayBoard', label: 'Display Antrian', key: 'display_board' },
  { name: 'SoundSettings', label: 'Pengaturan Suara', key: 'sound_settings' },

  // Akreditasi
  { name: 'AccreditationInstrument', label: 'Instrumen Akreditasi', key: 'accreditation_instrument' },
  { name: 'AccreditationEvidence', label: 'Upload Bukti Akreditasi', key: 'accreditation_evidence' },
  { name: 'AccreditationScore', label: 'Penilaian Akreditasi', key: 'accreditation_score' },
  { name: 'AccreditationStatus', label: 'Status Akreditasi', key: 'accreditation_status' },

  // PKL & Hubin
  { name: 'PKLPlacement', label: 'Penempatan PKL', key: 'pkl_placement' },
  { name: 'PKLJournal', label: 'Jurnal PKL', key: 'pkl_journal' },
  { name: 'PKLAssessment', label: 'Penilaian PKL', key: 'pkl_assessment' },
  { name: 'PKLReport', label: 'Laporan PKL', key: 'pkl_report' },
  { name: 'Scholarship', label: 'Beasiswa', key: 'scholarship' },
  { name: 'FinanceDocument', label: 'Berkas Keuangan', key: 'finance_document' },
  { name: 'Tahfidz', label: 'Tahfidz Al-Qur\'an', key: 'tahfidz' },

  // MPLS / MPLM
  { name: 'MPLSJadwal', label: 'Jadwal MPLS/MPLM', key: 'mpls_jadwal' },
  { name: 'MPLSMateri', label: 'Materi MPLS/MPLM', key: 'mpls_materi' },
  { name: 'MPLSKehadiran', label: 'Kehadiran MPLS/MPLM', key: 'mpls_kehadiran' },
  { name: 'MPLSEvaluasi', label: 'Evaluasi MPLS/MPLM', key: 'mpls_evaluasi' },
  { name: 'PsychologyTestAdmin', label: 'Tes Psikologi', key: 'psychology_test_admin' },
  { name: 'IQTestAdmin', label: 'Tes IQ', key: 'iq_test_admin' },

  // Komite
  { name: 'KomiteData', label: 'Data Komite', key: 'komite_data' },
  { name: 'KomiteStruktur', label: 'Struktur Komite', key: 'komite_struktur' },
  { name: 'KomiteProgram', label: 'Program Kerja Komite', key: 'komite_program' },
  { name: 'KomiteRapat', label: 'Rapat Komite', key: 'komite_rapat' },
  { name: 'Pengaduan', label: 'Pengaduan', key: 'pengaduan' },
];

export default function PageLockSettings() {
  const queryClient = useQueryClient();
  const { t } = useSchoolTerminology();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: settings, isLoading } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const isSMK = schoolProfile?.jenjang === 'SMK';
  const isMadrasah = schoolProfile?.jenis_sekolah === 'Madrasah';
  const isPKBM = schoolProfile?.jenis_sekolah === 'PKBM';

  const filteredPages = PAGES.filter(p => {
    if (!isSMK && ['pkl_placement', 'pkl_journal', 'pkl_assessment', 'pkl_report'].includes(p.key)) return false;
    if (!isMadrasah && p.key === 'tahfidz') return false;
    if (!isPKBM && p.key === 'regions') return false;
    if (isPKBM && ['mpls_jadwal', 'mpls_materi', 'mpls_kehadiran', 'mpls_evaluasi'].includes(p.key)) return false;
    return true;
  });

  const createSettingsMutation = useMutation({
    mutationFn: (data) => base44.entities.AppSettings.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success('Pengaturan berhasil disimpan');
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.AppSettings.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success('Pengaturan berhasil diperbarui');
    },
  });

  const handleToggleLock = (pageKey) => {
    const currentPageSettings = settings?.page_settings || {};
    const isCurrentlyLocked = currentPageSettings[pageKey]?.view_only || false;
    
    const newPageSettings = {
      ...currentPageSettings,
      [pageKey]: {
        ...currentPageSettings[pageKey],
        view_only: !isCurrentlyLocked
      }
    };

    const data = {
      password: settings?.password || '',
      page_settings: newPageSettings
    };

    if (settings?.id) {
      updateSettingsMutation.mutate({ id: settings.id, data });
    } else {
      createSettingsMutation.mutate(data);
    }
  };

  const isPageLocked = (pageKey) => {
    return settings?.page_settings?.[pageKey]?.view_only || false;
  };

  const handleLockAll = () => {
    const newPageSettings = {};
    filteredPages.forEach(page => {
      newPageSettings[page.key] = {
        view_only: true
      };
    });

    const data = {
      password: settings?.password || '',
      page_settings: newPageSettings
    };

    if (settings?.id) {
      updateSettingsMutation.mutate({ id: settings.id, data });
    } else {
      createSettingsMutation.mutate(data);
    }
  };

  const handleUnlockAll = () => {
    const newPageSettings = {};
    filteredPages.forEach(page => {
      newPageSettings[page.key] = {
        view_only: false
      };
    });

    const data = {
      password: settings?.password || '',
      page_settings: newPageSettings
    };

    if (settings?.id) {
      updateSettingsMutation.mutate({ id: settings.id, data });
    } else {
      createSettingsMutation.mutate(data);
    }
  };

  if (isLoading) {
    return (
      <div>
        <PageHeader title="🔒 Kunci Halaman" description="Kelola mode hanya lihat untuk setiap halaman" />
        <Card>
          <CardContent className="p-12 text-center text-gray-500">
            Memuat pengaturan...
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader 
        title="🔒 Kunci Halaman" 
        description="Aktifkan mode hanya lihat untuk menonaktifkan fitur tambah, edit, dan hapus"
        actions={
          <Link to={createPageUrl('Settings')}>
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Button>
          </Link>
        }
      />

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Aksi Massal</h3>
              <p className="text-sm text-gray-500 mt-1">Kunci atau buka kunci semua halaman sekaligus</p>
            </div>
            <div className="flex gap-3">
              <Button onClick={handleLockAll} variant="outline" className="bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200">
                <LockKeyhole className="w-4 h-4 mr-2" />
                Kunci Semua
              </Button>
              <Button onClick={handleUnlockAll} variant="outline" className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200">
                <Unlock className="w-4 h-4 mr-2" />
                Buka Semua
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Pengaturan Mode Hanya Lihat
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari halaman..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
          <div className="space-y-4">
            {filteredPages.filter(page => page.label.toLowerCase().includes(searchQuery.toLowerCase())).map((page) => {
              const isLocked = isPageLocked(page.key);
              return (
                <div
                  key={page.key}
                  className="flex items-center justify-between p-4 rounded-lg border hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      isLocked ? 'bg-orange-100' : 'bg-gray-100'
                    }`}>
                      {isLocked ? (
                        <Lock className="w-5 h-5 text-orange-600" />
                      ) : (
                        <Eye className="w-5 h-5 text-gray-600" />
                      )}
                    </div>
                    <div>
                      <Label className="text-base font-medium cursor-pointer">
                        {t(page.label)}
                      </Label>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {isLocked ? 'Mode hanya lihat aktif' : 'Semua aksi tersedia'}
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={isLocked}
                    onCheckedChange={() => handleToggleLock(page.key)}
                  />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}