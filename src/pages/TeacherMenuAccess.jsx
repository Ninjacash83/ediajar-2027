import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ProtectedPage from '@/components/ProtectedPage';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ChevronDown, ChevronUp, Save, Search, User, CheckSquare, Square, RotateCcw, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

// Daftar menu yang sama persis dengan layout.jsx
const ALL_MENUS = [
  { label: 'Dashboard', page: 'Dashboard' },
  { label: 'Profil Sekolah', page: 'SchoolProfile' },
  { label: 'Visi Misi Sekolah', page: 'VisionMission' },
  { label: 'Struktur Organisasi', page: 'SchoolOrganization' },
  { label: 'Data Guru', page: 'Teachers', group: 'Data Master' },
  { label: 'Data Kelas', page: 'Classes', group: 'Data Master' },
  { label: 'Data Siswa', page: 'Students', group: 'Data Master' },
  { label: 'Mata Pelajaran', page: 'Subjects', group: 'Data Master' },
  { label: 'Data Wilayah', page: 'Regions', group: 'Data Master' },
  { label: 'Analisis BOP', page: 'BOPAnalysis', group: 'Data Master' },
  { label: 'Jadwal Pelajaran', page: 'Schedule', group: 'Akademik' },
  { label: 'Kehadiran Siswa', page: 'StudentAttendance', group: 'Akademik' },
  { label: 'Absensi Barcode', page: 'BarcodeAttendance', group: 'Akademik' },
  { label: 'Kehadiran Guru', page: 'TeacherAttendance', group: 'Akademik' },
  { label: 'Nilai Siswa', page: 'StudentGrades', group: 'Akademik' },
  { label: 'Katrol Nilai', page: 'KatrolNilai', group: 'Akademik' },
  { label: 'Rapor Digital', page: 'DigitalReport', group: 'Akademik' },
  { label: 'Leger Nilai', page: 'GradeLedger', group: 'Akademik' },
  { label: 'Penilaian Sikap', page: 'StudentBehavior', group: 'Akademik' },
  { label: 'Analitik & Laporan Lanjutan', page: 'AdvancedAnalytics', group: 'Akademik' },
  { label: 'Analitik Guru', page: 'TeacherAnalytics', group: 'Akademik' },
  { label: 'Kalender Pendidikan', page: 'AcademicCalendar', group: 'Akademik' },
  { label: 'Ekstrakurikuler', page: 'Extracurricular', group: 'Ekskul & Kokurikuler' },
  { label: 'Kehadiran Ekstrakurikuler', page: 'ExtracurricularAttendance', group: 'Ekskul & Kokurikuler' },
  { label: 'Kokurikuler', page: 'Cocurricular', group: 'Ekskul & Kokurikuler' },
  { label: 'Kehadiran Kokurikuler', page: 'CocurricularAttendance', group: 'Ekskul & Kokurikuler' },
  { label: 'Generator RPP/Modul Ajar', page: 'RPPGenerator', group: 'Guru Pintar' },
  { label: 'Bank Soal', page: 'QuestionBank', group: 'Guru Pintar' },
  { label: 'Kuis Interaktif', page: 'InteractiveQuiz', group: 'Guru Pintar' },
  { label: 'Ice Breaking', page: 'IceBreaking', group: 'Guru Pintar' },
  { label: 'Jurnal Mengajar', page: 'TeachingJournal', group: 'Guru Pintar' },
  { label: 'Kartu Guru', page: 'TeacherCard', group: 'Guru Pintar' },
  { label: 'Arsip', page: 'TeacherArchive', group: 'Guru Pintar' },
  { label: 'Materi Pelajaran', page: 'LearningMaterials', group: 'E-Learning' },
  { label: 'Tugas Online', page: 'OnlineAssignments', group: 'E-Learning' },
  { label: 'Absensi Online', page: 'OnlineLearningAttendance', group: 'E-Learning' },
  { label: 'Progres Belajar', page: 'LearningProgress', group: 'E-Learning' },
  { label: 'Forum Diskusi', page: 'DiscussionForum', group: 'E-Learning' },
  { label: 'Pustaka Digital', page: 'DigitalLibrary', group: 'E-Learning' },
  { label: 'Nama Ujian', page: 'ExamNameManagement', group: 'Manajemen Ujian' },
  { label: 'Jadwal Ujian', page: 'ExamSchedule', group: 'Manajemen Ujian' },
  { label: 'Daftar Peserta Ujian', page: 'ExamParticipants', group: 'Manajemen Ujian' },
  { label: 'Kartu Ujian', page: 'ExamCard', group: 'Manajemen Ujian' },
  { label: 'Lembar Jawaban (LJK)', page: 'LJK', group: 'Manajemen Ujian' },
  { label: 'Daftar Ujian CBT', page: 'CBTExams', group: 'Ujian CBT' },
  { label: 'Bank Soal CBT', page: 'CBTQuestions', group: 'Ujian CBT' },
  { label: 'Hasil Ujian CBT', page: 'CBTResults', group: 'Ujian CBT' },
  { label: 'Pelanggaran Ujian', page: 'CBTViolations', group: 'Ujian CBT' },
  { label: 'Ikuti Ujian', page: 'CBTTakeExam', group: 'Ujian CBT' },
  { label: 'Pendaftaran Siswa Baru', page: 'StudentRegistration', group: 'Kesiswaan' },
  { label: 'Perizinan Siswa', page: 'StudentPermission', group: 'Kesiswaan' },
  { label: 'Bimbingan Konseling', page: 'Counseling', group: 'Kesiswaan' },
  { label: 'Tata Tertib Sekolah', page: 'TataTertib', group: 'Kesiswaan' },
  { label: 'Catatan Pelanggaran', page: 'Violations', group: 'Kesiswaan' },
  { label: 'Dasbor Pelanggaran', page: 'ViolationDashboard', group: 'Kesiswaan' },
  { label: 'Poin Prestasi Siswa', page: 'StudentPositivePoints', group: 'Kesiswaan' },
  { label: 'Kartu Pelajar', page: 'StudentCard', group: 'Kesiswaan' },
  { label: 'Pengumuman Kelulusan', page: 'GraduationAnnouncementAdmin', group: 'Kesiswaan' },
  { label: 'Laporan Kemajuan Siswa', page: 'StudentReport', group: 'Kesiswaan' },
  { label: 'Catatan Khusus Siswa', page: 'StudentSpecialNotes', group: 'Kesiswaan' },
  { label: 'Kenaikan Kelas', page: 'KenaikanKelas', group: 'Kesiswaan' },
  { label: 'Proses Kelulusan', page: 'ProsesKelulusan', group: 'Kesiswaan' },
  { label: 'Beasiswa', page: 'Scholarship', group: 'Kesiswaan' },
  { label: 'Tes Psikologi', page: 'PsychologyTestAdmin', group: 'Kesiswaan' },
  { label: 'Tes IQ', page: 'IQTestAdmin', group: 'Kesiswaan' },
  { label: 'Tahfidz Al-Qur\'an', page: 'Tahfidz', group: 'Kesiswaan' },
  { label: 'Data Komite', page: 'KomiteData', group: 'Komite' },
  { label: 'Struktur Komite', page: 'KomiteStruktur', group: 'Komite' },
  { label: 'Program Kerja Komite', page: 'KomiteProgram', group: 'Komite' },
  { label: 'Rapat Komite', page: 'KomiteRapat', group: 'Komite' },
  { label: 'Jadwal MPLS/MPLM', page: 'MPLSJadwal', group: 'MPLS / MPLM' },
  { label: 'Materi MPLS/MPLM', page: 'MPLSMateri', group: 'MPLS / MPLM' },
  { label: 'Kehadiran MPLS/MPLM', page: 'MPLSKehadiran', group: 'MPLS / MPLM' },
  { label: 'Evaluasi MPLS/MPLM', page: 'MPLSEvaluasi', group: 'MPLS / MPLM' },
  { label: 'Supervisi Guru', page: 'TeacherSupervision', group: 'Monitoring & Supervisi' },
  { label: 'Monitoring Pembelajaran', page: 'LearningMonitoring', group: 'Monitoring & Supervisi' },
  { label: 'Penilaian Kinerja Guru', page: 'TeacherPerformanceAssessment', group: 'Monitoring & Supervisi' },
  { label: 'Evaluasi Kinerja Guru', page: 'TeacherEvaluation', group: 'Monitoring & Supervisi' },
  { label: 'Penempatan PKL', page: 'PKLPlacement', group: 'PKL & Hubin' },
  { label: 'Jurnal PKL', page: 'PKLJournal', group: 'PKL & Hubin' },
  { label: 'Penilaian PKL', page: 'PKLAssessment', group: 'PKL & Hubin' },
  { label: 'Laporan PKL', page: 'PKLReport', group: 'PKL & Hubin' },
  { label: 'Data Sarana Prasarana', page: 'Facilities', group: 'Sarana Prasarana' },
  { label: 'Inventaris Barang', page: 'Inventory', group: 'Sarana Prasarana' },
  { label: 'Kartu Inventaris Barang (KIB)', page: 'KartuInventarisBarang', group: 'Sarana Prasarana' },
  { label: 'Peminjaman Sarpras', page: 'FacilityBorrowing', group: 'Sarana Prasarana' },
  { label: 'Denah Sekolah', page: 'SchoolLayoutMap', group: 'Sarana Prasarana' },
  { label: 'Dashboard Perpustakaan', page: 'LibraryDashboard', group: 'Perpustakaan' },
  { label: 'Struktur Organisasi Perpustakaan', page: 'LibraryOrganization', group: 'Perpustakaan' },
  { label: 'Manajemen Buku', page: 'Books', group: 'Perpustakaan' },
  { label: 'Anggota Perpustakaan', page: 'LibraryMembers', group: 'Perpustakaan' },
  { label: 'Peminjaman Buku', page: 'Borrowings', group: 'Perpustakaan' },
  { label: 'Permintaan Peminjaman Buku', page: 'BookRequestAdmin', group: 'Perpustakaan' },
  { label: 'Buku Pengunjung', page: 'LibraryVisitorBook', group: 'Perpustakaan' },
  { label: 'Buku Digital', page: 'DigitalBookLibrary', group: 'Perpustakaan' },
  { label: 'Cetak Perlengkapan Buku', page: 'LibraryLabelPrint', group: 'Perpustakaan' },
  { label: 'Kode DDC', page: 'DDCClassification', group: 'Perpustakaan' },
  { label: 'Pembayaran Siswa', page: 'Payments', group: 'Keuangan' },
  { label: 'Tabungan Siswa', page: 'StudentSavings', group: 'Keuangan' },
  { label: 'RKAS', page: 'RKAS', group: 'Keuangan' },
  { label: 'Pendapatan', page: 'Income', group: 'Keuangan' },
  { label: 'Pengeluaran', page: 'Expenses', group: 'Keuangan' },
  { label: 'Neraca Keuangan', page: 'Balance', group: 'Keuangan' },
  { label: 'Honorarium Guru', page: 'TeacherHonorarium', group: 'Keuangan' },
  { label: 'Program Indonesia Pintar', page: 'PIP', group: 'Keuangan' },
  { label: 'Buku Kas Umum', page: 'BukuKasUmum', group: 'Keuangan' },
  { label: 'Struktur Organisasi UKS', page: 'UKSOrganization', group: 'UKS' },
  { label: 'Rekam Medis Siswa', page: 'MedicalRecords', group: 'UKS' },
  { label: 'Riwayat Kunjungan', page: 'HealthVisits', group: 'UKS' },
  { label: 'Stok Obat', page: 'MedicineStock', group: 'UKS' },
  { label: 'Manajemen Stok Koperasi', page: 'CooperativeStock', group: 'Koperasi' },
  { label: 'Penjualan Koperasi', page: 'CooperativeSales', group: 'Koperasi' },
  { label: 'Simpanan Koperasi', page: 'CooperativeSimpanan', group: 'Koperasi' },
  { label: 'E-Money', page: 'CooperativeEMoney', group: 'Keuangan' },
  { label: 'Laporan Keuangan Koperasi', page: 'CooperativeFinancialReport', group: 'Koperasi' },
  { label: 'Instrumen Akreditasi', page: 'AccreditationInstrument', group: 'Akreditasi Sekolah' },
  { label: 'Upload Bukti Akreditasi', page: 'AccreditationEvidence', group: 'Akreditasi Sekolah' },
  { label: 'Penilaian Akreditasi', page: 'AccreditationScore', group: 'Akreditasi Sekolah' },
  { label: 'Status Akreditasi', page: 'AccreditationStatus', group: 'Akreditasi Sekolah' },
  { label: 'Menu & Stok Kantin', page: 'CantinStock', group: 'Kantin Sekolah' },
  { label: 'Penjualan Kantin', page: 'CantinSales', group: 'Kantin Sekolah' },
  { label: 'Laporan Keuangan Kantin', page: 'CantinFinancialReport', group: 'Kantin Sekolah' },
  { label: 'Piket Guru', page: 'TeacherDuty', group: 'Jadwal Piket' },
  { label: 'Piket Siswa', page: 'StudentDuty', group: 'Jadwal Piket' },
  { label: 'Jadwal Rapat', page: 'MeetingSchedule', group: 'Manajemen Rapat' },
  { label: 'Notulen Rapat', page: 'MeetingMinutes', group: 'Manajemen Rapat' },
  { label: 'Presensi Rapat', page: 'MeetingAttendance', group: 'Manajemen Rapat' },
  { label: 'Follow Up Rapat', page: 'MeetingFollowUp', group: 'Manajemen Rapat' },
  { label: 'OSIS', page: 'OSIS', group: 'Organisasi Siswa' },
  { label: 'Organisasi Kelas', page: 'ClassOrganization', group: 'Organisasi Siswa' },
  { label: 'Organisasi Ekskul', page: 'ExtracurricularOrganization', group: 'Organisasi Siswa' },
  { label: 'Manajemen Pemilihan', page: 'ElectionManagement', group: 'Pemilihan Umum' },
  { label: 'Kandidat', page: 'Candidates', group: 'Pemilihan Umum' },
  { label: 'Voting', page: 'Voting', group: 'Pemilihan Umum' },
  { label: 'Hasil Suara', page: 'VotingResults', group: 'Pemilihan Umum' },
  { label: 'Buku Agenda Surat', page: 'BukuAgendaSurat', group: 'Buku Administrasi' },
  { label: 'Buku Notulen Rapat', page: 'BukuNotulenRapat', group: 'Buku Administrasi' },
  { label: 'Buku Inventaris Kelas', page: 'BukuInventarisKelas', group: 'Buku Administrasi' },
  { label: 'Buku Daftar Hadir', page: 'BukuDaftarHadir', group: 'Buku Administrasi' },
  { label: 'Buku Catatan BK', page: 'BukuCatatanBK', group: 'Buku Administrasi' },
  { label: 'Buku Piket Guru', page: 'BukuPiketGuru', group: 'Buku Administrasi' },
  { label: 'Buku Supervisi Kelas', page: 'BukuSupervisiKelas', group: 'Buku Administrasi' },
  { label: 'Buku Mutasi Guru', page: 'BukuMutasiGuru', group: 'Buku Administrasi' },
  { label: 'Buku Data Aset / BMN', page: 'BukuDataAset', group: 'Buku Administrasi' },
  { label: 'Buku Induk Guru', page: 'BukuIndukGuru', group: 'Buku Administrasi' },
  { label: 'Buku Mutasi Siswa', page: 'StudentTransfer', group: 'Buku Administrasi' },
  { label: 'Buku Kelulusan Siswa', page: 'StudentGraduation', group: 'Buku Administrasi' },
  { label: 'Buku Prestasi Siswa', page: 'StudentAchievement', group: 'Buku Administrasi' },
  { label: 'Buku Leger Nilai', page: 'BukuLegerNilai', group: 'Buku Administrasi' },
  { label: 'Buku Induk Siswa', page: 'BukuIndukSiswa', group: 'Buku Administrasi' },
  { label: 'Buku Klapper', page: 'BukuKlapper', group: 'Buku Administrasi' },
  { label: 'Buku Tamu', page: 'BukuTamu', group: 'Buku Administrasi' },
  { label: 'Buku Kunjungan Siswa', page: 'BukuKunjunganSiswa', group: 'Buku Administrasi' },
  { label: 'Buku Alumni', page: 'BukuAlumni', group: 'Buku Administrasi' },
  { label: 'Arsip Ijazah', page: 'ArsipIjazah', group: 'Buku Administrasi' },
  { label: 'Arsip Rapor', page: 'ArsipRapor', group: 'Buku Administrasi' },
  { label: 'Matematika Cepat', page: 'GameMathSpeed', group: 'Game Edukatif' },
  { label: 'Teka-teki Sains', page: 'GameSciencePuzzle', group: 'Game Edukatif' },
  { label: 'Kuis Sejarah', page: 'GameHistoryTrivia', group: 'Game Edukatif' },
  { label: 'Spelling Inggris', page: 'GameEnglishSpelling', group: 'Game Edukatif' },
  { label: 'Grammar Master', page: 'GameGrammarMaster', group: 'Game Edukatif' },
  { label: 'Geografi & Bendera', page: 'GameGeography', group: 'Game Edukatif' },
  { label: 'Rantai Kata', page: 'GameWordChain', group: 'Game Edukatif' },
  { label: 'Tebak Kata', page: 'GameGuessWord', group: 'Game Edukatif' },
  { label: 'Kuis Umum', page: 'GameGeneralKnowledge', group: 'Game Edukatif' },
  { label: 'Kuis Millionaire', page: 'GameMillionaire', group: 'Game Edukatif' },
  { label: 'Ular Tangga Edukatif', page: 'GameUlarTangga', group: 'Game Edukatif' },
  { label: 'Petualangan Pengetahuan', page: 'GameKnowledgeAdventure', group: 'Game Edukatif' },
  { label: 'Taman Memori Edukasi', page: 'GameMemoryGarden', group: 'Game Edukatif' },
  { label: 'Susun Balok Pintar', page: 'GameSmartBlocks', group: 'Game Edukatif' },
  { label: 'Permainan Mencocokkan', page: 'GameMatching', group: 'Game Edukatif' },
  { label: 'Teka-Teki Cari Kata', page: 'GameWordSearch', group: 'Game Edukatif' },
  { label: 'Kuis Benar/Salah', page: 'GameTrueFalse', group: 'Game Edukatif' },
  { label: 'Menyusun Kalimat', page: 'GameSentenceScramble', group: 'Game Edukatif' },
  { label: 'Kuis Agama', page: 'GameReligionQuiz', group: 'Game Edukatif' },
  { label: "Kuis Al-Qur'an", page: 'GameQuranQuiz', group: 'Game Edukatif' },
  { label: 'Spin Wheel', page: 'SpinWheel', group: 'Alat Pembelajaran' },
  { label: 'Duck Race', page: 'DuckRace', group: 'Alat Pembelajaran' },
  { label: 'Pengacak Siswa', page: 'StudentRandomizer', group: 'Alat Pembelajaran' },
  { label: 'Pilih Pasangan Random', page: 'RandomPairing', group: 'Alat Pembelajaran' },
  { label: 'Flashcard Interaktif', page: 'Flashcard', group: 'Alat Pembelajaran' },
  { label: 'Teka-Teki Kata', page: 'WordPuzzle', group: 'Alat Pembelajaran' },
  { label: 'Pomodoro Timer', page: 'PomodoroTimer', group: 'Alat Pembelajaran' },
  { label: 'Alat Peraga 3D', page: 'Virtual3D', group: 'Alat Pembelajaran' },
  { label: 'Kalkulator', page: 'Calculator', group: 'Alat Pembelajaran' },
  { label: 'Konversi', page: 'UnitConverter', group: 'Alat Pembelajaran' },
  { label: 'Papan Tulis', page: 'Whiteboard', group: 'Alat Pembelajaran' },
  { label: 'Timer & Stopwatch', page: 'TimerStopwatch', group: 'Alat Pembelajaran' },
  { label: 'Polling System', page: 'PollingSystem', group: 'Alat Pembelajaran' },
  { label: 'Mind Mapping', page: 'MindMapping', group: 'Alat Pembelajaran' },
  { label: 'Peta Interaktif', page: 'InteractiveMap', group: 'Alat Pembelajaran' },
  { label: 'Virtual Lab', page: 'VirtualLab', group: 'Alat Pembelajaran' },
  { label: 'Kimia Virtual', page: 'SimKimiaVirtual', group: 'Alat Pembelajaran' },
  { label: 'Tata Surya 3D', page: 'SimTataSurya', group: 'Alat Pembelajaran' },
  { label: 'Simulasi Gerhana', page: 'SimGerhana', group: 'Alat Pembelajaran' },
  { label: 'Petualangan Sejarah', page: 'SimSejarahIndonesia', group: 'Alat Pembelajaran' },
  { label: 'Turnamen Edukatif', page: 'TournamentManager' },
  { label: 'Kahoot! Live', page: 'KahootAdmin' },
  { label: 'School Chat', page: 'SchoolChat' },
  { label: 'Pengaduan', page: 'Pengaduan' },
  { label: 'Surat Menyurat', page: 'Mail' },
  { label: 'Pengumuman', page: 'Announcements' },
  { label: 'Banner', page: 'BannerManager' },
  { label: 'Berkas & Dokumen', page: 'DocumentManager' },
  { label: 'Galeri Foto Sekolah', page: 'PhotoGallery' },
  { label: 'Bel Sekolah', page: 'BelSekolah' },
  { label: 'Backup & Hapus Data', page: 'BackupData' },
  { label: 'Arsip Data', page: 'DataArchive' },
  { label: 'Pengaturan', page: 'Settings' },
];

// Kelompokkan menu berdasarkan group
const getGrouped = (menus) => {
  const groups = {};
  menus.forEach(m => {
    const g = m.group || 'Umum';
    if (!groups[g]) groups[g] = [];
    groups[g].push(m);
  });
  return groups;
};

function TeacherMenuRow({ teacher, onSave, onToggleAdmin, allMenus }) {
  const { t } = useSchoolTerminology();
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(() => {
    try { return JSON.parse(teacher.allowed_menu_pages || '[]'); } catch { return []; }
  });
  const [dirty, setDirty] = useState(false);
  const grouped = getGrouped(allMenus);

  // Sync state jika data dari server berubah (setelah save atau reload)
  React.useEffect(() => {
    if (!dirty) {
      try {
        setSelected(JSON.parse(teacher.allowed_menu_pages || '[]'));
      } catch {
        setSelected([]);
      }
    }
  }, [teacher.allowed_menu_pages]); // eslint-disable-line

  const toggle = (page) => {
    setSelected(prev => {
      const next = prev.includes(page) ? prev.filter(p => p !== page) : [...prev, page];
      setDirty(true);
      return next;
    });
  };

  const toggleGroup = (pages) => {
    const allSelected = pages.every(p => selected.includes(p));
    setSelected(prev => {
      const next = allSelected
        ? prev.filter(p => !pages.includes(p))
        : [...new Set([...prev, ...pages])];
      setDirty(true);
      return next;
    });
  };

  const selectAll = () => {
    setSelected(allMenus.map(m => m.page));
    setDirty(true);
  };

  const clearAll = () => {
    setSelected([]);
    setDirty(true);
  };

  const handleSave = () => {
    onSave(teacher.id, selected, () => setDirty(false));
  };

  const isAllMenu = selected.length === 0;

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <div
        className="flex items-center gap-3 p-4 bg-white cursor-pointer hover:bg-gray-50"
        onClick={() => setExpanded(!expanded)}
      >
        {teacher.foto_url
          ? <img src={teacher.foto_url} className="w-10 h-10 rounded-full object-cover" />
          : <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center"><User className="w-5 h-5 text-blue-600" /></div>
        }
        <div className="flex-1">
          <p className="font-semibold text-gray-800">{teacher.nama}</p>
          <p className="text-xs text-gray-500">{teacher.jabatan} {teacher.mata_pelajaran ? `· ${teacher.mata_pelajaran}` : ''}</p>
        </div>
        {teacher.is_admin && (
          <Badge className="bg-red-100 text-red-700 border border-red-200 mr-1 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />Admin
          </Badge>
        )}
        <Badge variant={isAllMenu || teacher.is_admin ? 'secondary' : 'default'} className="mr-2">
          {teacher.is_admin ? 'Akses Penuh' : isAllMenu ? 'Semua Menu' : `${selected.length} menu`}
        </Badge>
        <div className="flex items-center gap-1 mr-2" onClick={e => e.stopPropagation()}>
          <Switch
            checked={!!teacher.is_admin}
            onCheckedChange={(val) => onToggleAdmin(teacher.id, val)}
            id={`admin-${teacher.id}`}
          />
          <Label htmlFor={`admin-${teacher.id}`} className="text-xs text-gray-500 cursor-pointer">Admin</Label>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </div>

      {expanded && (
        <div className="border-t border-gray-100 bg-gray-50 p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500">
              Centang menu yang boleh diakses. <span className="font-medium text-blue-600">Kosong = semua menu tampil.</span>
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={selectAll}><CheckSquare className="w-3 h-3 mr-1" />Semua</Button>
              <Button size="sm" variant="outline" onClick={clearAll}><RotateCcw className="w-3 h-3 mr-1" />Reset</Button>
              {dirty && <Button size="sm" onClick={handleSave}><Save className="w-3 h-3 mr-1" />Simpan</Button>}
            </div>
          </div>

          <div className="space-y-3">
            {Object.entries(grouped).map(([group, menus]) => {
              const pages = menus.map(m => m.page);
              const allChecked = pages.every(p => selected.includes(p));
              const someChecked = pages.some(p => selected.includes(p));
              return (
                <div key={group} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <button
                    className="w-full flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-sm font-semibold text-gray-700 text-left"
                    onClick={() => toggleGroup(pages)}
                  >
                    <span className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${allChecked ? 'bg-blue-600 border-blue-600' : someChecked ? 'bg-blue-200 border-blue-400' : 'border-gray-400'}`}>
                      {(allChecked || someChecked) && <span className="text-white text-xs">✓</span>}
                    </span>
                    {group}
                    <span className="ml-auto text-xs text-gray-400 font-normal">{pages.filter(p => selected.includes(p)).length}/{pages.length}</span>
                  </button>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1 p-2">
                    {menus.map(m => (
                      <label key={m.page} className="flex items-center gap-2 p-1.5 rounded hover:bg-gray-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selected.includes(m.page)}
                          onChange={() => toggle(m.page)}
                          className="w-3.5 h-3.5 accent-blue-600"
                        />
                        <span className="text-xs text-gray-700 leading-tight">{t(m.label)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {dirty && (
            <div className="mt-3 flex justify-end">
              <Button onClick={handleSave}><Save className="w-4 h-4 mr-2" />Simpan Perubahan</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function TeacherMenuAccess() {
  const queryClient = useQueryClient();
  const { teacherWord } = useSchoolTerminology();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const { data: teachers = [], isLoading } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list('nama'),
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

  const filteredMenus = ALL_MENUS.filter(m => {
    if (!isSMK && ['PKLPlacement', 'PKLJournal', 'PKLAssessment', 'PKLReport'].includes(m.page)) return false;
    if (!isMadrasah && m.page === 'Tahfidz') return false;
    if (!isPKBM && ['Regions', 'BOPAnalysis'].includes(m.page)) return false;
    if (isPKBM && ['MPLSJadwal', 'MPLSMateri', 'MPLSKehadiran', 'MPLSEvaluasi'].includes(m.page)) return false;
    return true;
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, pages, onSuccess, teacher }) => {
      const updateData = { allowed_menu_pages: JSON.stringify(pages) };
      // Pastikan tugas_tambahan tidak berupa array (bisa menyebabkan error validasi)
      if (Array.isArray(teacher?.tugas_tambahan)) {
        updateData.tugas_tambahan = teacher.tugas_tambahan[0] || 'Tidak Ada';
      }
      return base44.entities.Teacher.update(id, updateData)
        .then(res => { onSuccess?.(); return res; });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success('Akses menu berhasil disimpan');
    },
    onError: () => {
      toast.error('Gagal menyimpan akses menu. Coba lagi.');
    },
  });

  const toggleAdminMutation = useMutation({
    mutationFn: ({ id, is_admin }) => base44.entities.Teacher.update(id, { is_admin }),
    onSuccess: (_, { is_admin }) => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      toast.success(is_admin ? 'Guru dijadikan Admin — akses penuh diaktifkan' : 'Status Admin dicabut');
    },
  });

  const filtered = teachers.filter(t => t.nama?.toLowerCase().includes(search.toLowerCase()));

  return (
    <ProtectedPage title={`Akses Menu ${teacherWord}`}>
      <div>
        <button onClick={() => navigate('/Settings')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Pengaturan
        </button>
        <PageHeader
          title={`🔐 Akses Menu ${teacherWord}`}
          description="Atur menu apa saja yang dapat diakses setiap guru saat login"
        />

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Search className="w-4 h-4 text-gray-400" />
              <Input
                placeholder="Cari nama guru..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="max-w-xs"
              />
              <span className="text-sm text-gray-500 ml-auto">{filtered.length} guru</span>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-center text-gray-400 py-8">Memuat data guru...</p>
            ) : (
              <div className="space-y-3">
                {filtered.map(teacher => (
                  <TeacherMenuRow
                    key={teacher.id}
                    teacher={teacher}
                    allMenus={filteredMenus}
                    onSave={(id, pages, onSuccess) => updateMutation.mutate({ id, pages, onSuccess, teacher })}
                    onToggleAdmin={(id, is_admin) => toggleAdminMutation.mutate({ id, is_admin })}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedPage>
  );
}