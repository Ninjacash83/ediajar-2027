import React, { useState } from 'react';
import moment from 'moment';
import { CheckCircle2, RotateCcw, XCircle, MessageSquare } from 'lucide-react';
import { STATUS_STYLE, HABIT_ICONS, HABIT_STYLES } from '@/lib/anaksholeh/constants';
import { Textarea } from '@/components/ui/textarea';
import BuktiLink from './BuktiLink';

export default function ActivityFeed({
  logs = [], habits = [], canVerify = false, canParentVerify = false, onVerify, showStudent = false, emptyText = 'Belum ada aktivitas.',
}) {
  const [activeId, setActiveId] = useState(null);
  const [catatan, setCatatan] = useState('');

  const runVerify = async (log, status, peran) => {
    await onVerify?.(log, status, catatan, peran);
    setActiveId(null);
    setCatatan('');
  };

  if (!logs.length) {
    return <p className="rounded-xl border border-gray-100 bg-white p-6 text-center text-sm text-gray-500 shadow-sm">{emptyText}</p>;
  }

  return (
    <div className="space-y-2">
      {logs.map((log) => {
        const habit = habits.find((h) => h.kode === log.habit_kode);
        const Icon = HABIT_ICONS[habit?.ikon] || HABIT_ICONS.sparkles;
        const style = HABIT_STYLES[habit?.warna] || HABIT_STYLES.emerald;
        const pendingParent = log.status === 'Pending Ortu';
        const pendingTeacher = log.status === 'Pending Guru';

        return (
          <div key={log.id} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex items-start gap-2.5">
              <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white ${style.grad}`}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    {showStudent && <p className="truncate text-sm font-bold text-slate-500">{log.siswa_nama}</p>}
                    <p className="text-sm font-bold text-gray-800">{log.habit_nama || habit?.nama || '-'}</p>
                  </div>
                  <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_STYLE[log.status] || STATUS_STYLE.Draft}`}>
                    {log.status}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-snug text-slate-600">{log.aktivitas}</p>
                {log.indikator?.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {log.indikator.map((t) => (
                      <span key={t} className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">{t}</span>
                    ))}
                  </div>
                )}
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{moment(log.tanggal).format('DD MMM YYYY')}</span>
                  {log.program_nama && <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-600">{log.program_nama}</span>}
                  {log.bukti_urls?.length > 0 && <BuktiLink uri={log.bukti_urls[0].url} />}
                </div>
                {(log.catatan_ortu || log.catatan_guru) && (
                  <div className="mt-1.5 space-y-1 rounded-xl bg-slate-50 p-2 text-xs text-slate-600">
                    {log.catatan_ortu && <p><span className="font-bold">Ortu:</span> {log.catatan_ortu}</p>}
                    {log.catatan_guru && <p><span className="font-bold">Guru:</span> {log.catatan_guru}</p>}
                  </div>
                )}
              </div>
            </div>

            {activeId === log.id ? (
              <div className="mt-2 space-y-2 rounded-xl bg-slate-50 p-2">
                <Textarea rows={2} placeholder="Catatan verifikasi (opsional)" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
                <div className="flex flex-wrap gap-1.5">
                  {canParentVerify && pendingParent && (
                    <button onClick={() => runVerify(log, 'Pending Guru', 'Orang Tua')} className="rounded-lg bg-amber-500 px-2.5 py-1.5 text-sm font-bold text-white">
                      Verifikasi Orang Tua
                    </button>
                  )}
                  {canVerify && (
                    <button onClick={() => runVerify(log, 'Approved', 'Guru')} className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-sm font-bold text-white">
                      Setujui
                    </button>
                  )}
                  <button onClick={() => runVerify(log, 'Revisi', canVerify ? 'Guru' : 'Orang Tua')} className="rounded-lg bg-orange-500 px-2.5 py-1.5 text-sm font-bold text-white">
                    Minta Revisi
                  </button>
                  {canVerify && (
                    <button onClick={() => runVerify(log, 'Ditolak', 'Guru')} className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-sm font-bold text-white">
                      Tolak
                    </button>
                  )}
                  <button onClick={() => { setActiveId(null); setCatatan(''); }} className="rounded-lg bg-white px-2.5 py-1.5 text-sm font-bold text-slate-500 ring-1 ring-slate-200">
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              ((canParentVerify && pendingParent) || (canVerify && (pendingParent || pendingTeacher))) && (
                <button
                  onClick={() => { setActiveId(log.id); setCatatan(''); }}
                  className="mt-2 inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2 py-1 text-xs font-bold text-white"
                >
                  <MessageSquare className="h-3 w-3" /> Verifikasi
                </button>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}

export function VerifyLegend() {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
      <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-emerald-500" /> Approved = masuk progress</span>
      <span className="inline-flex items-center gap-1"><RotateCcw className="h-3 w-3 text-orange-500" /> Revisi</span>
      <span className="inline-flex items-center gap-1"><XCircle className="h-3 w-3 text-rose-500" /> Ditolak</span>
    </div>
  );
}