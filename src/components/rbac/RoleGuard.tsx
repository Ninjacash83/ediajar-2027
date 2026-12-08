'use client';

import React from 'react';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';
import {
  ROLE_PERMISSIONS,
  resolveCurrentUserRole,
  type UserRole,
} from '@/config/rolePermissions';

interface RoleGuardProps {
  allowedRoles: UserRole[];
  currentRole?: UserRole;
  children: React.ReactNode;
}

export default function RoleGuard({
  allowedRoles,
  currentRole,
  children,
}: RoleGuardProps) {
  const activeRole = currentRole || resolveCurrentUserRole();
  const isAllowed = allowedRoles.includes(activeRole);

  if (!isAllowed) {
    const meta = ROLE_PERMISSIONS[activeRole];
    return (
      <div className="min-h-screen bg-[#090D16] text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl bg-slate-900 border border-slate-800 p-8 text-center shadow-2xl space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-400/30">
              <Lock className="w-3 h-3" />
              RBAC Protected Route
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Akses Khusus Superadmin
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Peran Anda saat ini adalah <strong className="text-white">{meta.label}</strong>.
              Halaman Control Center ini hanya dapat diakses oleh{' '}
              <strong className="text-amber-300">Superadmin Platform</strong> (PT. Hanjuang Cipta
              Gemilang).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <a
              href={meta.homePath}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Beranda
            </a>
            <a
              href="/FakeLogin"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              Ganti Akun Login
            </a>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
