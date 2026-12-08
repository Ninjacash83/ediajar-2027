import React from 'react';
import { CreditCard, Wallet } from 'lucide-react';

const ITEMS = [
  { key: 'payment', label: 'Pembayaran', icon: CreditCard, gradient: 'from-emerald-500 to-teal-600', iconBg: 'bg-white/25' },
  { key: 'savings', label: 'Tabungan', icon: Wallet, gradient: 'from-blue-500 to-indigo-600', iconBg: 'bg-white/25' },
  { key: 'emoney', label: 'E-Money', icon: CreditCard, gradient: 'from-violet-500 to-fuchsia-600', iconBg: 'bg-white/25' },
];

export default function KeuanganRow({ onOpen }) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {ITEMS.map((item) => (
        <button
          key={item.key}
          onClick={() => onOpen(item.key)}
          className={`flex items-center gap-2 rounded-2xl bg-gradient-to-br ${item.gradient} px-3 py-2.5 text-left shadow-md transition active:scale-95`}
        >
          <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}>
            <item.icon className="h-4 w-4 text-white" />
          </span>
          <span className="min-w-0">
            <span className="block text-[9px] font-semibold uppercase tracking-wide text-white/70">Keuangan</span>
            <span className="block truncate text-xs font-extrabold text-white">{item.label}</span>
          </span>
        </button>
      ))}
    </div>
  );
}