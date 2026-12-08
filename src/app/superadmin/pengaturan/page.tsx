'use client';

import React, { useState } from 'react';
import {
  Settings,
  AlertTriangle,
  Palette,
  Sliders,
  Database,
  ScrollText,
  Save,
} from 'lucide-react';
import { toast } from 'sonner';
import SuperadminShell from '@/components/superadmin/SuperadminShell';
import { EDIAJAR_TEMPLATES } from '@/data/ediajarTemplates';

export default function SuperadminPengaturanPage() {
  const [appName, setAppName] = useState('EDIAJAR');
  const [tagline, setTagline] = useState('Ekosistem Digital Manajemen Sekolah & e-Humas Indonesia');
  const [officialWa, setOfficialWa] = useState('6281234567890');
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const [enabledTemplates, setEnabledTemplates] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(EDIAJAR_TEMPLATES.map((t) => [t.id, true]))
  );

  const [featureFlags, setFeatureFlags] = useState({
    aiModulAjar: true,
    cbt2Engine: true,
    eHumasWebsiteStudio: true,
    rfidFingerprintSync: true,
    impersonateSupport: true,
  });

  const auditLogs = [
    { time: '2026-12-07 22:15', actor: 'Superadmin', action: 'Memperbarui 8 template khas EDIAJAR' },
    { time: '2026-12-07 21:40', actor: 'Superadmin', action: 'Verifikasi koneksi WhatsApp Gateway' },
    { time: '2026-12-07 20:10', actor: 'Superadmin', action: 'Perpanjangan paket Pro Ekosistem — SMK Kimia Dharma Bhakti' },
  ];

  return (
    <SuperadminShell
      title="Setingan Aplikasi Global"
      subtitle="Identitas platform, Mode Maintenance, 8 Template Website Sekolah, Feature Flags & Backup"
      actions={
        <button
          type="button"
          onClick={() => toast.success('Pengaturan global platform berhasil disimpan')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
        >
          <Save className="w-3.5 h-3.5" />
          Simpan Pengaturan
        </button>
      }
    >
      <div className="space-y-5">
        {/* Top Row: Identity & Maintenance Mode */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-7 rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Settings className="w-4 h-4 text-indigo-400" />
              Identitas Aplikasi Global
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Nama Platform</label>
                <input
                  type="text"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Kontak WhatsApp Resmi</label>
                <input
                  type="text"
                  value={officialWa}
                  onChange={(e) => setOfficialWa(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Tagline Global</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              />
            </div>
          </section>

          <section className="lg:col-span-5 rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  Mode Maintenance Global
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMaintenanceMode((v) => !v);
                    toast.warning(
                      !maintenanceMode
                        ? 'Mode Maintenance diaktifkan (hanya Superadmin yang bisa akses)'
                        : 'Mode Maintenance dimatikan — platform kembali online'
                    );
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                    maintenanceMode
                      ? 'bg-rose-500 text-white'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {maintenanceMode ? 'MAINTENANCE AKTIF' : 'ONLINE'}
                </button>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Menampilkan halaman pemeliharaan sementara di seluruh tenant sekolah selama migrasi database atau pembaruan besar.
              </p>
            </div>

            <button
              type="button"
              onClick={() => toast.success('Snapshot backup database global berhasil dijadwalkan')}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700"
            >
              <Database className="w-4 h-4 text-amber-400" />
              Jalankan Backup Database Global
            </button>
          </section>
        </div>

        {/* Manajemen 8 Template Website Sekolah */}
        <section className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Palette className="w-4 h-4 text-amber-400" />
              Manajemen 8 Template Website Sekolah (e-Humas)
            </div>
            <span className="text-xs text-slate-400">
              {Object.values(enabledTemplates).filter(Boolean).length} / {EDIAJAR_TEMPLATES.length} aktif
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {EDIAJAR_TEMPLATES.map((tpl) => {
              const active = !!enabledTemplates[tpl.id];
              return (
                <div
                  key={tpl.id}
                  className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full flex-shrink-0 border border-white/40"
                      style={{ backgroundColor: tpl.colors.primary }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{tpl.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{tpl.target}</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() =>
                      setEnabledTemplates((prev) => ({ ...prev, [tpl.id]: !prev[tpl.id] }))
                    }
                    className="h-4 w-4 rounded border-slate-700 text-indigo-600"
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* Feature Flags & Audit Log */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Sliders className="w-4 h-4 text-indigo-400" />
              Feature Flags Global
            </div>
            {(
              [
                ['aiModulAjar', 'Modul Ajar AI & Generator Soal'],
                ['cbt2Engine', 'EDIAJAR CBT 2.0 Engine'],
                ['eHumasWebsiteStudio', 'e-Humas Website Studio & Buku Tamu QR'],
                ['rfidFingerprintSync', 'Sinkronisasi IoT RFID & Fingerprint'],
                ['impersonateSupport', 'Mode Impersonate Bantuan Teknis'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-200 cursor-pointer"
              >
                <span className="font-semibold">{label}</span>
                <input
                  type="checkbox"
                  checked={featureFlags[key]}
                  onChange={() =>
                    setFeatureFlags((prev) => ({ ...prev, [key]: !prev[key] }))
                  }
                  className="h-4 w-4 rounded border-slate-700 text-indigo-600"
                />
              </label>
            ))}
          </section>

          <section className="rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <ScrollText className="w-4 h-4 text-emerald-400" />
              Audit Log Aktivitas Platform
            </div>
            <div className="space-y-2">
              {auditLogs.map((log, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-slate-900/70 border border-slate-800 p-3 text-xs"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span className="font-bold text-amber-300">{log.actor}</span>
                    <span className="font-mono">{log.time}</span>
                  </div>
                  <p className="text-slate-200">{log.action}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </SuperadminShell>
  );
}
