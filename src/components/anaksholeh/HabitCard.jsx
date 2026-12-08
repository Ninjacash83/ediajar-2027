import React from 'react';
import { ChevronRight } from 'lucide-react';
import { HABIT_ICONS, HABIT_STYLES } from '@/lib/anaksholeh/constants';
import { cn } from '@/lib/utils';

export default function HabitCard({ habit, done = 0, target = 0, pct = null, onClick }) {
  const Icon = HABIT_ICONS[habit.ikon] || HABIT_ICONS.sparkles;
  const style = HABIT_STYLES[habit.warna] || HABIT_STYLES.emerald;

  return (
    <button
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-xl border border-gray-100 bg-white p-3 text-left shadow-sm transition hover:shadow-md active:scale-[0.99]"
    >
      <span className={cn('flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md', style.grad)}>
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[11px] font-extrabold text-slate-500">{habit.urutan}</span>
          <p className="truncate text-base font-bold text-gray-800">{habit.nama}</p>
        </div>
        <p className="mt-0.5 line-clamp-1 text-sm text-gray-500">{habit.deskripsi}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div className={cn('h-full rounded-full transition-all', style.bar)} style={{ width: `${pct === null ? 0 : pct}%` }} />
          </div>
          <span className="whitespace-nowrap text-xs font-bold text-gray-500">
            {pct === null ? `${done} aktivitas` : `${done}/${target} · ${pct}%`}
          </span>
        </div>
      </div>
      <ChevronRight className="h-4 w-4 flex-shrink-0 text-slate-300" />
    </button>
  );
}