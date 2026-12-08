import React from 'react';
import { cn } from '@/lib/utils';

export default function StatCard({ title, value, icon: Icon, color = 'emerald', subtitle }) {
  const colorVariants = {
    emerald: 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-emerald-400',
    blue: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-400',
    purple: 'bg-gradient-to-br from-purple-500 to-purple-600 text-white border-purple-400',
    orange: 'bg-gradient-to-br from-orange-500 to-orange-600 text-white border-orange-400',
    pink: 'bg-gradient-to-br from-pink-500 to-pink-600 text-white border-pink-400',
    cyan: 'bg-gradient-to-br from-cyan-500 to-cyan-600 text-white border-cyan-400',
    amber: 'bg-gradient-to-br from-amber-500 to-amber-600 text-white border-amber-400',
    rose: 'bg-gradient-to-br from-rose-500 to-rose-600 text-white border-rose-400',
    indigo: 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-indigo-400',
    teal: 'bg-gradient-to-br from-teal-500 to-teal-600 text-white border-teal-400',
  };

  const iconBgVariants = {
    emerald: 'bg-white/20 backdrop-blur-sm',
    blue: 'bg-white/20 backdrop-blur-sm',
    purple: 'bg-white/20 backdrop-blur-sm',
    orange: 'bg-white/20 backdrop-blur-sm',
    pink: 'bg-white/20 backdrop-blur-sm',
    cyan: 'bg-white/20 backdrop-blur-sm',
    amber: 'bg-white/20 backdrop-blur-sm',
    rose: 'bg-white/20 backdrop-blur-sm',
    indigo: 'bg-white/20 backdrop-blur-sm',
    teal: 'bg-white/20 backdrop-blur-sm',
  };

  return (
    <div className={cn(
      "rounded-2xl p-5 border shadow-sm hover:shadow-md transition-shadow duration-300",
      colorVariants[color]
    )}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-white/85 text-[11px] font-semibold uppercase tracking-wider leading-snug">{title}</p>
          <p className="text-3xl font-bold text-white leading-tight">{value}</p>
          {subtitle && (
            <p className="text-[11px] text-white/75 leading-snug pt-0.5 break-words">{subtitle}</p>
          )}
        </div>
        <div className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0",
          iconBgVariants[color]
        )}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}