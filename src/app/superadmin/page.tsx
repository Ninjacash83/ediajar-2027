'use client';

import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Users,
  Wallet,
  MessageSquare,
  Sparkles,
  Server,
  Activity,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import SuperadminShell from '@/components/superadmin/SuperadminShell';

const PLATFORM_KPIS = [
  {
    label: 'Sekolah Aktif (Tenant)',
    value: '48',
    sub: '+6 sekolah bulan ini',
    icon: Building2,
    accent: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30',
  },
  {
    label: 'Total Siswa & Pengguna',
    value: '34.820',
    sub: '2.140 guru • 32.680 siswa',
    icon: Users,
    accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
  },
  {
    label: 'Pendapatan Langganan (MRR)',
    value: 'Rp 84,5 Jt',
    sub: '+14,2% vs bulan lalu',
    icon: Wallet,
    accent: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
  },
  {
    label: 'Kuota WA & AI Terpakai',
    value: '68%',
    sub: '192rb WA • 41rb AI req',
    icon: Sparkles,
    accent: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30',
  },
];

const SERVER_SERVICES = [
  { name: 'Core API & Database Cluster', status: 'Operasional', latency: '28 ms', uptime: '99.99%' },
  { name: 'WhatsApp Gateway (Fonnte / Kintun)', status: 'Operasional', latency: '112 ms', uptime: '99.92%' },
  { name: 'Payment Gateway (VA & QRIS)', status: 'Operasional', latency: '86 ms', uptime: '99.96%' },
  { name: 'AI Engine (Modul Ajar & Soal)', status: 'Operasional', latency: '420 ms', uptime: '99.88%' },
  { name: 'IoT Proxy RFID & Fingerprint', status: 'Siaga', latency: '44 ms', uptime: '99.95%' },
];

const RECENT_TENANTS = [
  { name: 'SMK Kimia Dharma Bhakti', city: 'Bandung', plan: 'Pro Ekosistem', students: 812, waUsage: '74%', status: 'Aktif' },
  { name: 'SMP Adz Dzakirin', city: 'Garut', plan: 'Reguler', students: 540, waUsage: '52%', status: 'Aktif' },
  { name: 'SMA Unggulan Cakrawala', city: 'Bekasi', plan: 'Yayasan', students: 1240, waUsage: '88%', status: 'Aktif' },
  { name: 'SDN 01 Harapan Bangsa', city: 'Cimahi', plan: 'Pilot Gratis', students: 390, waUsage: '31%', status: 'Pilot' },
];

export default function SuperadminOverviewPage() {
  return (
    <SuperadminShell
      title="Dashboard Overview"
      subtitle="Ringkasan kesehatan platform multi-tenant EDIAJAR secara real-time"
      actions={
        <Link
          to="/superadmin/langganan"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
        >
          Kelola Tenant
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      <div className="space-y-6">
        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {PLATFORM_KPIS.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 shadow-lg hover:border-indigo-500/40 transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-400">{kpi.label}</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5 tabular-nums">
                    {kpi.value}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1.5">{kpi.sub}</p>
                </div>
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${kpi.accent}`}>
                  <kpi.icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quota Bars & Server Health */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Tenant Table */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-bold text-sm text-white">Tenant Sekolah Terbaru</h2>
                <p className="text-xs text-slate-400">Monitoring paket aktif dan pemakaian kuota WA</p>
              </div>
              <Link to="/superadmin/langganan" className="text-xs font-semibold text-indigo-400 hover:underline">
                Lihat semua &rarr;
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 pr-3 font-semibold">Sekolah</th>
                    <th className="py-2.5 px-3 font-semibold">Paket</th>
                    <th className="py-2.5 px-3 font-semibold">Siswa</th>
                    <th className="py-2.5 px-3 font-semibold">Kuota WA</th>
                    <th className="py-2.5 pl-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {RECENT_TENANTS.map((t) => (
                    <tr key={t.name} className="hover:bg-slate-800/40">
                      <td className="py-3 pr-3">
                        <p className="font-bold text-white">{t.name}</p>
                        <p className="text-[11px] text-slate-500">{t.city}</p>
                      </td>
                      <td className="py-3 px-3 text-slate-300 font-medium">{t.plan}</td>
                      <td className="py-3 px-3 tabular-nums text-slate-300">{t.students}</td>
                      <td className="py-3 px-3 tabular-nums text-amber-300 font-semibold">{t.waUsage}</td>
                      <td className="py-3 pl-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Server & API Status */}
          <div className="lg:col-span-5 rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-emerald-400" />
                <h2 className="font-bold text-sm text-white">Status Server &amp; API</h2>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                <Activity className="w-3.5 h-3.5" />
                Semua Normal
              </span>
            </div>

            <div className="space-y-2.5">
              {SERVER_SERVICES.map((svc) => (
                <div
                  key={svc.name}
                  className="rounded-xl bg-slate-900/80 border border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-200 truncate">{svc.name}</p>
                    <p className="text-[11px] text-slate-500">
                      Latency {svc.latency} &middot; Uptime {svc.uptime}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 flex-shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {svc.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3.5 flex items-start gap-2.5 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <p>
                2 sekolah mendekati batas kuota WA 90%. Tinjau add-on di menu{' '}
                <Link to="/superadmin/langganan" className="underline font-bold">
                  Sekolah &amp; Langganan
                </Link>
                .
              </p>
            </div>
          </div>
        </div>

        {/* Quota Summary Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-200">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                Agregat Kuota WhatsApp Bulan Ini
              </span>
              <span className="font-mono text-emerald-300 font-bold">192.400 / 280.000 pesan</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 w-[69%]" />
            </div>
          </div>

          <div className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-200">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                Agregat Kuota AI Engine (Modul Ajar &amp; Bank Soal)
              </span>
              <span className="font-mono text-indigo-300 font-bold">41.200 / 75.000 kredit</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-amber-400 w-[55%]" />
            </div>
          </div>
        </div>
      </div>
    </SuperadminShell>
  );
}
