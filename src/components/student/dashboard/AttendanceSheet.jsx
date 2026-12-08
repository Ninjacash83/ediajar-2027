import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X, CalendarCheck2 } from 'lucide-react';

const BADGE = {
  Hadir: 'bg-emerald-100 text-emerald-700',
  Izin: 'bg-blue-100 text-blue-700',
  Sakit: 'bg-amber-100 text-amber-700',
  Alpa: 'bg-rose-100 text-rose-700',
};

export default function AttendanceSheet({ open, onClose, siswaId, studentWord }) {
  const { data: records = [], isLoading } = useQuery({
    queryKey: ['studentAttendanceHistory', siswaId],
    queryFn: () => base44.entities.StudentAttendance.filter({ siswa_id: siswaId }, '-tanggal'),
    enabled: open && !!siswaId,
  });

  if (!open) return null;

  const bulanIni = new Date().toISOString().slice(0, 7);
  const bulanRecords = records.filter((r) => String(r.tanggal || '').slice(0, 7) === bulanIni);
  const rekap = ['Hadir', 'Izin', 'Sakit', 'Alpa'].map((s) => ({
    status: s,
    jumlah: bulanRecords.filter((r) => r.status === s).length,
  }));
  const today = new Date().toISOString().slice(0, 10);
  const hariIni = records.find((r) => r.tanggal === today);

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-slate-50">
      <div className="flex flex-shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500" aria-label="Tutup">
          <X className="h-4 w-4" />
        </button>
        <div>
          <p className="text-base font-bold text-slate-800">Absensi Saya</p>
          <p className="text-[11px] text-slate-500">Rekap kehadiran {studentWord.toLowerCase()}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto max-w-2xl space-y-4 pb-10">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/[0.03]">
            <p className="text-xs font-bold text-slate-700">Hari ini</p>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {hariIni ? hariIni.status : 'Belum tercatat'}
            </p>
            <div className="mt-2 flex gap-4 text-[11px] text-slate-500">
              <span>Masuk: <b className="text-slate-700">{hariIni?.jam_masuk || '-'}</b></span>
              <span>Pulang: <b className="text-slate-700">{hariIni?.jam_pulang || '-'}</b></span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {rekap.map((r) => (
              <div key={r.status} className="rounded-2xl bg-white px-2 py-3 text-center shadow-sm ring-1 ring-black/[0.03]">
                <p className="text-lg font-bold text-slate-800">{r.jumlah}</p>
                <p className="text-[10px] font-semibold text-slate-500">{r.status}</p>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/[0.03]">
            <p className="border-b border-slate-100 px-4 py-2.5 text-xs font-bold text-slate-700">Riwayat terbaru</p>
            {isLoading ? (
              <p className="px-4 py-6 text-center text-xs text-slate-400">Memuat data…</p>
            ) : records.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                <CalendarCheck2 className="h-8 w-8 text-slate-300" />
                <p className="text-xs text-slate-500">Belum ada data kehadiran.</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {records.slice(0, 30).map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <div>
                      <p className="text-xs font-semibold text-slate-700">
                        {new Date(r.tanggal).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}
                      </p>
                      <p className="text-[10px] text-slate-400">Masuk {r.jam_masuk || '-'} · Pulang {r.jam_pulang || '-'}</p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${BADGE[r.status] || 'bg-slate-100 text-slate-600'}`}>
                      {r.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}