'use client';

import React, { useState } from 'react';
import { Shield, ChevronUp, ChevronDown, RotateCcw } from 'lucide-react';
import {
  ROLE_PERMISSIONS,
  ROLE_SIMULATION_KEY,
  resolveCurrentUserRole,
  type UserRole,
} from '@/config/rolePermissions';

const ORDERED_ROLES: UserRole[] = [
  'superadmin',
  'yayasan_komite',
  'admin_sekolah',
  'guru',
  'orang_tua',
  'siswa',
];

interface RoleSimulationSwitcherProps {
  onRoleChanged?: (role: UserRole) => void;
}

export default function RoleSimulationSwitcher({
  onRoleChanged,
}: RoleSimulationSwitcherProps) {
  const [open, setOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<UserRole>(() => resolveCurrentUserRole());

  const handleSelectRole = (role: UserRole) => {
    window.localStorage.setItem(ROLE_SIMULATION_KEY, role);
    setActiveRole(role);
    setOpen(false);
    onRoleChanged?.(role);

    const targetHome = ROLE_PERMISSIONS[role].homePath;
    if (role === 'superadmin' && !window.location.pathname.startsWith('/superadmin')) {
      window.location.href = '/superadmin';
      return;
    }
    if (role !== 'superadmin' && window.location.pathname.startsWith('/superadmin')) {
      window.location.reload();
      return;
    }
    if (window.location.pathname === '/FakeLogin') {
      window.location.href = targetHome;
    }
  };

  const handleReset = () => {
    window.localStorage.removeItem(ROLE_SIMULATION_KEY);
    const realRole = resolveCurrentUserRole();
    setActiveRole(realRole);
    setOpen(false);
    onRoleChanged?.(realRole);
    window.location.reload();
  };

  const currentMeta = ROLE_PERMISSIONS[activeRole];

  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 z-50">
      {open && (
        <div className="mb-2 w-64 rounded-2xl bg-slate-950/95 backdrop-blur-md text-white border border-slate-700/80 shadow-2xl p-3 space-y-2">
          <div className="flex items-center justify-between px-1 pb-1.5 border-b border-slate-800">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
              Simulasi Peran (6 Role)
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-white"
              title="Reset ke peran login asli"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
          <div className="space-y-1">
            {ORDERED_ROLES.map((r) => {
              const meta = ROLE_PERMISSIONS[r];
              const isSelected = r === activeRole;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleSelectRole(r)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center justify-between ${
                    isSelected
                      ? r === 'superadmin'
                        ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40 font-bold'
                        : 'bg-indigo-600 text-white font-bold'
                      : 'text-slate-300 hover:bg-slate-800/80'
                  }`}
                >
                  <span>{meta.shortLabel}</span>
                  <span className="text-[10px] opacity-70">{meta.homePath}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-slate-950/95 hover:bg-slate-900 text-white border border-indigo-500/40 shadow-xl text-xs font-bold backdrop-blur-md transition-all"
      >
        <Shield className="w-4 h-4 text-amber-400" />
        <span>Simulasi: {currentMeta.shortLabel}</span>
        {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
