import React from 'react';
import { cn } from '@/lib/utils';

const SIZES = { sm: 56, md: 76, lg: 96 };

export default function CircularProgress({ value, size = 'md', label, sublabel, colorClass = 'text-emerald-500' }) {
  const px = SIZES[size] || SIZES.md;
  const stroke = size === 'lg' ? 8 : 6;
  const radius = (px - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const hasValue = value !== null && value !== undefined;
  const pct = hasValue ? Math.max(0, Math.min(100, value)) : 0;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: px, height: px }}>
        <svg width={px} height={px} className="-rotate-90">
          <circle cx={px / 2} cy={px / 2} r={radius} strokeWidth={stroke} className="fill-none stroke-slate-200" />
          {hasValue && (
            <circle
              cx={px / 2}
              cy={px / 2}
              r={radius}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (pct / 100) * circumference}
              className={cn('fill-none transition-all duration-700', colorClass, 'stroke-current')}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-sm font-extrabold text-slate-800">{hasValue ? `${pct}%` : '—'}</span>
          {sublabel && <span className="text-[11px] font-semibold text-gray-500">{sublabel}</span>}
        </div>
      </div>
      {label && <span className="max-w-[86px] text-center text-xs font-bold leading-tight text-gray-600">{label}</span>}
    </div>
  );
}