import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Moon, CalendarRange, BookOpenCheck, Plus, CheckCircle2, Lock, ClipboardList } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useAnakSholeh from '@/components/anaksholeh/useAnakSholeh';
import ActivityFormDialog from '@/components/anaksholeh/ActivityFormDialog';
import ReflectionPanel from '@/components/anaksholeh/ReflectionPanel';
import AnakSholehHeader from '@/components/anaksholeh/AnakSholehHeader';
import { rangeFor, programStats, relevantPrograms } from '@/lib/anaksholeh/progress';
import { TEMA_11_BULAN, HABIT_STYLES } from '@/lib/anaksholeh/constants';

const TIPE_STYLE = {
  Ramadan: { chip: 'bg-purple-100 text-purple-700', grad: 'from-purple-600 to-fuchsia-600' },
  'Reguler 11 Bulan': { chip: 'bg-emerald-100 text-emerald-700', grad: 'from-emerald-600 to-teal-600' },
  Tahunan: { chip: 'bg-blue-100 text-blue-700', grad: 'from-blue-600 to-indigo-600' },
};

export default function LKSDigital() {
  const as = useAnakSholeh();
  const week = rangeFor('mingguan');
  const [selectedId, setSelectedId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [initialHabit, setInitialHabit] = useState('');

  const list = as.isStudent
    ? relevantPrograms(as.programs, { agama: as.me?.agama })
    : as.programs;

  const selected = list.find((p) => p.id === selectedId) || list[0] || null;

  const { data: logs = [], refetch } = useQuery({
    queryKey: ['lks-logs', as.me?.id, as.isTeacher ? 'staff' : 'student'],
    queryFn: async () => {
      if (as.me?.id) {
        return (await base44.entities.KAIHActivityLog.filter({ siswa_id: as.me.id }, { sort: '-tanggal', limit: 300 }))?.items || [];
      }
      return (await base44.entities.KAIHActivityLog.filter({}, { sort: '-tanggal', limit: 300 }))?.items || [];
    },
    enabled: !!as.me?.id || as.isTeacher,
  });

  const { data: reflections = [], refetch: refetchReflections } = useQuery({
    queryKey: ['lks-reflections', as.me?.id],
    queryFn: async () => (await base44.entities.KAIHReflection.filter({ siswa_id: as.me.id }, { sort: '-tanggal', limit: 50 }))?.items || [],
    enabled: !!as.me?.id,
  });

  const stats = selected ? programStats(logs, selected, week) : null;
  const approvedHabits = new Set(logs.filter((l) => l.status === 'Approved' && l.tanggal >= week.start).map((l) => l.habit_kode));

  return (
    <div className="mx-auto max-w-4xl space-y-3 pb-10">
      <AnakSholehHeader
        icon={BookOpenCheck}
        accent="from-purple-700 to-fuchsia-600"
        label="Anak Sholeh · LKS Digital"
        title="Buku Kendali Pembiasaan Karakter"
        description="LKS Ramadan, LKS 11 bulan, dan rekapitulasi tahunan — seluruh kegiatan otomatis terhubung ke 7 KAIH."
      />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {list.map((p) => {
          const style = TIPE_STYLE[p.tipe] || TIPE_STYLE.Tahunan;
          const isActive = selected?.id === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setSelectedId(p.id)}
              className={`rounded-xl border bg-white p-4 text-left shadow-sm transition ${
                isActive ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-gray-100 hover:shadow-md'
              }`}
            >
              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-extrabold ${style.chip}`}>
                {p.tipe === 'Ramadan' ? <Moon className="h-3 w-3" /> : p.tipe === 'Tahunan' ? <ClipboardList className="h-3 w-3" /> : <CalendarRange className="h-3 w-3" />}
                {p.tipe}
              </span>
              <p className="mt-1.5 text-sm font-bold text-gray-800">{p.nama}</p>
              <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{p.tema || p.deskripsi}</p>
              <p className="mt-1 text-xs font-semibold text-slate-400">
                {p.tanggal_mulai || '-'} s.d. {p.tanggal_selesai || '-'}
              </p>
            </button>
          );
        })}
        {list.length === 0 && (
          <p className="rounded-xl border border-gray-100 bg-white p-4 text-center text-sm text-gray-500 shadow-sm sm:col-span-3">
            Belum ada program LKS aktif untuk profil ini.
          </p>
        )}
      </div>

      {selected && (
        <>
          <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-base font-bold text-gray-800">{selected.nama}</p>
                <p className="mt-0.5 text-sm text-slate-500">{selected.deskripsi}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-extrabold text-emerald-600">{stats?.pct === null ? '—' : `${stats?.pct ?? 0}%`}</p>
                <p className="text-xs font-bold text-slate-400">minggu ini</p>
              </div>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${stats?.pct || 0}%` }} />
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Terverifikasi {stats?.done ?? 0} · Menunggu {stats?.pending ?? 0} · Target {stats?.target || '-'} aktivitas/minggu
            </p>
            {selected.tipe === 'Ramadan' && as.isStudent && as.me?.agama && as.me.agama !== 'Islam' && (
              <p className="mt-2 flex items-center gap-1 rounded-xl bg-amber-50 p-2 text-xs text-amber-700">
                <Lock className="h-3 w-3" /> LKS Ramadan khusus siswa Muslim. Gunakan LKS Pembiasaan 11 Bulan sesuai keyakinan.
              </p>
            )}
          </div>

          {(selected.kegiatan || []).length > 0 && (
            <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <p className="mb-2 text-base font-bold text-gray-800">Checklist Kegiatan</p>
              <div className="space-y-1.5">
                {selected.kegiatan.map((k) => {
                  const habit = as.habits.find((h) => h.kode === k.habit_kode);
                  const done = approvedHabits.has(k.habit_kode);
                  return (
                    <div key={k.kode} className="flex items-center gap-2 rounded-xl bg-slate-50 p-2">
                      <span className={`h-6 w-1.5 rounded-full ${(HABIT_STYLES[habit?.warna] || HABIT_STYLES.emerald).bar}`} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-700">{k.nama}</p>
                        <p className="truncate text-xs text-slate-400">{habit?.nama || 'Kebiasaan'}</p>
                      </div>
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-500" />
                      ) : as.isStudent ? (
                        <button
                          onClick={() => { setInitialHabit(k.habit_kode); setFormOpen(true); }}
                          className="inline-flex items-center gap-0.5 rounded-lg bg-emerald-600 px-2 py-1 text-xs font-bold text-white"
                        >
                          <Plus className="h-3 w-3" /> Isi
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-slate-400">Belum</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {selected.tipe === 'Reguler 11 Bulan' && (
            <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <p className="mb-1.5 text-base font-bold text-gray-800">Kalender Tematik 11 Bulan</p>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {TEMA_11_BULAN.map((t) => (
                  <div key={t.bulan_hijriah} className="flex items-center gap-2 rounded-lg bg-slate-50 px-2 py-1.5">
                    <span className="w-24 flex-shrink-0 text-xs font-extrabold text-emerald-700">{t.bulan_hijriah}</span>
                    <span className="truncate text-xs text-slate-600">{t.tema}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {as.isStudent && as.me?.id && (
            <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <p className="mb-2 flex items-center gap-1.5 text-base font-bold text-gray-800">
                <BookOpenCheck className="h-4 w-4 text-violet-500" /> Jurnal & Evaluasi Program
              </p>
              <ReflectionPanel student={as.me} programId={selected.id} reflections={reflections} onSaved={refetchReflections} />
            </div>
          )}

          {as.isTeacher && (
            <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <p className="text-base font-bold text-gray-800">Monitoring Guru</p>
              <p className="mt-1 text-sm text-slate-500">
                {logs.filter((l) => l.program_id === selected.id && l.status === 'Approved').length} aktivitas terverifikasi pada program ini.
              </p>
              <Link to="/BukuKendali" className="mt-2 inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-sm font-extrabold text-white">
                Buka Buku Kendali Kelas
              </Link>
            </div>
          )}
        </>
      )}

      <ActivityFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        habits={as.habits}
        programs={as.programs}
        student={as.me}
        initialHabit={initialHabit}
        onSaved={refetch}
      />
    </div>
  );
}