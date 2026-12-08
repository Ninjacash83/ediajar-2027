import React from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, ChevronRight } from 'lucide-react';

export default function QuickAccess({ items = [], onSemuaMenu }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-base font-extrabold text-transparent">
          Akses cepat
        </h2>
        <button
          onClick={onSemuaMenu}
          className="flex items-center gap-0.5 text-[13px] font-bold text-blue-600 transition active:scale-95"
        >
          Semua menu
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
        {items.map((item) => {
          const Icon = item.icon;
          const inner = (
            <>
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.gradient} shadow-lg shadow-slate-900/15 ring-2 ring-white transition group-hover:scale-105`}>
                <Icon className="h-6 w-6 text-white" />
              </span>
              <span className="text-center text-xs font-extrabold leading-tight text-slate-700">{item.label}</span>
            </>
          );
          const base = 'group flex flex-col items-center gap-2 rounded-2xl bg-white px-2 py-3 shadow-sm ring-1 ring-black/[0.04] transition hover:shadow-md active:scale-95';
          if (item.to) {
            return <Link key={item.label} to={item.to} className={base}>{inner}</Link>;
          }
          return (
            <button key={item.label} onClick={item.onClick} className={base}>
              {inner}
            </button>
          );
        })}

        <button
          onClick={onSemuaMenu}
          className="group flex flex-col items-center gap-2 rounded-2xl bg-white px-2 py-3 shadow-sm ring-1 ring-black/[0.03] transition active:scale-95"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 shadow-lg shadow-slate-900/20 ring-2 ring-white transition group-hover:scale-105">
            <LayoutGrid className="h-6 w-6 text-white" />
          </span>
          <span className="text-center text-xs font-extrabold leading-tight text-slate-700">Semua Menu</span>
        </button>
      </div>
    </section>
  );
}