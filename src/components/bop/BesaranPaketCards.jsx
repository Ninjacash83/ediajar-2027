import React from 'react';
import { Banknote } from 'lucide-react';

// Tema warna per paket (mengikuti gambar referensi)
const PAKET_THEME = {
  'Paket A': {
    iconBg: 'bg-[#7f56d9]',
    heading: 'text-[#7f56d9]',
    amount: 'text-[#4c1d95]',
    cardBg: 'bg-[#faf5ff]',
    border: 'border-[#e9d5ff]',
    pillBg: 'bg-[#f3e8ff]',
    pillText: 'text-[#7f56d9]',
    multiplier: 'text-gray-500',
  },
  'Paket B': {
    iconBg: 'bg-[#10b981]',
    heading: 'text-[#10b981]',
    amount: 'text-[#065f46]',
    cardBg: 'bg-[#ecfdf5]',
    border: 'border-[#a7f3d0]',
    pillBg: 'bg-[#d1fae5]',
    pillText: 'text-[#10b981]',
    multiplier: 'text-gray-500',
  },
  'Paket C': {
    iconBg: 'bg-[#f59e0b]',
    heading: 'text-[#f59e0b]',
    amount: 'text-[#92400e]',
    cardBg: 'bg-[#fffbeb]',
    border: 'border-[#fde68a]',
    pillBg: 'bg-[#fef3c7]',
    pillText: 'text-[#f59e0b]',
    multiplier: 'text-gray-500',
  },
};

const DEFAULT_THEME = PAKET_THEME['Paket C'];

export default function BesaranPaketCards({ paketList, bopPerPaket, besaranPaket, totalBesaranAll, totalBopCount }) {
  return (
    <div className="mb-8">
      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Banknote className="w-5 h-5 text-emerald-600" />
        Total Besaran BOP per Paket
      </h3>
      <div className={`grid gap-4 ${paketList.length === 1 ? 'grid-cols-1 sm:grid-cols-2' : paketList.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
        {paketList.map(p => {
          const theme = PAKET_THEME[p] || DEFAULT_THEME;
          const data = bopPerPaket[p] || { count: 0, total: 0 };
          const hasBesaran = (besaranPaket[p] || 0) > 0;
          return (
            <div key={p} className={`rounded-2xl border-2 ${theme.border} ${theme.cardBg} p-4 flex items-start gap-3`}>
              <div className={`w-11 h-11 rounded-xl ${theme.iconBg} flex items-center justify-center flex-shrink-0`}>
                <Banknote className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${theme.heading}`}>{p}</p>
                <p className={`text-xl font-bold ${theme.amount} mt-0.5`}>Rp {(data.total || 0).toLocaleString('id-ID')}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${theme.pillBg} ${theme.pillText}`}>
                    {data.count} WB BOP
                  </span>
                  <span className={`text-xs ${theme.multiplier}`}>
                    {hasBesaran ? `× Rp ${besaranPaket[p].toLocaleString('id-ID')}` : '× Besaran belum diatur'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold opacity-90">Total Keseluruhan BOP</p>
          <p className="text-xs opacity-80 mt-0.5">{totalBopCount} WB BOP (semua paket)</p>
        </div>
        <p className="text-2xl font-bold">Rp {(totalBesaranAll || 0).toLocaleString('id-ID')}</p>
      </div>
    </div>
  );
}