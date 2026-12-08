import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ClipboardCheck, CalendarDays, BarChart3, Star, Megaphone, GraduationCap, X, Sparkles, ChevronRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { STUDENT_MENU, resolveMenuPath } from '@/lib/studentMenu';
import { clearChatSession } from '@/lib/chatSessionCleanup';
import StudentHeader from '@/components/student/dashboard/StudentHeader';
import ExamHeroCard from '@/components/student/dashboard/ExamHeroCard';
import QuickAccess from '@/components/student/dashboard/QuickAccess';
import KeuanganRow from '@/components/student/dashboard/KeuanganRow';
import TodaySection from '@/components/student/dashboard/TodaySection';
import BottomNav from '@/components/student/dashboard/BottomNav';
import SemuaMenuSheet from '@/components/student/dashboard/SemuaMenuSheet';
import AttendanceSheet from '@/components/student/dashboard/AttendanceSheet';
import AchievementSheet from '@/components/student/dashboard/AchievementSheet';
import ProfileSheet from '@/components/student/dashboard/ProfileSheet';
import PaymentSummary from '@/components/student/PaymentSummary';
import SavingsSummary from '@/components/student/SavingsSummary';
import EMoneySummary from '@/components/student/EMoneySummary';
import PIPModal from '@/components/student/PIPModal';

const STORAGE_KEY = 'app_identity';
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { studentWord, t, isMadrasah } = useSchoolTerminology();
  const mplsLabel = isMadrasah ? 'MPLM' : 'MPLS';

  const [identity, setIdentity] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showAttendance, setShowAttendance] = useState(false);
  const [showAchievement, setShowAchievement] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showSavings, setShowSavings] = useState(false);
  const [showEMoney, setShowEMoney] = useState(false);
  const [showPIP, setShowPIP] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const id = saved ? JSON.parse(saved) : null;
      if (!id || id.type !== 'Siswa') {
        navigate('/FakeLogin', { replace: true });
        return;
      }
      setIdentity(id);
    } catch {
      navigate('/FakeLogin', { replace: true });
    }
  }, [navigate]);

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const { data: appSettings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => { const r = await base44.entities.AppSettings.list(); return r[0] || null; },
  });

  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });

  const { data: selfRows = [], refetch: refetchSelf } = useQuery({
    queryKey: ['studentSelf', identity?.id],
    queryFn: () => base44.entities.Student.filter({ id: identity.id }),
    enabled: !!identity?.id,
  });

  const studentData = selfRows[0];
  const kelasId = studentData?.kelas_id;
  const kelasData = classes.find((c) => c.id === kelasId);
  const kelasNama = kelasData?.nama_kelas || '';
  const isPKBMSchool = schoolProfile?.jenis_sekolah === 'PKBM';

  const today = new Date().toISOString().split('T')[0];
  const dayName = HARI[new Date().getDay()];

  const { data: todayAttendance = [] } = useQuery({
    queryKey: ['todayAttendance', identity?.id, today],
    queryFn: () => base44.entities.StudentAttendance.filter({ siswa_id: identity.id, tanggal: today }),
    enabled: !!identity?.id,
  });

  const { data: scheduleToday = [], isLoading: loadingSchedule } = useQuery({
    queryKey: ['studentScheduleToday', kelasId, dayName],
    queryFn: () => base44.entities.Schedule.filter({ kelas_id: kelasId, hari: dayName }),
    enabled: !!kelasId,
  });

  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });

  const { data: exams = [] } = useQuery({
    queryKey: ['studentExams', kelasId],
    queryFn: () => base44.entities.CBTExam.filter({ kelas_id: kelasId }),
    enabled: !!kelasId,
  });

  const { data: cbtResults = [] } = useQuery({
    queryKey: ['studentCbtResults', identity?.id],
    queryFn: () => base44.entities.CBTResult.filter({ siswa_id: identity.id, status: 'Selesai' }),
    enabled: !!identity?.id,
  });

  const { data: specialNotes = [] } = useQuery({
    queryKey: ['specialNotes', identity?.id],
    queryFn: () => base44.entities.StudentSpecialNote.filter({ student_id: identity.id, is_active: true }),
    enabled: !!identity?.id,
  });

  const todayItems = useMemo(() => {
    return [...scheduleToday]
      .sort((a, b) => String(a.jam_mulai || '').localeCompare(String(b.jam_mulai || '')))
      .map((s) => ({
        id: s.id,
        jenis: s.jenis_slot || 'Pelajaran',
        mulai: s.jam_mulai || '-',
        selesai: s.jam_selesai || '-',
        title: (s.jenis_slot || 'Pelajaran') !== 'Pelajaran'
          ? (s.keterangan || s.jenis_slot)
          : (subjects.find((x) => x.id === s.mapel_id)?.nama_mapel || s.keterangan || 'Mata pelajaran'),
        guru: (s.jenis_slot || 'Pelajaran') === 'Pelajaran'
          ? (teachers.find((x) => x.id === s.guru_id)?.nama || '')
          : '',
        ruang: kelasNama,
      }));
  }, [scheduleToday, subjects, teachers, kelasNama]);

  const examState = useMemo(() => {
    const aktif = exams.filter((e) => e.status === 'Aktif');
    if (aktif.length === 0) return { exam: null, nextExam: null, isDone: false, subjectName: '', nextSubject: '' };

    const doneIds = new Set(cbtResults.map((r) => r.ujian_id));
    const now = Date.now();
    const sorted = [...aktif].sort((a, b) => new Date(a.tanggal_mulai) - new Date(b.tanggal_mulai));
    const pending = sorted.filter((e) => !doneIds.has(e.id));
    const running = pending.find((e) => {
      const start = new Date(e.tanggal_mulai).getTime();
      const end = e.tanggal_selesai ? new Date(e.tanggal_selesai).getTime() : null;
      return start <= now && (!end || now <= end);
    });
    const upcoming = pending.filter((e) => new Date(e.tanggal_mulai).getTime() > now);
    const chosen = running || upcoming[0] || sorted[sorted.length - 1];
    const nextExam = upcoming.find((e) => e.id !== chosen?.id) || null;

    const subjectName = subjects.find((s) => s.id === chosen?.mata_pelajaran_id)?.nama_mapel || '';
    const nextSubject = subjects.find((s) => s.id === nextExam?.mata_pelajaran_id)?.nama_mapel || '';

    return { exam: chosen, nextExam, isDone: doneIds.has(chosen?.id), subjectName, nextSubject };
  }, [exams, cbtResults, subjects]);

  const menuGroups = useMemo(
    () => STUDENT_MENU.filter((g) => g.category !== 'MPLS / MPLM' || !isPKBMSchool),
    [isPKBMSchool]
  );

  const searchItems = useMemo(
    () => menuGroups.flatMap((g) => g.items.filter((i) => i.path).map((i) => ({
      name: t(i.name.replace(/MPLS/g, mplsLabel)),
      path: resolveMenuPath(i, studentData),
    }))),
    [menuGroups, studentData, t, mplsLabel]
  );

  const handleLogout = async () => {
    if (identity?.id) await clearChatSession(identity.id);
    localStorage.removeItem(STORAGE_KEY);
    toast.success('Berhasil keluar');
    navigate('/FakeLogin', { replace: true });
  };

  const handleKeuangan = (key) => {
    setShowMenu(false);
    if (key === 'payment') setShowPayment(true);
    if (key === 'savings') setShowSavings(true);
    if (key === 'emoney') setShowEMoney(true);
  };

  const quickItems = [
    { label: 'Absensi saya', icon: ClipboardCheck, gradient: 'from-emerald-400 to-green-600', onClick: () => setShowAttendance(true) },
    { label: 'Jadwal', icon: CalendarDays, gradient: 'from-blue-400 to-indigo-600', to: '/PublicSchedule' },
    { label: 'Nilai', icon: BarChart3, gradient: 'from-amber-400 to-orange-500', to: '/PublicGradeLedger' },
    { label: 'Poin', icon: Star, gradient: 'from-pink-400 to-rose-500', onClick: () => setShowAchievement(true) },
    { label: 'Pengumuman', icon: Megaphone, gradient: 'from-sky-400 to-blue-600', to: '/PublicAnnouncements' },
  ];

  if (!identity) return null;

  const menuHidden = !!appSettings?.hide_student_menu_globally;
  const attendanceRecord = todayAttendance[0];

  return (
    <div className="min-h-screen bg-slate-50 pb-28 lg:pb-10">
      <StudentHeader
        schoolProfile={schoolProfile}
        identity={identity}
        studentData={studentData}
        kelasNama={kelasNama}
        studentWord={studentWord}
        tahunAjaran={schoolProfile?.tahun_ajaran}
        searchItems={searchItems}
        onOpenProfile={() => setShowProfile(true)}
      />

      <main className="relative z-10 mx-auto -mt-14 max-w-5xl px-4">
        <div className="grid gap-5 lg:grid-cols-3 lg:items-start">
          <div className="space-y-5 lg:col-span-2">
            <ExamHeroCard
              exam={examState.exam}
              nextExam={examState.nextExam}
              nextSubject={examState.nextSubject}
              isDone={examState.isDone}
              subjectName={examState.subjectName}
              onMasuk={() => navigate('/CBTTakeExamStandalone')}
              onJadwal={() => navigate('/PublicExamSchedule')}
            />

            {specialNotes.length > 0 && (
              <div className="overflow-hidden rounded-2xl bg-amber-400 py-2">
                <div className="flex items-center gap-2">
                  <span className="flex-shrink-0 px-3 text-xs font-bold">📢</span>
                  <div className="relative flex-1 overflow-hidden">
                    <span className="animate-marquee-rtl text-xs font-medium text-amber-950">
                      {specialNotes.map((n) => n.note_content).join('   •   ')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {menuHidden ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-4 py-10 text-center shadow-sm ring-1 ring-black/[0.03]">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
                  <GraduationCap className="h-7 w-7 text-slate-300" />
                </div>
                <p className="max-w-xs text-xs font-medium leading-relaxed text-slate-500">
                  {appSettings?.student_menu_hidden_message || 'Halaman sedang dalam pembaruan. Silakan coba lagi nanti.'}
                </p>
              </div>
            ) : (
              <>
                <Link
                  to="/AnakSholeh"
                  className="mb-3 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 p-3 text-white shadow-lg shadow-emerald-900/20 active:scale-[0.99]"
                >
                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-white/20 ring-2 ring-white/40">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wide text-emerald-100">Anak Sholeh · 7 KAIH</span>
                    <span className="block text-sm font-extrabold leading-tight">Belajar • Berakhlak • Bertumbuh</span>
                    <span className="block text-[11px] text-emerald-50">Isi buku kendali &amp; LKS digital hari ini</span>
                  </span>
                  <ChevronRight className="h-5 w-5 flex-shrink-0 text-white/80" />
                </Link>
                <QuickAccess items={quickItems} onSemuaMenu={() => setShowMenu(true)} />
              </>
            )}

            {!menuHidden && <KeuanganRow onOpen={handleKeuangan} />}
          </div>

          <div className="lg:col-span-1">
            <TodaySection
              loading={loadingSchedule}
              items={todayItems}
              attendance={attendanceRecord}
              studentWord={studentWord}
              onOpenAttendance={() => setShowAttendance(true)}
            />
          </div>
        </div>
      </main>

      <BottomNav
        onUjian={() => navigate('/CBTTakeExamStandalone')}
        onProfil={() => setShowProfile(true)}
      />

      <SemuaMenuSheet
        open={showMenu}
        onClose={() => setShowMenu(false)}
        groups={menuGroups}
        mplsLabel={mplsLabel}
        studentData={studentData}
        t={t}
        onPip={() => setShowPIP(true)}
        onKeuangan={handleKeuangan}
      />

      <AttendanceSheet
        open={showAttendance}
        onClose={() => setShowAttendance(false)}
        siswaId={studentData?.id}
        studentWord={studentWord}
      />

      <AchievementSheet
        open={showAchievement}
        onClose={() => setShowAchievement(false)}
        siswaId={studentData?.id}
      />

      <ProfileSheet
        open={showProfile}
        onClose={() => setShowProfile(false)}
        identity={identity}
        studentData={studentData}
        kelasNama={kelasNama}
        studentWord={studentWord}
        tahunAjaran={schoolProfile?.tahun_ajaran}
        onLogout={handleLogout}
        onRefresh={refetchSelf}
      />

      <KeuanganModal open={showPayment} onClose={() => setShowPayment(false)} title="Status Pembayaran">
        {studentData && <PaymentSummary siswaId={studentData.id} />}
      </KeuanganModal>

      <KeuanganModal open={showSavings} onClose={() => setShowSavings(false)} title={`Tabungan ${studentWord}`}>
        {studentData && <SavingsSummary siswaId={studentData.id} />}
      </KeuanganModal>

      <KeuanganModal open={showEMoney} onClose={() => setShowEMoney(false)} title={`E-Money ${studentWord}`}>
        {studentData && <EMoneySummary siswaId={studentData.id} />}
      </KeuanganModal>

      {showPIP && studentData && (
        <PIPModal siswaId={studentData.id} onClose={() => setShowPIP(false)} />
      )}
    </div>
  );
}

function KeuanganModal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-slate-50">
      <div className="flex flex-shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500" aria-label="Tutup">
          <X className="h-4 w-4" />
        </button>
        <p className="text-base font-bold text-slate-800">{title}</p>
      </div>
      <div className="flex-1 overflow-y-auto pb-10">{children}</div>
    </div>
  );
}