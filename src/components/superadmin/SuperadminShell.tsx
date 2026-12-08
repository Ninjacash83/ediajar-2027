'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  FileText,
  Plug,
  Settings,
  Search,
  ShieldCheck,
  X,
  ExternalLink,
  LogOut,
  Home,
  BookOpen,
  ClipboardCheck,
  Wallet,
  Globe,
} from 'lucide-react';
import RoleGuard from '@/components/rbac/RoleGuard';
import RoleSimulationSwitcher from '@/components/rbac/RoleSimulationSwitcher';
import { useRoleMenu } from '@/hooks/useRoleMenu';
import type { RoleMenuItem } from '@/config/rolePermissions';

const ICON_MAP: Record<RoleMenuItem['iconName'], React.ComponentType<{ className?: string }>> = {
  layout: LayoutDashboard,
  building: Building2,
  users: Users,
  file: FileText,
  plug: Plug,
  settings: Settings,
  home: Home,
  book: BookOpen,
  clipboard: ClipboardCheck,
  wallet: Wallet,
  globe: Globe,
};

interface SuperadminShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export default function SuperadminShell({
  title,
  subtitle,
  actions,
  children,
}: SuperadminShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, menuItems } = useRoleMenu();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const cmdInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (cmdOpen) {
      setTimeout(() => cmdInputRef.current?.focus(), 40);
    } else {
      setCmdQuery('');
    }
  }, [cmdOpen]);

  const commandItems = [
    ...menuItems,
    { id: 'ext-dashboard', label: 'Tenant Dashboard Sekolah', href: '/Dashboard', iconName: 'home' as const },
    { id: 'ext-studio', label: 'e-Humas Website Studio', href: '/dashboard/e-humas/studio', iconName: 'globe' as const },
    { id: 'ext-demo', label: 'Demo Website Sekolah (8 Template)', href: '/demo-sekolah', iconName: 'globe' as const },
  ].filter((item) =>
    item.label.toLowerCase().includes(cmdQuery.trim().toLowerCase()) ||
    item.href.toLowerCase().includes(cmdQuery.trim().toLowerCase())
  );

  return (
    <RoleGuard allowedRoles={['superadmin']} currentRole={role}>
      <div className="min-h-screen bg-[#090D16] text-slate-100 flex">
        {/* PC / Laptop Full Sidebar (lg+) */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0B1120] border-r border-slate-800/90 z-30">
          <div className="p-5 border-b border-slate-800/90">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-extrabold text-sm text-white tracking-tight truncate">
                  EDIAJAR Control
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-400 truncate">
                  Superadmin SaaS
                </p>
              </div>
            </div>
          </div>

          <div className="px-3.5 pt-4">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs text-slate-400 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="w-3.5 h-3.5" />
                Lompat Menu...
              </span>
              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-semibold text-slate-300 border border-slate-700">
                Ctrl K
              </span>
            </button>
          </div>

          <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
            <p className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Platform Command Center
            </p>
            {menuItems.map((item) => {
              const Icon = ICON_MAP[item.iconName] || LayoutDashboard;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.id}
                  to={item.href}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="p-3.5 border-t border-slate-800/90 space-y-2">
            <Link
              to="/Dashboard"
              className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-800 transition-colors"
            >
              <span>Buka App Sekolah</span>
              <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
            </Link>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem('app_identity');
                localStorage.removeItem('ediajar_simulated_role');
                window.location.href = '/FakeLogin';
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar Sesi
            </button>
          </div>
        </aside>

        {/* Tablet Navigation Rail (md to lg) */}
        <aside className="hidden md:flex lg:hidden flex-col items-center w-20 fixed inset-y-0 bg-[#0B1120] border-r border-slate-800/90 py-4 gap-3 z-30">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-amber-500 flex items-center justify-center text-white">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            title="Pencarian Cepat (Ctrl+K)"
            className="w-11 h-11 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center justify-center text-slate-400"
          >
            <Search className="w-4 h-4" />
          </button>
          <nav className="flex-1 flex flex-col items-center gap-1.5 mt-2">
            {menuItems.map((item) => {
              const Icon = ICON_MAP[item.iconName] || LayoutDashboard;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.id}
                  to={item.href}
                  title={item.label}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 md:pl-20 lg:pl-64 flex flex-col min-w-0 pb-20 md:pb-8">
          {/* Top Command Bar */}
          <header className="sticky top-0 z-20 bg-[#090D16]/90 backdrop-blur-md border-b border-slate-800/90 px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight truncate">
                    {title}
                  </h1>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-400/30">
                    PT. Hanjuang Cipta Gemilang
                  </span>
                </div>
                {subtitle && <p className="text-xs text-slate-400 mt-0.5 truncate">{subtitle}</p>}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCmdOpen(true)}
                  className="md:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300"
                >
                  <Search className="w-3.5 h-3.5" />
                  Cari
                </button>
                {actions}
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
            {children}
          </main>
        </div>

        {/* Mobile Bottom Navigation (< md) */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0B1120]/95 backdrop-blur-md border-t border-slate-800 px-1.5 py-1.5 flex items-center justify-around gap-0.5 overflow-x-auto">
          {menuItems.map((item) => {
            const Icon = ICON_MAP[item.iconName] || LayoutDashboard;
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.id}
                to={item.href}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold transition-colors ${
                  isActive ? 'text-amber-300 bg-indigo-600/20' : 'text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="truncate max-w-[54px]">{item.label.split(' ')[0]}</span>
              </Link>
            );
          })}
        </nav>

        {/* Command Search Modal (Ctrl+K) */}
        {cmdOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-start justify-center pt-20 p-4"
            onClick={() => setCmdOpen(false)}
          >
            <div
              className="w-full max-w-lg rounded-2xl bg-[#0B1120] border border-slate-700 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
                <Search className="w-4 h-4 text-indigo-400" />
                <input
                  ref={cmdInputRef}
                  type="text"
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && commandItems.length > 0) {
                      navigate(commandItems[0].href);
                      setCmdOpen(false);
                    }
                  }}
                  placeholder="Cari menu Superadmin atau modul sekolah..."
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-2 max-h-72 overflow-y-auto space-y-1">
                {commandItems.map((item) => {
                  const Icon = ICON_MAP[item.iconName] || LayoutDashboard;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        navigate(item.href);
                        setCmdOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-slate-200 hover:bg-indigo-600/20 hover:text-white transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-indigo-400" />
                        {item.label}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{item.href}</span>
                    </button>
                  );
                })}
                {commandItems.length === 0 && (
                  <p className="text-xs text-slate-500 text-center py-6">Menu tidak ditemukan.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Floating 6-Role Dev/Demo Switcher */}
        <RoleSimulationSwitcher />
      </div>
    </RoleGuard>
  );
}
