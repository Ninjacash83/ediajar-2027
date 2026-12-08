import React from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { KEUANGAN_MENU, resolveMenuPath } from '@/lib/studentMenu';

export default function SemuaMenuSheet({ open, onClose, groups = [], mplsLabel, studentData, t, onPip, onKeuangan }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-slate-50">
      <div className="flex flex-shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500" aria-label="Tutup">
          <X className="h-4 w-4" />
        </button>
        <div>
          <p className="text-base font-bold text-slate-800">Semua Menu</p>
          <p className="text-[11px] text-slate-500">Seluruh modul {studentData?.nama ? `untuk ${studentData.nama.split(' ')[0]}` : 'siswa'}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto max-w-4xl space-y-6 pb-10">
          {/* Keuangan */}
          <div>
            <div className="mb-2.5 flex items-center gap-2">
              <span className="text-base">💳</span>
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">Keuangan</h3>
              <div className="h-px flex-1 bg-slate-200" />
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              {KEUANGAN_MENU.map((item) => (
                <button
                  key={item.action}
                  onClick={() => onKeuangan(item.action)}
                  className="flex flex-col items-center gap-2 rounded-2xl bg-white px-2 py-3 shadow-sm ring-1 ring-black/[0.03] transition active:scale-95"
                >
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} shadow-md`}>
                    <item.icon className="h-5 w-5 text-white" />
                  </span>
                  <span className="text-center text-[11px] font-semibold leading-tight text-slate-700">{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          {groups.map((group) => (
            <div key={group.category}>
              <div className="mb-2.5 flex items-center gap-2">
                <span className="text-base">{group.emoji}</span>
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  {group.category.replace(/MPLS/g, mplsLabel)}
                </h3>
                <div className="h-px flex-1 bg-slate-200" />
              </div>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
                {group.items.map((item) => {
                  const tile = (
                    <>
                      <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} shadow-md transition group-hover:scale-105`}>
                        <item.icon className="h-5 w-5 text-white" />
                      </span>
                      <span className="text-center text-[11px] font-semibold leading-tight text-slate-700">
                        {t(item.name.replace(/MPLS/g, mplsLabel))}
                      </span>
                    </>
                  );
                  const cls = 'group flex flex-col items-center gap-2 rounded-2xl bg-white px-2 py-3 shadow-sm ring-1 ring-black/[0.03] transition active:scale-95';
                  if (item.action === 'pip') {
                    return (
                      <button key={item.name} onClick={() => { onClose(); onPip(); }} className={cls}>
                        {tile}
                      </button>
                    );
                  }
                  return (
                    <Link key={item.name + item.path} to={resolveMenuPath(item, studentData)} onClick={onClose} className={cls}>
                      {tile}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}