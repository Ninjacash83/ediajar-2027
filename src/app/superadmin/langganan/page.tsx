'use client';

import React, { useState } from 'react';
import {
  Building2,
  CreditCard,
  CheckCircle2,
  PauseCircle,
  RefreshCw,
  Receipt,
  Plus,
} from 'lucide-react';
import { toast } from 'sonner';
import SuperadminShell from '@/components/superadmin/SuperadminShell';

type PlanTier = 'Pilot Gratis' | 'Reguler' | 'Pro Ekosistem' | 'Yayasan';
type TenantStatus = 'Aktif' | 'Pilot' | 'Suspend';

interface TenantItem {
  id: string;
  name: string;
  subdomain: string;
  plan: PlanTier;
  monthlyPrice: number;
  waQuota: number;
  aiQuota: number;
  expiresAt: string;
  status: TenantStatus;
}

interface InvoiceItem {
  id: string;
  invoiceNo: string;
  schoolName: string;
  plan: PlanTier;
  amount: number;
  date: string;
  status: 'Lunas' | 'Menunggu';
}

const INITIAL_TENANTS: TenantItem[] = [
  {
    id: 't-1',
    name: 'SMK Kimia Dharma Bhakti',
    subdomain: 'smkkdb.ediajar.id',
    plan: 'Pro Ekosistem',
    monthlyPrice: 2500000,
    waQuota: 10000,
    aiQuota: 5000,
    expiresAt: '2027-06-30',
    status: 'Aktif',
  },
  {
    id: 't-2',
    name: 'SMP Adz Dzakirin',
    subdomain: 'smpadzdzakirin.ediajar.id',
    plan: 'Reguler',
    monthlyPrice: 1250000,
    waQuota: 5000,
    aiQuota: 2000,
    expiresAt: '2027-03-31',
    status: 'Aktif',
  },
  {
    id: 't-3',
    name: 'Yayasan Pendidikan Cakrawala',
    subdomain: 'cakrawala.ediajar.id',
    plan: 'Yayasan',
    monthlyPrice: 4500000,
    waQuota: 25000,
    aiQuota: 15000,
    expiresAt: '2027-12-31',
    status: 'Aktif',
  },
  {
    id: 't-4',
    name: 'SDN 01 Harapan Bangsa',
    subdomain: 'sdn01hb.ediajar.id',
    plan: 'Pilot Gratis',
    monthlyPrice: 0,
    waQuota: 5000,
    aiQuota: 500,
    expiresAt: '2027-01-15',
    status: 'Pilot',
  },
];

const INITIAL_INVOICES: InvoiceItem[] = [
  {
    id: 'inv-1',
    invoiceNo: 'INV-EDJ-2026-1201',
    schoolName: 'SMK Kimia Dharma Bhakti',
    plan: 'Pro Ekosistem',
    amount: 2500000,
    date: '2026-12-01',
    status: 'Lunas',
  },
  {
    id: 'inv-2',
    invoiceNo: 'INV-EDJ-2026-1202',
    schoolName: 'Yayasan Pendidikan Cakrawala',
    plan: 'Yayasan',
    amount: 4500000,
    date: '2026-12-02',
    status: 'Lunas',
  },
  {
    id: 'inv-3',
    invoiceNo: 'INV-EDJ-2026-1203',
    schoolName: 'SMP Adz Dzakirin',
    plan: 'Reguler',
    amount: 1250000,
    date: '2026-12-05',
    status: 'Menunggu',
  },
];

const PLAN_PRICES: Record<PlanTier, number> = {
  'Pilot Gratis': 0,
  Reguler: 1250000,
  'Pro Ekosistem': 2500000,
  Yayasan: 4500000,
};

export default function SuperadminLanggananPage() {
  const [tenants, setTenants] = useState<TenantItem[]>(INITIAL_TENANTS);
  const [invoices] = useState<InvoiceItem[]>(INITIAL_INVOICES);
  const [activeTab, setActiveTab] = useState<'tenants' | 'invoices'>('tenants');

  const updateTenant = (id: string, patch: Partial<TenantItem>, msg: string) => {
    setTenants((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    toast.success(msg);
  };

  const addAddonWA = (tenant: TenantItem) => {
    updateTenant(
      tenant.id,
      { waQuota: tenant.waQuota + 5000 },
      `Add-on +5.000 kuota WA ditambahkan untuk ${tenant.name}`
    );
  };

  return (
    <SuperadminShell
      title="Manajemen Sekolah & Langganan Paket"
      subtitle="Kelola tenant sekolah, paket langganan, kuota WhatsApp/AI, serta riwayat invoice"
      actions={
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('tenants')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              activeTab === 'tenants' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Tenant ({tenants.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('invoices')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              activeTab === 'invoices' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Invoice ({invoices.length})
          </button>
        </div>
      }
    >
      {activeTab === 'tenants' ? (
        <div className="space-y-4">
          {tenants.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-400" />
                  <h3 className="font-bold text-sm sm:text-base text-white">{t.name}</h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      t.status === 'Aktif'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : t.status === 'Pilot'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-400">
                  {t.subdomain} &middot; Aktif s/d {t.expiresAt}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5 text-amber-400" />
                    Rp {t.monthlyPrice.toLocaleString('id-ID')}/bln
                  </span>
                  <span>WA: {t.waQuota.toLocaleString('id-ID')} pesan</span>
                  <span>AI: {t.aiQuota.toLocaleString('id-ID')} kredit</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={t.plan}
                  onChange={(e) => {
                    const nextPlan = e.target.value as PlanTier;
                    updateTenant(
                      t.id,
                      { plan: nextPlan, monthlyPrice: PLAN_PRICES[nextPlan] },
                      `Paket ${t.name} diubah ke ${nextPlan}`
                    );
                  }}
                  className="rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-white px-3 py-2"
                >
                  <option value="Pilot Gratis">Pilot Gratis</option>
                  <option value="Reguler">Reguler</option>
                  <option value="Pro Ekosistem">Pro Ekosistem</option>
                  <option value="Yayasan">Yayasan</option>
                </select>

                <button
                  type="button"
                  onClick={() => addAddonWA(t)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  +5rb WA
                </button>

                <button
                  type="button"
                  onClick={() =>
                    updateTenant(
                      t.id,
                      { expiresAt: '2028-06-30', status: 'Aktif' },
                      `Langganan ${t.name} diperpanjang 1 tahun`
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Perpanjang
                </button>

                <button
                  type="button"
                  onClick={() =>
                    updateTenant(
                      t.id,
                      { status: t.status === 'Suspend' ? 'Aktif' : 'Suspend' },
                      t.status === 'Suspend'
                        ? `${t.name} diaktifkan kembali`
                        : `${t.name} disuspend sementara`
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                >
                  {t.status === 'Suspend' ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Aktifkan
                    </>
                  ) : (
                    <>
                      <PauseCircle className="w-3.5 h-3.5 text-rose-400" />
                      Suspend
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 pr-3">No. Invoice</th>
                <th className="py-2.5 px-3">Sekolah</th>
                <th className="py-2.5 px-3">Paket</th>
                <th className="py-2.5 px-3">Nominal</th>
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 pl-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-800/40">
                  <td className="py-3 pr-3 font-mono font-bold text-indigo-300 flex items-center gap-1.5">
                    <Receipt className="w-3.5 h-3.5" />
                    {inv.invoiceNo}
                  </td>
                  <td className="py-3 px-3 font-semibold text-white">{inv.schoolName}</td>
                  <td className="py-3 px-3 text-slate-300">{inv.plan}</td>
                  <td className="py-3 px-3 font-bold tabular-nums text-amber-300">
                    Rp {inv.amount.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-3 text-slate-400">{inv.date}</td>
                  <td className="py-3 pl-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        inv.status === 'Lunas'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SuperadminShell>
  );
}
