import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  QrCode,
  Download,
  Copy,
  ExternalLink,
  Megaphone,
  Calendar,
  Flag,
  Sparkles,
  GraduationCap,
  Users,
  Clock,
  ClipboardCheck,
  Award,
  Laptop,
  Wallet,
  Database,
  ArrowRight,
} from 'lucide-react';
import QRCode from 'qrcode.react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import DigitalClockCalendar from '@/components/dashboard/DigitalClockCalendar';
import DashboardStats from '@/components/dashboard/DashboardStats';
import OngoingLessons from '@/components/dashboard/OngoingLessons';
import AttendanceSummary from '@/components/dashboard/AttendanceSummary';
import TopStudents from '@/components/dashboard/TopStudents';
import MainSummaryDashboard from '@/components/dashboard/MainSummaryDashboard';
import PrincipalAgendaWidget from '@/components/dashboard/PrincipalAgendaWidget';
import RecentActivityWidget from '@/components/dashboard/RecentActivityWidget';
import RfidFingerprintWidget from '@/components/dashboard/RfidFingerprintWidget';

export default function Dashboard() {
  const queryClient = useQueryClient();
  const currentMonth = new Date().getMonth() + 1;
  const activeSemester = (currentMonth >= 7 && currentMonth <= 12) ? 'Ganjil' : 'Genap';
  const [selectedSemester, setSelectedSemester] = React.useState(activeSemester);
  const [showQRCode, setShowQRCode] = useState(false);
  const [tick, setTick] = useState(0);

  // Sapaan berdasarkan waktu lokal
  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 11) return 'Selamat Pagi';
    if (h < 15) return 'Selamat Siang';
    if (h < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  })();

  const userName = (() => {
    try {
      const saved = localStorage.getItem('app_identity');
      const identity = saved ? JSON.parse(saved) : null;
      return identity?.name || 'Admin';
    } catch {
      return 'Admin';
    }
  })();

  // Timer agar card "Pelajaran Sedang Berlangsung" update tiap menit
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 60000);
    return () => clearInterval(interval);
  }, []);

  // ── Realtime subscriptions: targeted invalidation per entity ──
  useEffect(() => {
    const entityToQueries = {
      'Announcement':      [['dashboardAnnouncements']],
      'Student':           [['students'], ['allStudentAttendance']],
      'Teacher':           [['teachers']],
      'Class':             [['classes']],
      'Subject':           [['subjects']],
      'IncomingMail':      [['incomingMails']],
      'OutgoingMail':      [['outgoingMails']],
      'StudentAttendance': [['studentAttendanceToday'], ['allStudentAttendance']],
      'TeacherAttendance': [['teacherAttendanceToday']],
      'StudentGrade':      [['studentGrades']],
      'Schedule':          [['schedules']],
      'SchoolProfile':     [['schoolProfile']],
      'Pengaduan':         [['dashboardPengaduan']],
    };
    const unsubscribers = Object.entries(entityToQueries).map(([entity, queryKeys]) =>
      base44.entities[entity].subscribe(() => {
        queryKeys.forEach(qk => queryClient.invalidateQueries({ queryKey: qk }));
      })
    );
    return () => unsubscribers.forEach(fn => fn && fn());
  }, [queryClient]);

  const standaloneDashboardUrl = `${window.location.origin}${createPageUrl('StandaloneDashboard')}`;

  const downloadQRCode = () => {
    const canvas = document.getElementById('qr-code-canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = 'dashboard-qrcode.png';
      link.click();
      toast.success('QR Code berhasil diunduh');
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(standaloneDashboardUrl);
    toast.success('Link berhasil disalin');
  };

  const openPage = () => {
    window.open(standaloneDashboardUrl, '_blank');
  };

  // ── Data Fetching (semua diambil di sini, satu kali) ──
  const { data: announcements = [] } = useQuery({
    queryKey: ['dashboardAnnouncements'],
    queryFn: () => base44.entities.Announcement.filter({ status: 'Aktif' }, '-tanggal_publikasi', 5)
  });
  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });
  const { data: incomingMails = [] } = useQuery({ queryKey: ['incomingMails'], queryFn: () => base44.entities.IncomingMail.list() });
  const { data: outgoingMails = [] } = useQuery({ queryKey: ['outgoingMails'], queryFn: () => base44.entities.OutgoingMail.list() });

  const today = format(new Date(), 'yyyy-MM-dd');

  const { data: studentAttendanceToday = [] } = useQuery({ queryKey: ['studentAttendanceToday', today], queryFn: () => base44.entities.StudentAttendance.filter({ tanggal: today }) });
  const { data: teacherAttendanceToday = [] } = useQuery({ queryKey: ['teacherAttendanceToday', today], queryFn: () => base44.entities.TeacherAttendance.filter({ tanggal: today }) });
  const { data: grades = [] } = useQuery({ queryKey: ['studentGrades'], queryFn: () => base44.entities.StudentGrade.list() });
  const { data: allStudentAttendance = [] } = useQuery({ queryKey: ['allStudentAttendance'], queryFn: () => base44.entities.StudentAttendance.list() });
  const { data: schedules = [] } = useQuery({ queryKey: ['schedules'], queryFn: () => base44.entities.Schedule.list() });
  const { data: schoolProfile } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const profiles = await base44.entities.SchoolProfile.list(); return profiles[0]; } });
  const { data: pengaduanList = [] } = useQuery({ queryKey: ['dashboardPengaduan'], queryFn: () => base44.entities.Pengaduan.list('-created_date', 50) });

  // ── Kalkulasi Statistik (hanya siswa & guru aktif) ──
  const activeStudents = students.filter(s => !s.tanggal_keluar && !s.alasan_keluar);
  const activeTeachers = teachers.filter(t => t.status_aktif !== false);
  const maleStudents = activeStudents.filter(s => s.jenis_kelamin === 'Laki-laki').length;
  const femaleStudents = activeStudents.filter(s => s.jenis_kelamin === 'Perempuan').length;
  const maleTeachers = activeTeachers.filter(t => t.jenis_kelamin === 'Laki-laki').length;
  const femaleTeachers = activeTeachers.filter(t => t.jenis_kelamin === 'Perempuan').length;

  const malePerClass = classes.map(cls => ({
    className: cls.nama_kelas,
    count: activeStudents.filter(s => s.kelas_id === cls.id && s.jenis_kelamin === 'Laki-laki').length
  })).filter(i => i.count > 0);

  const femalePerClass = classes.map(cls => ({
    className: cls.nama_kelas,
    count: activeStudents.filter(s => s.kelas_id === cls.id && s.jenis_kelamin === 'Perempuan').length
  })).filter(i => i.count > 0);

  const uniqueStudentAttendance = studentAttendanceToday.reduce((acc, curr) => {
    if (!acc.find(a => a.siswa_id === curr.siswa_id && a.kelas_id === curr.kelas_id)) acc.push(curr);
    return acc;
  }, []);

  const studentAttendanceStats = {
    hadir: uniqueStudentAttendance.filter(a => a.status === 'Hadir').length,
    izin: uniqueStudentAttendance.filter(a => a.status === 'Izin').length,
    sakit: uniqueStudentAttendance.filter(a => a.status === 'Sakit').length,
    alpa: uniqueStudentAttendance.filter(a => a.status === 'Alpa').length
  };

  const teacherAttendanceStats = {
    hadir: teacherAttendanceToday.filter(a => a.status === 'Hadir').length,
    izin: teacherAttendanceToday.filter(a => a.status === 'Izin').length,
    sakit: teacherAttendanceToday.filter(a => a.status === 'Sakit').length,
    alpa: teacherAttendanceToday.filter(a => a.status === 'Alpa').length
  };

  // ── Kalkulasi Nilai (identik dengan StudentGrades - return string toFixed(1)) ──
  const calculateFinalGrade = (grade) => {
    const components = [];
    const tugasVals = [];
    const uhVals = [];
    const praktekVals = [];
    for (let i = 1; i <= 10; i++) {
      if (grade[`tugas${i}`] && grade[`tugas${i}`] > 0) tugasVals.push(grade[`tugas${i}`]);
      if (grade[`uh${i}`] && grade[`uh${i}`] > 0) uhVals.push(grade[`uh${i}`]);
      if (grade[`praktek${i}`] && grade[`praktek${i}`] > 0) praktekVals.push(grade[`praktek${i}`]);
    }
    if (tugasVals.length) components.push(tugasVals.reduce((a,b) => a+b,0) / tugasVals.length);
    if (uhVals.length) components.push(uhVals.reduce((a,b) => a+b,0) / uhVals.length);
    if (praktekVals.length) components.push(praktekVals.reduce((a,b) => a+b,0) / praktekVals.length);
    ['nilai_asts','nilai_asas','nilai_asat','nilai_asaj'].forEach(k => { if (grade[k] && grade[k] > 0) components.push(grade[k]); });
    if (!components.length) return 0;
    return (components.reduce((a,b) => a+b,0) / components.length).toFixed(1);
  };

  const topStudents = useMemo(() => {
    const result = {};
    classes.forEach(cls => {
      const classStudents = students.filter(s => s.kelas_id === cls.id);

      const activeTahunAjaran = schoolProfile?.tahun_ajaran;
      const filteredGrades = grades.filter(g =>
        g.kelas_id === cls.id &&
        g.semester === selectedSemester &&
        (!activeTahunAjaran || g.tahun_ajaran === activeTahunAjaran)
      );
      const mergedMap = {};
      filteredGrades.forEach(g => {
        const key = `${g.siswa_id}_${g.mapel_id}_${g.semester}_${g.tahun_ajaran || ''}`;
        if (!mergedMap[key]) {
          mergedMap[key] = { ...g };
        } else {
          Object.keys(g).forEach(field => {
            if ((g[field] !== null && g[field] !== undefined && g[field] !== 0 && g[field] !== '') &&
                (mergedMap[key][field] === null || mergedMap[key][field] === undefined || mergedMap[key][field] === 0 || mergedMap[key][field] === '')) {
              mergedMap[key][field] = g[field];
            }
          });
        }
      });
      const mergedGrades = Object.values(mergedMap);

      const studentAverages = classStudents.map(student => {
        const studentGrades = mergedGrades.filter(g => g.siswa_id === student.id);
        if (studentGrades.length === 0) return null;
        const subjectScores = subjects.map(subject => {
          const grade = studentGrades.find(g => g.mapel_id === subject.id);
          return grade ? parseFloat(calculateFinalGrade(grade)) : null;
        }).filter(s => s !== null && s > 0);
        if (subjectScores.length === 0) return null;
        return { student, average: subjectScores.reduce((a, b) => a + b, 0) / subjectScores.length };
      }).filter(Boolean);
      result[cls.id] = studentAverages.sort((a, b) => b.average - a.average).slice(0, 3);
    });
    return result;
  }, [classes, students, grades, subjects, selectedSemester, schoolProfile]);

  const topAbsentStudents = useMemo(() => {
    let startDate = null;
    let endDate = null;
    const activeTahunAjaran = schoolProfile?.tahun_ajaran;
    if (activeTahunAjaran) {
      const parts = activeTahunAjaran.split('/');
      const tahun1 = parseInt(parts[0]);
      const tahun2 = parseInt(parts[1]);
      if (!isNaN(tahun1) && !isNaN(tahun2)) {
        startDate = `${tahun1}-07-01`;
        endDate = `${tahun2}-06-30`;
      }
    }

    const result = {};
    classes.forEach(cls => {
      const classStudents = students.filter(s => s.kelas_id === cls.id);
      const studentAbsences = classStudents.map(student => {
        const alpaCount = allStudentAttendance.filter(a =>
          a.siswa_id === student.id &&
          a.status === 'Alpa' &&
          (!startDate || !endDate || (a.tanggal >= startDate && a.tanggal <= endDate))
        ).length;
        return alpaCount > 0 ? { student, alpaCount } : null;
      }).filter(Boolean);
      result[cls.id] = studentAbsences.sort((a, b) => b.alpaCount - a.alpaCount).slice(0, 3);
    });
    return result;
  }, [classes, students, allStudentAttendance, schoolProfile]);

  // ── Pengumuman (target Semua / Guru) ──
  const dashboardAnnouncements = announcements.filter(a => {
    const target = a.target_audiens || 'Semua';
    return target === 'Semua' || target === 'Guru';
  });

  // ── Pengaduan baru (status Pending / Ditinjau — hilang setelah ditindak lanjuti) ──
  const dashboardPengaduan = pengaduanList.filter(p => p.status === 'Pending' || p.status === 'Ditinjau');

  // ── Pelajaran Sedang Berlangsung ──
  const ongoingLessons = useMemo(() => {
    const now = new Date();
    const currentDay = format(now, 'EEEE', { locale: id });
    const currentTime = format(now, 'HH:mm');
    return schedules.filter(s => {
      if (s.hari !== currentDay) return false;
      const start = s.jam_mulai?.trim();
      const end = s.jam_selesai?.trim();
      return start && end && currentTime >= start && currentTime <= end;
    });
  }, [schedules, tick]);

  const quickActions = [
    { label: 'e-Absensi', page: 'StudentAttendance', icon: ClipboardCheck, gradient: 'from-emerald-500 to-teal-600' },
    { label: 'CBT 2.0', page: 'CBT2Dashboard', icon: Laptop, gradient: 'from-blue-500 to-indigo-600' },
    { label: 'e-Rapor', page: 'DigitalReport', icon: Award, gradient: 'from-violet-500 to-purple-600' },
    { label: 'e-Keuangan', page: 'Payments', icon: Wallet, gradient: 'from-amber-500 to-orange-600' },
    { label: 'Pengumuman', page: 'Announcements', icon: Megaphone, gradient: 'from-pink-500 to-rose-600' },
    { label: 'Backup Data', page: 'BackupData', icon: Database, gradient: 'from-slate-600 to-slate-800' },
  ];

  return (
    <div className="space-y-6">
      {/* ── Modern Executive Hero Banner ── */}
      <motion.section
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white shadow-xl border border-white/10"
      >
        {/* Ambient Decorative Glows */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-40 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative p-6 lg:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            {/* Left: Greeting & School Context */}
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-blue-100 border border-white/15 backdrop-blur-sm">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Beranda Peran
                </span>
                {schoolProfile?.tahun_ajaran && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-400/15 text-emerald-200 border border-emerald-400/25">
                    TA {schoolProfile.tahun_ajaran} • Semester {activeSemester}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-blue-200 border border-white/10">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(), 'EEEE, dd MMMM yyyy', { locale: id })}
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                  {greeting}, <span className="bg-gradient-to-r from-cyan-300 via-blue-200 to-indigo-200 bg-clip-text text-transparent">{userName}</span>
                </h1>
                <p className="mt-1.5 text-sm sm:text-base text-blue-100/80">
                  {schoolProfile?.nama_sekolah
                    ? `Pusat kendali akademik & administrasi ${schoolProfile.nama_sekolah}`
                    : 'Pusat kendali akademik & administrasi sekolah secara real-time'}
                </p>
              </div>

              {/* Live Hero Pill Indicators */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs">
                  <GraduationCap className="w-4 h-4 text-emerald-300" />
                  <span className="text-blue-100/80">Siswa Aktif:</span>
                  <strong className="text-white tabular-nums">{activeStudents.length}</strong>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs">
                  <Users className="w-4 h-4 text-purple-300" />
                  <span className="text-blue-100/80">Guru Aktif:</span>
                  <strong className="text-white tabular-nums">{activeTeachers.length}</strong>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs">
                  <Clock className="w-4 h-4 text-cyan-300" />
                  <span className="text-blue-100/80">KBM Berlangsung:</span>
                  <strong className="text-white tabular-nums">{ongoingLessons.length}</strong>
                </div>
                {dashboardPengaduan.length > 0 && (
                  <Link
                    to={createPageUrl('Pengaduan')}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/30 text-xs text-amber-100 transition-colors"
                  >
                    <Flag className="w-3.5 h-3.5 text-amber-300" />
                    <span>{dashboardPengaduan.length} Pengaduan Baru</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Right: Digital Clock + QR Standalone Button */}
            <div className="flex items-center gap-3 self-start lg:self-center">
              <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md p-1.5 shadow-inner">
                <DigitalClockCalendar compact />
              </div>
              <Button
                onClick={() => setShowQRCode(true)}
                variant="outline"
                title="QR Dashboard Standalone"
                className="flex items-center justify-center w-12 h-12 lg:w-14 lg:h-14 rounded-2xl bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-md transition-all hover:scale-105"
              >
                <QrCode className="w-6 h-6" />
              </Button>
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div className="mt-6 pt-5 border-t border-white/10">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {quickActions.map((act) => (
                <Link
                  key={act.page}
                  to={createPageUrl(act.page)}
                  className="group flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 hover:border-white/25 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5"
                >
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${act.gradient} flex items-center justify-center flex-shrink-0 shadow-md`}>
                    <act.icon className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-white/95 truncate flex-1">{act.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* QR Code Standalone Modal */}
      <Dialog open={showQRCode} onOpenChange={setShowQRCode}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-center">Dashboard Standalone</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border">
              <QRCode id="qr-code-canvas" value={standaloneDashboardUrl} size={256} level="H" />
            </div>
            <p className="text-sm text-gray-600 text-center">Scan QR code untuk membuka Dashboard Standalone</p>
            <div className="flex flex-col gap-2 w-full">
              <Button onClick={downloadQRCode} className="w-full" variant="outline"><Download className="w-4 h-4 mr-2" />Download QR Code</Button>
              <Button onClick={copyLink} className="w-full" variant="outline"><Copy className="w-4 h-4 mr-2" />Copy Link</Button>
              <Button onClick={openPage} className="w-full"><ExternalLink className="w-4 h-4 mr-2" />Buka Halaman</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Teacher Announcements ── */}
      {dashboardAnnouncements.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/20">
                <Megaphone className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-800 leading-tight">Pengumuman Terbaru</h2>
                <p className="text-xs text-slate-500">Informasi penting untuk seluruh civitas sekolah</p>
              </div>
            </div>
            <Link
              to={createPageUrl('Announcements')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dashboardAnnouncements.map(a => (
              <Card
                key={a.id}
                className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 backdrop-blur shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className={`h-1 w-full ${a.prioritas === 'Mendesak' ? 'bg-gradient-to-r from-red-500 to-rose-500' : a.prioritas === 'Tinggi' ? 'bg-gradient-to-r from-orange-400 to-amber-500' : 'bg-gradient-to-r from-blue-500 to-cyan-500'}`} />
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-sm text-slate-800 line-clamp-2 group-hover:text-blue-700 transition-colors">{a.judul}</h3>
                    <Badge className={`text-[11px] flex-shrink-0 ${a.prioritas === 'Mendesak' ? 'bg-red-100 text-red-700' : a.prioritas === 'Tinggi' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                      {a.prioritas}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">{a.konten}</p>
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{a.tanggal_publikasi}</span>
                    <Badge variant="outline" className="text-[11px]">{a.kategori}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* ── Pengaduan Baru ── */}
      {dashboardPengaduan.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-rose-500 rounded-xl flex items-center justify-center shadow-md shadow-orange-500/20">
                <Flag className="w-4 h-4 text-white" />
              </div>
              <div className="flex items-center gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-800 leading-tight">Pengaduan Baru</h2>
                  <p className="text-xs text-slate-500">Menunggu tindak lanjut dari pihak sekolah</p>
                </div>
                <Badge className="bg-orange-100 text-orange-700 text-xs font-bold">{dashboardPengaduan.length}</Badge>
              </div>
            </div>
            <Link
              to={createPageUrl('Pengaduan')}
              className="text-xs font-semibold text-orange-600 hover:text-orange-800 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-orange-50 transition-colors"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dashboardPengaduan.map(p => (
              <Card
                key={p.id}
                className="overflow-hidden rounded-2xl border border-slate-200/80 border-l-4 border-l-orange-500 bg-white/95 backdrop-blur shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-sm text-slate-800 line-clamp-2">{p.judul}</h3>
                    <Badge className={`text-[11px] flex-shrink-0 ${p.status === 'Pending' ? 'bg-slate-100 text-slate-700' : 'bg-blue-100 text-blue-700'}`}>
                      {p.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">{p.isi}</p>
                  <div className="flex items-center flex-wrap gap-2 pt-2.5 border-t border-slate-100 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{p.tanggal}</span>
                    <Badge variant="outline" className="text-[11px]">{p.kategori}</Badge>
                    <span className="ml-auto font-medium text-slate-500">{p.anonim ? 'Anonim' : p.siswa_nama || '-'}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* ── Bento Statistik Sekolah ── */}
      <DashboardStats
        students={activeStudents}
        teachers={activeTeachers}
        classes={classes}
        subjects={subjects}
        incomingMails={incomingMails}
        outgoingMails={outgoingMails}
        maleStudents={maleStudents}
        femaleStudents={femaleStudents}
        maleTeachers={maleTeachers}
        femaleTeachers={femaleTeachers}
        malePerClass={malePerClass}
        femalePerClass={femalePerClass}
      />

      {/* ── Pelajaran Sedang Berlangsung ── */}
      <OngoingLessons
        ongoingLessons={ongoingLessons}
        subjects={subjects}
        teachers={teachers}
        classes={classes}
      />

      {/* ── Rekap Kehadiran Modern ── */}
      <AttendanceSummary
        studentStats={studentAttendanceStats}
        teacherStats={teacherAttendanceStats}
        uniqueStudentCount={uniqueStudentAttendance.length}
        totalStudents={activeStudents.length}
        totalTeachers={activeTeachers.length}
        teacherAttendanceCount={teacherAttendanceToday.length}
      />

      <PrincipalAgendaWidget />

      <RfidFingerprintWidget />

      <TopStudents
        classes={classes}
        topStudents={topStudents}
        topAbsentStudents={topAbsentStudents}
        selectedSemester={selectedSemester}
        setSelectedSemester={setSelectedSemester}
      />

      <MainSummaryDashboard />

      <RecentActivityWidget />
    </div>
  );
}
