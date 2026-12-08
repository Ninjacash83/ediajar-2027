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
import { Input } from '@/components/ui/input';
import { Lock, Shield, LockKeyhole, Unlock, AlertCircle, ArrowLeft, Globe, KeyRound, Eye, EyeOff, Search } from 'lucide-react';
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
  { name: 'LibraryDashboard', label: 'Dashboard Perpustakaan', key: 'library_dashboard' },
  { name: 'Borrowings', label: 'Peminjaman Buku', key: 'borrowings' },
  { name: 'BookRequestAdmin', label: 'Permintaan Peminjaman Buku', key: 'book_request_admin' },
  { name: 'Payments', label: 'Pembayaran Siswa', key: 'payments' },
  { name: 'Income', label: 'Pendapatan', key: 'income' },
  { name: 'Expenses', label: 'Pengeluaran', key: 'expenses' },
  { name: 'Balance', label: 'Neraca Keuangan', key: 'balance' },
  { name: 'TeacherHonorarium', label: 'Honorarium Guru', key: 'teacher_honorarium' },
  { name: 'PIP', label: 'Program Indonesia Pintar', key: 'pip' },
  { name: 'BarcodeAttendance', label: 'Absensi Barcode', key: 'barcode_attendance' },
  { name: 'Mail', label: 'Surat Menyurat', key: 'mail' },
  { name: 'RPPGenerator', label: 'Generator RPP/Modul Ajar', key: 'rpp_generator' },
  { name: 'QuestionBank', label: 'Bank Soal', key: 'question_bank' },
  { name: 'InteractiveQuiz', label: 'Kuis Interaktif', key: 'interactive_quiz' },
  { name: 'IceBreaking', label: 'Ice Breaking', key: 'ice_breaking' },
  { name: 'TeacherArchive', label: 'Arsip Guru Pintar', key: 'teacher_archive' },
  { name: 'OSIS', label: 'OSIS', key: 'osis' },
  { name: 'ClassOrganization', label: 'Organisasi Kelas', key: 'class_organization' },
  { name: 'ExtracurricularOrganization', label: 'Organisasi Ekskul', key: 'extracurricular_organization' },
  { name: 'MeetingSchedule', label: 'Jadwal Rapat', key: 'meeting_schedule' },
  { name: 'MeetingMinutes', label: 'Notulen Rapat', key: 'meeting_minutes' },
  { name: 'MeetingAttendance', label: 'Presensi Rapat', key: 'meeting_attendance' },
  { name: 'MeetingFollowUp', label: 'Follow Up Rapat', key: 'meeting_follow_up' },
  { name: 'Announcements', label: 'Pengumuman', key: 'announcements' },
  { name: 'GraduationAnnouncementAdmin', label: 'Pengumuman Kelulusan (Admin)', key: 'graduation_announcement_admin' },
  { name: 'GraduationAnnouncementPublic', label: 'Pengumuman Kelulusan (Publik)', key: 'graduation_announcement_public' },
  { name: 'TeacherDuty', label: 'Piket Guru', key: 'teacher_duty' },
  { name: 'StudentDuty', label: 'Piket Siswa', key: 'student_duty' },
  { name: 'CooperativeStock', label: 'Manajemen Stok Koperasi', key: 'cooperative_stock' },
  { name: 'CooperativeSales', label: 'Penjualan Koperasi', key: 'cooperative_sales' },
  { name: 'CooperativeEMoney', label: 'E-Money Koperasi', key: 'cooperative_emoney' },
  { name: 'CooperativeFinancialReport', label: 'Laporan Keuangan Koperasi', key: 'cooperative_financial_report' },
  { name: 'CooperativeSimpanan', label: 'Simpanan Koperasi', key: 'cooperative_simpanan' },
  { name: 'CantinStock', label: 'Menu & Stok Kantin', key: 'cantin_stock' },
  { name: 'CantinSales', label: 'Penjualan Kantin', key: 'cantin_sales' },
  { name: 'PublicCantinSales', label: 'Kasir Kantin (Standalone)', key: 'public_cantin_sales' },
  { name: 'CantinFinancialReport', label: 'Laporan Keuangan Kantin', key: 'cantin_financial_report' },
  { name: 'HealthVisits', label: 'Riwayat Kunjungan UKS', key: 'health_visits' },
  { name: 'MedicalRecords', label: 'Rekam Medis Siswa', key: 'medical_records' },
  { name: 'MedicineStock', label: 'Stok Obat UKS', key: 'medicine_stock' },
  { name: 'SchoolLayoutMap', label: 'Denah Sekolah', key: 'school_layout_map' },
  { name: 'StudentSavings', label: 'Tabungan Siswa', key: 'student_savings' },
  { name: 'LearningMaterials', label: 'Materi Pelajaran', key: 'learning_materials' },
  { name: 'OnlineAssignments', label: 'Tugas Online', key: 'online_assignments' },
  { name: 'LearningProgress', label: 'Progres Belajar', key: 'learning_progress' },
  { name: 'DiscussionForum', label: 'Forum Diskusi', key: 'discussion_forum' },
  { name: 'DigitalLibrary', label: 'Pustaka Digital', key: 'digital_library' },
  { name: 'DigitalReport', label: 'Rapor Digital', key: 'digital_report' },
  { name: 'GradeLedger', label: 'Leger Nilai', key: 'grade_ledger' },
  { name: 'AdvancedAnalytics', label: 'Analitik & Laporan Lanjutan', key: 'advanced_analytics' },
  { name: 'TeacherAnalytics', label: 'Analitik Guru', key: 'teacher_analytics' },
  { name: 'BackupData', label: 'Backup & Hapus Data', key: 'backup' },
  { name: 'StudentPermission', label: 'Perizinan Siswa', key: 'student_permission' },
  { name: 'ElectionManagement', label: 'Manajemen Pemilihan', key: 'election_management' },
  { name: 'Candidates', label: 'Kandidat', key: 'candidates' },
  { name: 'Voting', label: 'Voting', key: 'voting' },
  { name: 'VotingResults', label: 'Hasil Suara', key: 'voting_results' },
  { name: 'PublicVotingResults', label: 'Hasil Suara Publik', key: 'public_voting_results' },
  { name: 'CBTExams', label: 'Daftar Ujian CBT', key: 'cbt_exams' },
  { name: 'CBTQuestions', label: 'Bank Soal CBT', key: 'cbt_questions' },
  { name: 'CBTResults', label: 'Hasil Ujian CBT', key: 'cbt_results' },
  { name: 'CBTViolations', label: 'Pelanggaran Ujian CBT', key: 'cbt_violations' },
  { name: 'ViolationDashboard', label: 'Dasbor Pelanggaran', key: 'violation_dashboard' },
  { name: 'StudentPositivePoints', label: 'Poin Prestasi Siswa', key: 'student_positive_points' },
  { name: 'Settings', label: 'Pengaturan', key: 'settings' },
  { name: 'StandaloneBarcodeAttendance', label: 'Absensi Barcode Standalone', key: 'standalone_barcode_attendance' },
  { name: 'PublicCooperativeSales', label: 'Kasir Koperasi (Standalone)', key: 'public_cooperative_sales' },
  { name: 'StandaloneDashboard', label: 'Dashboard Standalone', key: 'standalone_dashboard' },
  { name: 'VotingStandalone', label: 'Voting Standalone', key: 'voting_standalone' },
  { name: 'CBTTakeExamStandalone', label: 'Ikuti Ujian Standalone', key: 'cbt_take_exam_standalone' },
  { name: 'PublicAnnouncements', label: 'Pengumuman Publik', key: 'public_announcements' },
  { name: 'PublicPPDB', label: 'PPDB Publik', key: 'public_ppdb' },
  { name: 'PublicDigitalReport', label: 'Rapor Digital Publik', key: 'public_digital_report' },
  { name: 'PublicGradeLedger', label: 'Leger Nilai Publik', key: 'public_grade_ledger' },
  { name: 'PublicStudentPermission', label: 'Perizinan Siswa Publik', key: 'public_student_permission' },
  { name: 'StudentReport', label: 'Laporan Kemajuan Siswa', key: 'student_report' },
  { name: 'StudentReportStandalone', label: 'Laporan Kemajuan Siswa (Standalone)', key: 'student_report_standalone' },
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
  { name: 'BukuLegerNilai', label: 'Buku Leger Nilai', key: 'buku_leger_nilai' },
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
  { name: 'BOPAnalysis', label: 'Analisis BOP', key: 'bop_analysis' },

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

export default function PagePasswordProtection() {
  const queryClient = useQueryClient();
  const { t } = useSchoolTerminology();
  const [searchQuery, setSearchQuery] = useState('');
  const [showPasswords, setShowPasswords] = useState({});
  const [individualPasswords, setIndividualPasswords] = useState({});
  const [globalPassword, setGlobalPassword] = useState('');
  const [showGlobalPassword, setShowGlobalPassword] = useState(false);
  const [passwordMode, setPasswordMode] = useState('global'); // 'global' | 'individual'

  const { data: settings, isLoading } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
    onSuccess: (data) => {
      if (data) {
        setGlobalPassword(data.password || '');
        setIndividualPasswords(data.page_passwords || {});
        if (data.page_passwords && Object.keys(data.page_passwords).length > 0) {
          setPasswordMode('individual');
        }
      }
    }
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
    if (!isPKBM && ['regions', 'bop_analysis'].includes(p.key)) return false;
    if (isPKBM && ['mpls_jadwal', 'mpls_materi', 'mpls_kehadiran', 'mpls_evaluasi'].includes(p.key)) return false;
    return true;
  });

  const updateSettings = useMutation({
    mutationFn: (data) => {
      if (settings?.id) {
        return base44.entities.AppSettings.update(settings.id, data);
      } else {
        return base44.entities.AppSettings.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success('Pengaturan berhasil disimpan');
    },
  });

  const hasGlobalPassword = !!settings?.password;

  const getEffectivePassword = (pageKey) => {
    if (passwordMode === 'individual') {
      return individualPasswords[pageKey] || settings?.page_passwords?.[pageKey] || '';
    }
    return settings?.password || globalPassword;
  };

  const hasPasswordForPage = (pageKey) => {
    if (passwordMode === 'individual') {
      const pw = individualPasswords[pageKey] ?? settings?.page_passwords?.[pageKey] ?? '';
      return !!pw;
    }
    return hasGlobalPassword || !!globalPassword;
  };

  const handleToggleProtection = (pageKey) => {
    if (!hasPasswordForPage(pageKey)) {
      toast.error(passwordMode === 'individual'
        ? 'Masukkan password individual untuk halaman ini terlebih dahulu'
        : 'Buat password global terlebih dahulu'
      );
      return;
    }

    const currentPageSettings = settings?.page_settings || {};
    const isCurrentlyProtected = currentPageSettings[pageKey]?.password_protected || false;

    const newPageSettings = {
      ...currentPageSettings,
      [pageKey]: {
        ...currentPageSettings[pageKey],
        password_protected: !isCurrentlyProtected
      }
    };

    updateSettings.mutate({
      password: passwordMode === 'global' ? (globalPassword || settings?.password || '') : (settings?.password || ''),
      // Saat mode global, kosongkan page_passwords agar hanya password global yang dipakai
      page_passwords: passwordMode === 'individual' ? { ...settings?.page_passwords, ...individualPasswords } : {},
      page_settings: newPageSettings
    });
  };

  const isPageProtected = (pageKey) => {
    return settings?.page_settings?.[pageKey]?.password_protected || false;
  };

  const handleProtectAll = () => {
    const newPageSettings = {};
    const validPages = filteredPages.filter(p => hasPasswordForPage(p.key));
    if (validPages.length === 0) {
      toast.error(passwordMode === 'individual' ? 'Belum ada halaman yang memiliki password individual' : 'Buat password global terlebih dahulu');
      return;
    }
    filteredPages.forEach(page => {
      newPageSettings[page.key] = {
        ...settings?.page_settings?.[page.key],
        password_protected: hasPasswordForPage(page.key) ? true : false
      };
    });
    updateSettings.mutate({
      password: passwordMode === 'global' ? (globalPassword || settings?.password || '') : (settings?.password || ''),
      page_passwords: passwordMode === 'individual' ? { ...settings?.page_passwords, ...individualPasswords } : {},
      page_settings: newPageSettings
    });
  };

  const handleUnprotectAll = () => {
    const newPageSettings = {};
    filteredPages.forEach(page => {
      newPageSettings[page.key] = {
        ...settings?.page_settings?.[page.key],
        password_protected: false
      };
    });
    updateSettings.mutate({
      password: settings?.password || '',
      page_passwords: settings?.page_passwords || {},
      page_settings: newPageSettings
    });
  };

  const handleSaveGlobalPassword = () => {
    if (!globalPassword) {
      toast.error('Masukkan password terlebih dahulu');
      return;
    }
    updateSettings.mutate({
      password: globalPassword,
      page_passwords: settings?.page_passwords || {},
      page_settings: settings?.page_settings || {}
    });
  };

  const handleSaveIndividualPassword = (pageKey) => {
    const pw = individualPasswords[pageKey] || '';
    if (!pw) {
      toast.error('Masukkan password untuk halaman ini');
      return;
    }
    const newPagePasswords = { ...settings?.page_passwords, ...individualPasswords, [pageKey]: pw };
    updateSettings.mutate({
      password: settings?.password || '',
      page_passwords: newPagePasswords,
      page_settings: settings?.page_settings || {}
    });
  };

  const toggleShowPassword = (key) => {
    setShowPasswords(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (isLoading) {
    return (
      <div>
        <PageHeader title="🛡️ Proteksi Halaman" description="Lindungi halaman dengan password" />
        <Card><CardContent className="p-12 text-center text-gray-500">Memuat pengaturan...</CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="🛡️ Proteksi Halaman"
        description="Lindungi halaman dengan password untuk keamanan ekstra"
        actions={
          <Link to={createPageUrl('Settings')}>
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Button>
          </Link>
        }
      />

      {/* Mode Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="w-5 h-5" />
            Mode Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => setPasswordMode('global')}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                passwordMode === 'global'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-200'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <Globe className={`w-6 h-6 ${passwordMode === 'global' ? 'text-blue-600' : 'text-gray-400'}`} />
                <span className="font-semibold">Password Global</span>
                {passwordMode === 'global' && <span className="ml-auto text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Aktif</span>}
              </div>
              <p className="text-sm text-gray-500">Satu password yang sama digunakan untuk semua halaman yang diproteksi.</p>
              {passwordMode === 'global' && (
                <div className="mt-3 flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      type={showGlobalPassword ? 'text' : 'password'}
                      placeholder="Masukkan password global..."
                      value={globalPassword}
                      onChange={(e) => setGlobalPassword(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleSaveGlobalPassword(); }}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setShowGlobalPassword(v => !v); }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showGlobalPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <Button onClick={(e) => { e.stopPropagation(); handleSaveGlobalPassword(); }} size="sm">Simpan</Button>
                </div>
              )}
              {passwordMode === 'global' && settings?.password && (
                <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                  <Shield className="w-3 h-3" /> Password global sudah diatur
                </p>
              )}
            </button>

            <button
              onClick={() => setPasswordMode('individual')}
              className={`p-4 rounded-xl border-2 text-left transition-all ${
                passwordMode === 'individual'
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 hover:border-purple-200'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <LockKeyhole className={`w-6 h-6 ${passwordMode === 'individual' ? 'text-purple-600' : 'text-gray-400'}`} />
                <span className="font-semibold">Password Individual</span>
                {passwordMode === 'individual' && <span className="ml-auto text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">Aktif</span>}
              </div>
              <p className="text-sm text-gray-500">Setiap halaman dapat memiliki password yang berbeda-beda.</p>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Aksi Massal</h3>
              <p className="text-sm text-gray-500 mt-1">Proteksi atau buka proteksi semua halaman sekaligus</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleProtectAll}
                variant="outline"
                className="bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200"
              >
                <LockKeyhole className="w-4 h-4 mr-2" />
                Proteksi Semua
              </Button>
              <Button
                onClick={handleUnprotectAll}
                variant="outline"
                className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
              >
                <Unlock className="w-4 h-4 mr-2" />
                Buka Semua
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pages List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Pengaturan Proteksi per Halaman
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
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
            />
          </div>
          <div className="space-y-3">
            {filteredPages.filter(page => page.label.toLowerCase().includes(searchQuery.toLowerCase())).map((page) => {
              const isProtected = isPageProtected(page.key);
              const savedIndividualPw = settings?.page_passwords?.[page.key] || '';
              const localPw = individualPasswords[page.key] ?? savedIndividualPw;
              const hasIndividualPw = !!savedIndividualPw;

              return (
                <div
                  key={page.key}
                  className={`p-4 rounded-lg border transition-colors ${
                    isProtected ? 'border-purple-200 bg-purple-50/30' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                        isProtected ? 'bg-purple-100' : 'bg-gray-100'
                      }`}>
                        {isProtected
                          ? <Lock className="w-4 h-4 text-purple-600" />
                          : <Shield className="w-4 h-4 text-gray-400" />
                        }
                      </div>
                      <div>
                        <Label className="text-sm font-medium cursor-pointer">{t(page.label)}</Label>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {isProtected
                            ? (passwordMode === 'individual' && hasIndividualPw
                                ? 'Dilindungi password individual'
                                : 'Dilindungi password global')
                            : 'Akses bebas'}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={isProtected}
                      onCheckedChange={() => handleToggleProtection(page.key)}
                      disabled={passwordMode === 'individual' && !hasIndividualPw && !individualPasswords[page.key]}
                    />
                  </div>

                  {/* Individual password input */}
                  {passwordMode === 'individual' && (
                    <div className="mt-3 flex gap-2 items-center">
                      <div className="relative flex-1">
                        <Input
                          type={showPasswords[page.key] ? 'text' : 'password'}
                          placeholder={hasIndividualPw ? '••••••••' : 'Masukkan password individual...'}
                          value={localPw}
                          onChange={(e) => setIndividualPasswords(prev => ({ ...prev, [page.key]: e.target.value }))}
                          className="text-sm pr-9"
                        />
                        <button
                          type="button"
                          onClick={() => toggleShowPassword(page.key)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPasswords[page.key] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => handleSaveIndividualPassword(page.key)}>
                        Simpan
                      </Button>
                      {hasIndividualPw && (
                        <span className="text-xs text-green-600 flex items-center gap-1 whitespace-nowrap">
                          <Shield className="w-3 h-3" /> Tersimpan
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}