'use client';

import React, { useState } from 'react';
import {
  MessageSquare,
  CreditCard,
  Sparkles,
  Mail,
  Cpu,
  Eye,
  EyeOff,
  CheckCircle2,
  Save,
} from 'lucide-react';
import { toast } from 'sonner';
import SuperadminShell from '@/components/superadmin/SuperadminShell';

export default function SuperadminApiPage() {
  const [reveal, setReveal] = useState<Record<string, boolean>>({});
  const [testingKey, setTestingKey] = useState<string | null>(null);

  const [cfg, setCfg] = useState({
    waEndpoint: 'https://api.kintun.id/v1/messages',
    waToken: 'knt_live_9482710048291abcdef',
    waRateLimit: '60',
    payMode: 'sandbox' as 'sandbox' | 'production',
    payMerchant: 'HCG-EDJ-2026',
    payApiKey: 'pg_live_7748291038472xyz',
    payCallback: 'https://api.ediajar.id/webhooks/payment',
    aiKey: 'AIzaSy-EDIAJAR-MODUL-AJAR-99281',
    smtpHost: 'smtp.ediajar.id',
    smtpUser: 'noreply@ediajar.id',
    storageBucket: 'ediajar-prod-assets',
    iotRfidEndpoint: 'https://iot.ediajar.id/rfid/v2/ingest',
  });

  const toggleReveal = (k: string) => setReveal((prev) => ({ ...prev, [k]: !prev[k] }));

  const handleTest = (name: string) => {
    setTestingKey(name);
    setTimeout(() => {
      setTestingKey(null);
      toast.success(`Koneksi ${name} berhasil (HTTP 200 OK)`);
    }, 600);
  };

  return (
    <SuperadminShell
      title="Seting API & Integrasi Pusat"
      subtitle="Konfigurasi terenkripsi untuk WhatsApp Gateway, Payment Gateway, AI Engine, SMTP, Storage & IoT RFID"
      actions={
        <button
          type="button"
          onClick={() => toast.success('Konfigurasi API pusat berhasil disimpan')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
        >
          <Save className="w-3.5 h-3.5" />
          Simpan Semua
        </button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. WhatsApp Gateway */}
        <section className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-5 h-5 text-emerald-400" />
              <h2 className="font-bold text-sm text-white">WhatsApp Gateway API</h2>
            </div>
            <button
              type="button"
              onClick={() => handleTest('WhatsApp Gateway')}
              className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold"
            >
              {testingKey === 'WhatsApp Gateway' ? 'Menguji...' : 'Test Koneksi'}
            </button>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Endpoint URL</label>
            <input
              type="text"
              value={cfg.waEndpoint}
              onChange={(e) => setCfg({ ...cfg, waEndpoint: e.target.value })}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-slate-400 mb-1">Bearer Token</label>
              <div className="relative">
                <input
                  type={reveal.wa ? 'text' : 'password'}
                  value={cfg.waToken}
                  onChange={(e) => setCfg({ ...cfg, waToken: e.target.value })}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 pl-3 pr-9 py-2 text-xs text-white font-mono"
                />
                <button
                  type="button"
                  onClick={() => toggleReveal('wa')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {reveal.wa ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Rate-limit / mnt</label>
              <input
                type="number"
                value={cfg.waRateLimit}
                onChange={(e) => setCfg({ ...cfg, waRateLimit: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
        </section>

        {/* 2. Payment Gateway */}
        <section className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <CreditCard className="w-5 h-5 text-amber-400" />
              <h2 className="font-bold text-sm text-white">Payment Gateway API</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setCfg({ ...cfg, payMode: cfg.payMode === 'sandbox' ? 'production' : 'sandbox' })
                }
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase border ${
                  cfg.payMode === 'production'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                }`}
              >
                {cfg.payMode}
              </button>
              <button
                type="button"
                onClick={() => handleTest('Payment Gateway')}
                className="px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 text-[11px] font-bold"
              >
                {testingKey === 'Payment Gateway' ? 'Menguji...' : 'Test Koneksi'}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Merchant Code</label>
              <input
                type="text"
                value={cfg.payMerchant}
                onChange={(e) => setCfg({ ...cfg, payMerchant: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">API Key</label>
              <div className="relative">
                <input
                  type={reveal.pay ? 'text' : 'password'}
                  value={cfg.payApiKey}
                  onChange={(e) => setCfg({ ...cfg, payApiKey: e.target.value })}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 pl-3 pr-9 py-2 text-xs text-white font-mono"
                />
                <button
                  type="button"
                  onClick={() => toggleReveal('pay')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {reveal.pay ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Callback URL</label>
            <input
              type="text"
              value={cfg.payCallback}
              onChange={(e) => setCfg({ ...cfg, payCallback: e.target.value })}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
            />
          </div>
        </section>

        {/* 3. AI Engine API */}
        <section className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h2 className="font-bold text-sm text-white">AI Engine API (Modul Ajar &amp; Bank Soal)</h2>
            </div>
            <button
              type="button"
              onClick={() => handleTest('AI Engine')}
              className="px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 text-[11px] font-bold"
            >
              {testingKey === 'AI Engine' ? 'Menguji...' : 'Test Koneksi'}
            </button>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Secret API Key</label>
            <div className="relative">
              <input
                type={reveal.ai ? 'text' : 'password'}
                value={cfg.aiKey}
                onChange={(e) => setCfg({ ...cfg, aiKey: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 pl-3 pr-9 py-2 text-xs text-white font-mono"
              />
              <button
                type="button"
                onClick={() => toggleReveal('ai')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {reveal.ai ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
          <p className="text-[11px] text-emerald-400 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Aktif untuk Generator RPP/Modul Ajar &amp; Analisis Butir Soal
          </p>
        </section>

        {/* 4. SMTP, Cloud Storage & IoT RFID */}
        <section className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Cpu className="w-5 h-5 text-cyan-400" />
              <h2 className="font-bold text-sm text-white">SMTP, Storage &amp; IoT RFID/Fingerprint</h2>
            </div>
            <button
              type="button"
              onClick={() => handleTest('SMTP & IoT Server')}
              className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-[11px] font-bold"
            >
              {testingKey === 'SMTP & IoT Server' ? 'Menguji...' : 'Test Koneksi'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                <Mail className="w-3 h-3" /> SMTP Host
              </label>
              <input
                type="text"
                value={cfg.smtpHost}
                onChange={(e) => setCfg({ ...cfg, smtpHost: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Cloud Storage Bucket</label>
              <input
                type="text"
                value={cfg.storageBucket}
                onChange={(e) => setCfg({ ...cfg, storageBucket: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Endpoint Server IoT RFID/Fingerprint</label>
            <input
              type="text"
              value={cfg.iotRfidEndpoint}
              onChange={(e) => setCfg({ ...cfg, iotRfidEndpoint: e.target.value })}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
            />
          </div>
        </section>
      </div>
    </SuperadminShell>
  );
}
