import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock, MapPin, User, CalendarDays } from 'lucide-react';

const toMin = (t) => {
  const [h, m] = String(t || '0:0').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

const STATUS_STYLE = {
  Berlangsung: 'bg-emerald-50 text-emerald-600',
  Berikutnya: 'bg-blue-50 text-blue-600',
  Selesai: 'bg-slate-100 text-slate-500',
};

const ATT_STYLE = {
  Hadir: { chip: 'bg-emerald-500', label: 'Hadir', dot: 'bg-emerald-400' },
  Izin: { chip: 'bg-blue-500', label: 'Izin', dot: 'bg-blue-400' },
  Sakit: { chip: 'bg-amber-500', label: 'Sakit', dot: 'bg-amber-400' },
  Alpa: { chip: 'bg-rose-500', label: 'Tidak Hadir', dot: 'bg-rose-400' },
};

export default function TodaySection({ loading, items = [], attendance, studentWord, onOpenAttendance }) {
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const jumlahPelajaran = items.filter((i) => i.jenis === 'Pelajaran').length;
  const att = attendance ? ATT_STYLE[attendance.status] || ATT_STYLE.Hadir : null;

  return (
    <section className="space-y-2.5">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-800">Hari ini</h2>
          <p className="text-[11px] text-slate-500">
            {loading ? 'Memuat jadwal…' : `${jumlahPelajaran} pelajaran`}
          </p>
        </div>
        <Link to="/PublicSchedule" className="flex items-center gap-0.5 text-xs font-semibold text-blue-600">
          Jadwal
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Kehadiran hari ini */}
      <button
        onClick={onOpenAttendance}
        className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-left shadow-sm ring-1 ring-black/[0.03] transition active:scale-[0.99]"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-white ${att ? att.chip : 'bg-slate-300'}`}>
            <Clock className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-700">
              Kehadiran {studentWord} — {att ? att.label : 'Belum tercatat'}
            </p>
            <p className="truncate text-[11px] text-slate-500">
              Masuk {attendance?.jam_masuk || '-'} · Pulang {attendance?.jam_pulang || '-'}
            </p>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 flex-shrink-0 text-slate-400" />
      </button>

      {/* Daftar jadwal */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/[0.03]">
        {loading ? (
          <div className="space-y-2 p-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex animate-pulse items-center gap-3 rounded-xl bg-slate-50 p-3">
                <div className="h-9 w-12 rounded-lg bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-2.5 w-2/3 rounded bg-slate-200" />
                  <div className="h-2 w-1/3 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
            <CalendarDays className="h-8 w-8 text-slate-300" />
            <p className="text-xs font-semibold text-slate-600">Tidak ada jadwal hari ini</p>
            <p className="text-[11px] text-slate-400">Nikmati waktu istirahat, jadwal akan tampil otomatis.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((item) => {
              const status = item.jenis !== 'Pelajaran'
                ? item.jenis
                : nowMin > toMin(item.selesai)
                  ? 'Selesai'
                  : nowMin >= toMin(item.mulai)
                    ? 'Berlangsung'
                    : 'Berikutnya';
              return (
                <li key={item.id} className={`flex gap-3 px-3.5 py-3 ${status === 'Berlangsung' ? 'bg-emerald-50/50' : ''}`}>
                  <div className="w-[52px] flex-shrink-0 text-center">
                    <p className="text-xs font-bold text-slate-700">{item.mulai}</p>
                    <p className="text-[10px] text-slate-400">{item.selesai}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-xs font-bold text-slate-800">{item.title}</p>
                      <span className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold ${STATUS_STYLE[status] || 'bg-violet-50 text-violet-600'}`}>
                        {status}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] text-slate-500">
                      {item.guru && (
                        <span className="flex items-center gap-1"><User className="h-3 w-3" />{item.guru}</span>
                      )}
                      {item.ruang && (
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{item.ruang}</span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}