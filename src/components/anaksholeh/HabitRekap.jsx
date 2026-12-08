import React from 'react';
import { habitProgress, rangeFor } from '@/lib/anaksholeh/progress';
import CircularProgress from './CircularProgress';

const COLORS = {
  emerald: 'text-emerald-500', teal: 'text-teal-500', amber: 'text-amber-500',
  orange: 'text-orange-500', blue: 'text-blue-500', rose: 'text-rose-500', violet: 'text-violet-500',
};

export default function HabitRekap({ logs = [], habits = [], mode = 'mingguan', title = 'Progres Minggu Ini' }) {
  const range = rangeFor(mode);
  const data = habitProgress(logs, habits, range);

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-base font-bold text-gray-800">{title}</p>
        <span className="text-xs text-slate-400">
          {range.start === range.end ? range.start : `${range.start} s.d. ${range.end}`}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {data.map(({ habit, done, target, pct }) => (
          <CircularProgress
            key={habit.kode}
            value={pct}
            size="sm"
            label={habit.nama.split(' ')[0]}
            sublabel={pct === null ? undefined : `${done}/${target}`}
            colorClass={COLORS[habit.warna] || COLORS.emerald}
          />
        ))}
      </div>
      <p className="mt-2 text-xs leading-snug text-slate-400">
        Progress = aktivitas terverifikasi ÷ target kebiasaan. Indikator konsistensi, bukan penilaian mutlak akhlak atau keimanan.
      </p>
    </div>
  );
}