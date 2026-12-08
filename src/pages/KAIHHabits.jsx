import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Target, CheckCircle2, Plus, History, BookHeart } from 'lucide-react';
import moment from 'moment';
import { base44 } from '@/api/base44Client';
import useAnakSholeh from '@/components/anaksholeh/useAnakSholeh';
import HabitCard from '@/components/anaksholeh/HabitCard';
import ActivityFormDialog from '@/components/anaksholeh/ActivityFormDialog';
import AnakSholehHeader from '@/components/anaksholeh/AnakSholehHeader';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { habitProgress, rangeFor } from '@/lib/anaksholeh/progress';
import { HABIT_ICONS, HABIT_STYLES, STATUS_STYLE } from '@/lib/anaksholeh/constants';

export default function KAIHHabits() {
  const as = useAnakSholeh();
  const week = rangeFor('mingguan');
  const [detail, setDetail] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [initialHabit, setInitialHabit] = useState('');

  const { data: logs = [], refetch } = useQuery({
    queryKey: ['as-habit-logs', as.me?.id, week.start],
    queryFn: async () => (await base44.entities.KAIHActivityLog.filter(
      { siswa_id: as.me.id }, { sort: '-tanggal', limit: 200 }
    ))?.items || [],
    enabled: !!as.me?.id,
  });

  const progress = habitProgress(logs, as.habits, week);
  const habitLogs = detail ? logs.filter((l) => l.habit_kode === detail.kode) : [];
  const varian = detail ? (detail.varian_indikator || []).find((v) => v.agama === as.me?.agama) : null;
  const indikatorUtama = varian?.indikator || detail?.indikator || [];

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-10">
      <AnakSholehHeader
        icon={BookHeart}
        label="Anak Sholeh · 7 KAIH"
        title="Tujuh Kebiasaan Anak Indonesia Hebat"
        description="Kebiasaan universal untuk semua siswa, tanpa membedakan agama dan keyakinan — indikator ibadah menyesuaikan agama siswa."
      />

      {!as.me?.id && (
        <p className="rounded-xl border border-gray-100 bg-white p-4 text-sm text-gray-500 shadow-sm">
          Pilih siswa pada menu lain untuk melihat progress. Kartu kebiasaan tetap dapat dibuka untuk melihat indikator dan target.
        </p>
      )}

      <div className="space-y-2">
        {progress.map(({ habit, done, target, pct }) => (
          <HabitCard key={habit.kode} habit={habit} done={done} target={target} pct={pct} onClick={() => setDetail(habit)} />
        ))}
      </div>

      <Dialog open={!!detail} onOpenChange={(v) => !v && setDetail(null)}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-base font-extrabold">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white ${(HABIT_STYLES[detail.warna] || HABIT_STYLES.emerald).grad}`}>
                    {React.createElement(HABIT_ICONS[detail.ikon] || HABIT_ICONS.sparkles, { className: 'h-4 w-4' })}
                  </span>
                  {detail.urutan}. {detail.nama}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <p className="text-xs text-slate-600">{detail.deskripsi}</p>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-emerald-50 p-2 text-center">
                    <p className="text-xs font-bold text-emerald-700">Target Harian</p>
                    <p className="text-sm font-extrabold text-emerald-800">{detail.target_harian || 1}x</p>
                  </div>
                  <div className="rounded-xl bg-teal-50 p-2 text-center">
                    <p className="text-xs font-bold text-teal-700">Target Mingguan</p>
                    <p className="text-sm font-extrabold text-teal-800">{detail.target_mingguan || 0}x</p>
                  </div>
                </div>

                <div>
                  <p className="mb-1 flex items-center gap-1 text-xs font-extrabold text-slate-700">
                    <Target className="h-3.5 w-3.5" /> Indikator
                    {varian && <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold text-amber-600">{as.me?.agama}</span>}
                  </p>
                  <ul className="space-y-1">
                    {indikatorUtama.map((i) => (
                      <li key={i} className="flex items-start gap-1.5 text-sm text-slate-600">
                        <CheckCircle2 className="mt-0.5 h-3 w-3 flex-shrink-0 text-emerald-500" /> {i}
                      </li>
                    ))}
                  </ul>
                </div>

                {as.me?.id && (
                  <>
                    <button
                      onClick={() => { setInitialHabit(detail.kode); setFormOpen(true); }}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-2.5 text-xs font-extrabold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Isi Aktivitas Kebiasaan Ini
                    </button>
                    <div>
                      <p className="mb-1 flex items-center gap-1 text-xs font-extrabold text-slate-700"><History className="h-3.5 w-3.5" /> Riwayat</p>
                      {habitLogs.length === 0 ? (
                        <p className="rounded-xl bg-slate-50 p-2 text-sm text-slate-400">Belum ada riwayat.</p>
                      ) : (
                        <ul className="space-y-1">
                          {habitLogs.slice(0, 8).map((l) => (
                            <li key={l.id} className="rounded-xl bg-slate-50 p-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-500">{moment(l.tanggal).format('DD MMM YYYY')}</span>
                                <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${STATUS_STYLE[l.status] || STATUS_STYLE.Draft}`}>{l.status}</span>
                              </div>
                              <p className="text-sm text-slate-700">{l.aktivitas}</p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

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