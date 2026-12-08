import React from 'react';
import { cn } from '@/lib/utils';

export default function AnakSholehHeader({
  label = 'ANAK SHOLEH · 7 KAIH & LKS DIGITAL',
  title,
  description,
  actions,
  icon: Icon,
  accent = 'from-emerald-700 to-teal-600',
}) {
  return (
    <div className="mb-4 rounded-xl border border-gray-100 bg-white p-4 shadow-sm lg:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          {Icon && (
            <span className={cn('flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm', accent)}>
              <Icon className="h-6 w-6" />
            </span>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{label}</p>
            <h1 className="text-2xl font-bold text-gray-800 lg:text-3xl">{title}</h1>
            {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}