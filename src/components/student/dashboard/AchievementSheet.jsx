import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X, Star, Trophy } from 'lucide-react';

export default function AchievementSheet({ open, onClose, siswaId }) {
  const { data: achievements = [], isLoading } = useQuery({
    queryKey: ['studentAchievements', siswaId],
    queryFn: () => base44.entities.StudentAchievement.filter({ siswa_id: siswaId }),
    enabled: open && !!siswaId,
  });

  if (!open) return null;

  const totalPoin = achievements.reduce((sum, a) => sum + (Number(a.poin_prestasi) || 0), 0);
  const sorted = [...achievements].sort((a, b) => new Date(b.tanggal_lomba || b.created_date) - new Date(a.tanggal_lomba || a.created_date));

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-slate-50">
      <div className="flex flex-shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500" aria-label="Tutup">
          <X className="h-4 w-4" />
        </button>
        <div>
          <p className="text-base font-bold text-slate-800">Poin & Prestasi</p>
          <p className="text-[11px] text-slate-500">Prestasi yang tercatat atas nama saya</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto max-w-2xl space-y-4 pb-10">
          <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 p-4 text-white shadow-lg">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20">
              <Star className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-white/70">Total poin</p>
              <p className="text-2xl font-bold leading-tight">{totalPoin}</p>
            </div>
          </div>

          {isLoading ? (
            <p className="py-6 text-center text-xs text-slate-400">Memuat data…</p>
          ) : sorted.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl bg-white px-4 py-10 text-center shadow-sm ring-1 ring-black/[0.03]">
              <Trophy className="h-8 w-8 text-slate-300" />
              <p className="text-xs font-semibold text-slate-600">Belum ada prestasi tercatat</p>
              <p className="text-[11px] text-slate-400">Prestasi yang diinput sekolah akan muncul di sini.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {sorted.map((a) => (
                <div key={a.id} className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-black/[0.03]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-slate-800">{a.nama_prestasi}</p>
                    <span className="flex-shrink-0 rounded-full bg-pink-50 px-2 py-0.5 text-[10px] font-bold text-pink-600">
                      +{a.poin_prestasi || 0} poin
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {a.jenis_prestasi} · Tingkat {a.tingkat}
                    {a.peringkat ? ` · ${a.peringkat}` : ''}
                  </p>
                  {a.tanggal_lomba && (
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {new Date(a.tanggal_lomba).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}