import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import moment from 'moment';
import {
  Plus, BookOpenCheck, BookHeart, ClipboardList, BarChart3, Sparkles, Star,
  Users, ShieldCheck, CheckCircle2, Clock, ArrowRight, Moon,
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useAnakSholeh from '@/components/anaksholeh/useAnakSholeh';
import HabitRekap from '@/components/anaksholeh/HabitRekap';
import AnakSholehHeader from '@/components/anaksholeh/AnakSholehHeader';
import HabitCard from '@/components/anaksholeh/HabitCard';
import ActivityFeed from '@/components/anaksholeh/ActivityFeed';
import ActivityFormDialog from '@/components/anaksholeh/ActivityFormDialog';
import { habitProgress, rangeFor, isoDate, activeProgramFor } from '@/lib/anaksholeh/progress';
import { buildVerificationPayload } from '@/lib/anaksholeh/verify';
import { HABIT_ICONS, HABIT_STYLES } from '@/lib/anaksholeh/constants';

const QUICK = [
  { label: 'Buku Kendali', to: '/BukuKendali', icon: ClipboardList, grad: 'from-emerald-500 to-teal-600' },
  { label: 'LKS Digital', to: '/LKSDigital', icon: BookOpenCheck, grad: 'from-purple-500 to-fuchsia-600' },
  { label: 'Jurnal Refleksi', to: '/BukuKendali?tab=refleksi', icon: BookHeart, grad: 'from-amber-500 to-orange-600' },
  { label: 'Progress', to: '/AnakSholehLaporan', icon: BarChart3, grad: 'from-blue-500 to-indigo-600' },
];

export default function AnakSholeh() {
  const as = useAnakSholeh();
  const navigate = useNavigate();
  const [formOpen, setFormOpen] = useState(false);
  const [initialHabit, setInitialHabit] = useState('');
  const week = rangeFor('mingguan');
  const todayStr = isoDate();

  const { data: weekLogs = [], refetch: refetchWeek } = useQuery({
    queryKey: ['as-week-logs', as.me?.id, week.start],
    queryFn: async () => (await base44.entities.KAIHActivityLog.filter(
      { siswa_id: as.me.id, tanggal: { $gte: week.start, $lte: week.end } },
      { sort: '-tanggal', limit: 200 }
    ))?.items || [],
    enabled: !!as.me?.id,
  });

  const { data: approvedTotal = 0, refetch: refetchPoin } = useQuery({
    queryKey: ['as-poin', as.me?.id],
    queryFn: () => base44.entities.KAIHActivityLog.count({ siswa_id: as.me.id, status: 'Approved' }),
    enabled: !!as.me?.id,
  });

  const { data: pending = [], refetch: refetchPending } = useQuery({
    queryKey: ['as-pending'],
    queryFn: async () => (await base44.entities.KAIHActivityLog.filter(
      { status: { $in: ['Pending Ortu', 'Pending Guru'] } }, { sort: '-tanggal', limit: 8 }
    ))?.items || [],
    enabled: as.isTeacher,
  });

  const { data: schoolStats } = useQuery({
    queryKey: ['as-school-stats', week.start],
    queryFn: async () => {
      const items = (await base44.entities.KAIHActivityLog.filter(
        { tanggal: { $gte: week.start, $lte: week.end } }, { limit: 300 }
      ))?.items || [];
      const byHabit = {};
      items.filter((i) => i.status === 'Approved').forEach((i) => {
        byHabit[i.habit_kode] = (byHabit[i.habit_kode] || 0) + 1;
      });
      return {
        total: items.length,
        approved: items.filter((i) => i.status === 'Approved').length,
        pending: items.filter((i) => i.status === 'Pending Ortu' || i.status === 'Pending Guru').length,
        byHabit,
      };
    },
    enabled: as.isTeacher,
  });

  const { data: studentCount = 0 } = useQuery({
    queryKey: ['as-student-count'],
    queryFn: () => base44.entities.Student.count(),
    enabled: as.isTeacher,
  });

  const refresh = () => { refetchWeek(); refetchPoin(); refetchPending(); };
  const openForm = (habitKode) => { setInitialHabit(habitKode || ''); setFormOpen(true); };

  const verify = async (log, status, catatan, peran) => {
    await base44.entities.KAIHActivityLog.update(log.id, buildVerificationPayload(log, {
      status, catatan, peran, oleh: as.identity?.name || 'Guru',
    }));
    toast.success('Status verifikasi diperbarui');
    refresh();
  };

  const progress = habitProgress(weekLogs, as.habits, week);
  const activeProgram = activeProgramFor(as.programs, { agama: as.me?.agama });
  const misi = (activeProgram?.kegiatan || []).slice(0, 6);
  const doneToday = new Set(weekLogs.filter((l) => l.tanggal === todayStr && l.status !== 'Ditolak').map((l) => l.habit_kode));

  return (
    <div className="mx-auto max-w-4xl space-y-4 pb-10">
      {/* Hero */}
      <AnakSholehHeader
        icon={BookHeart}
        label="Anak Sholeh · Belajar • Berakhlak • Bertumbuh"
        title={as.isStudent ? `Assalamu'alaikum${as.me?.nama ? `, ${as.me.nama.split(' ')[0]}` : ''}` : 'Dashboard Anak Sholeh'}
        description={as.isStudent
          ? `${as.kelasNama || as.schoolProfile?.nama_sekolah || 'Sekolah'} · ${as.tahunAjaran || '-'} · Semester ${as.semester}`
          : 'Monitoring pembiasaan karakter 7 KAIH, verifikasi aktivitas siswa, dan LKS digital.'}
        actions={as.isStudent ? (
          <>
            <button onClick={() => openForm('')} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
              <Plus className="h-4 w-4" /> Isi Aktivitas
            </button>
            <Link to="/KAIHHabits" className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">
              7 Kebiasaan <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        ) : null}
      />

      {as.isStudent && (
        <div className="mb-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Star className="h-3.5 w-3.5" /> {approvedTotal} aktivitas terverifikasi
          </span>
          {activeProgram && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              <Moon className="h-3.5 w-3.5" /> {activeProgram.nama}
            </span>
          )}
        </div>
      )}

      {as.isStudent && (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {QUICK.map((q) => (
              <Link key={q.label} to={q.to} className={`flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-br ${q.grad} px-2 py-3 text-white shadow-md active:scale-95`}>
                <q.icon className="h-5 w-5" />
                <span className="text-sm font-extrabold">{q.label}</span>
              </Link>
            ))}
          </div>

          <HabitRekap logs={weekLogs} habits={as.habits} mode="mingguan" title="Progres Minggu Ini" />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-base font-bold text-gray-800">Misi Hari Ini</p>
              <Link to="/LKSDigital" className="text-sm font-bold text-emerald-600">Lihat LKS ›</Link>
            </div>
            {misi.length === 0 ? (
              <p className="rounded-xl border border-gray-100 bg-white p-4 text-center text-sm text-gray-500 shadow-sm">
                Belum ada program LKS aktif. Hubungi guru atau admin untuk mengaktifkan periode program.
              </p>
            ) : (
              <div className="space-y-1.5">
                {misi.map((k) => {
                  const habit = as.habits.find((h) => h.kode === k.habit_kode);
                  const Icon = HABIT_ICONS[habit?.ikon] || HABIT_ICONS.sparkles;
                  const style = HABIT_STYLES[habit?.warna] || HABIT_STYLES.emerald;
                  const done = doneToday.has(k.habit_kode);
                  return (
                    <div key={k.kode} className="flex items-center gap-2.5 rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br text-white ${style.grad}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-gray-800">{k.nama}</p>
                        <p className="truncate text-xs text-slate-400">{habit?.nama || ''}</p>
                      </div>
                      {done ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-600">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Terisi
                        </span>
                      ) : (
                        <button onClick={() => openForm(k.habit_kode)} className="rounded-lg bg-slate-900 px-2 py-1 text-xs font-bold text-white">Isi</button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <p className="mb-2 text-base font-bold text-gray-800">Aktivitas Terbaru</p>
            <ActivityFeed logs={weekLogs.slice(0, 4)} habits={as.habits} canParentVerify emptyText="Belum ada aktivitas minggu ini." onVerify={verify} />
            <p className="mt-2 rounded-xl bg-amber-50 p-2 text-xs text-amber-700">
              Verifikasi orang tua dilakukan dengan pendampingan di perangkat ini. Setelah diverifikasi orang tua, aktivitas diteruskan ke guru.
            </p>
          </div>
        </>
      )}

      {as.isTeacher && (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat icon={Users} label="Siswa" value={studentCount} grad="from-blue-500 to-indigo-600" />
            <Stat icon={ClipboardList} label="Aktivitas minggu ini" value={schoolStats?.total ?? 0} grad="from-emerald-500 to-teal-600" />
            <Stat icon={CheckCircle2} label="Terverifikasi" value={schoolStats?.approved ?? 0} grad="from-teal-500 to-cyan-600" />
            <Stat icon={Clock} label="Menunggu" value={schoolStats?.pending ?? 0} grad="from-amber-500 to-orange-600" />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Link to="/BukuKendali" className="flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 px-2 py-3 text-white shadow-md">
              <ShieldCheck className="h-5 w-5" /><span className="text-sm font-extrabold">Verifikasi</span>
            </Link>
            <Link to="/LKSDigital" className="flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-600 px-2 py-3 text-white shadow-md">
              <BookOpenCheck className="h-5 w-5" /><span className="text-sm font-extrabold">Monitoring LKS</span>
            </Link>
            <Link to="/AnakSholehLaporan" className="flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 px-2 py-3 text-white shadow-md">
              <BarChart3 className="h-5 w-5" /><span className="text-sm font-extrabold">Laporan</span>
            </Link>
            <Link to="/KAIHMaster" className="flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 px-2 py-3 text-white shadow-md">
              <Sparkles className="h-5 w-5" /><span className="text-sm font-extrabold">Master 7 KAIH</span>
            </Link>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-base font-bold text-gray-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Menunggu Verifikasi Guru
            </p>
            <ActivityFeed logs={pending} habits={as.habits} canVerify showStudent onVerify={verify} emptyText="Tidak ada aktivitas yang menunggu verifikasi." />
          </div>

          <div>
            <p className="mb-2 text-base font-bold text-gray-800">Ringkasan 7 KAIH</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {as.habits.map((h) => {
                const done = schoolStats?.byHabit?.[h.kode] || 0;
                const pct = h.target_mingguan ? Math.min(100, Math.round((done / h.target_mingguan) * 100)) : null;
                return <HabitCard key={h.kode} habit={h} done={done} target={h.target_mingguan} pct={pct} onClick={() => navigate('/KAIHHabits')} />;
              })}
            </div>
          </div>
        </>
      )}

      <ActivityFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        habits={as.habits}
        programs={as.programs}
        student={as.me}
        initialHabit={initialHabit}
        onSaved={refresh}
      />
      <p className="text-center text-xs text-slate-400">
        Diperbarui {moment().format('DD MMM YYYY HH:mm')} · ANAK SHOLEH terintegrasi database EDIAJAR
      </p>
    </div>
  );
}

function Stat({ icon: Icon, label, value, grad }) {
  return (
    <div className={`rounded-2xl bg-gradient-to-br ${grad} p-3 text-white shadow-md`}>
      <Icon className="mb-1 h-4 w-4" />
      <p className="text-lg font-extrabold leading-none">{value}</p>
      <p className="mt-1 text-xs font-semibold text-white/80">{label}</p>
    </div>
  );
}