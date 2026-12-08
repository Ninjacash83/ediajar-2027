import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, CalendarDays, BarChart3, User, FileQuestion } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function BottomNav({ onUjian, onProfil }) {
  const { pathname } = useLocation();
  const active = (path) => pathname === path;
  const base = 'flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-extrabold transition';

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/70 bg-white/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-end">
        <Link to="/StudentDashboard" className={cn(base, active('/StudentDashboard') ? 'text-violet-700' : 'text-slate-400')}>
          <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', active('/StudentDashboard') && 'bg-violet-100')}>
            <Home className="h-5 w-5" />
          </span>
          Beranda
        </Link>
        <Link to="/PublicSchedule" className={cn(base, active('/PublicSchedule') ? 'text-blue-600' : 'text-slate-400')}>
          <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', active('/PublicSchedule') && 'bg-blue-100')}>
            <CalendarDays className="h-5 w-5" />
          </span>
          Jadwal
        </Link>

        <div className="relative flex justify-center">
          <button
            onClick={onUjian}
            className="absolute -top-7 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-purple-700 text-white shadow-lg shadow-violet-500/40 ring-4 ring-white transition active:scale-95"
            aria-label="Ujian"
          >
            <FileQuestion className="h-5 w-5" />
          </button>
          <span className="pb-2 pt-8 text-[11px] font-extrabold text-violet-600">Ujian</span>
        </div>

        <Link to="/PublicGradeLedger" className={cn(base, active('/PublicGradeLedger') ? 'text-amber-600' : 'text-slate-400')}>
          <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', active('/PublicGradeLedger') && 'bg-amber-100')}>
            <BarChart3 className="h-5 w-5" />
          </span>
          Nilai
        </Link>
        <button onClick={onProfil} className={cn(base, 'text-emerald-600')}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100">
            <User className="h-5 w-5" />
          </span>
          Profil
        </button>
      </div>
    </nav>
  );
}