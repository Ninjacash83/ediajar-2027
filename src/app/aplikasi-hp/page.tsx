'use client';

import React, { useState } from 'react';
import { Smartphone, CheckCircle2, ExternalLink } from 'lucide-react';
import PromoShell from '@/components/promo/PromoShell';
import { useLandingConfig } from '@/services/landingConfigService';

export default function AplikasiHpPage() {
  const { config } = useLandingConfig();
  const [selectedRoleId, setSelectedRoleId] = useState<string>(config.mobileApp.roles[0]?.id || 'guru');

  const activeRole =
    config.mobileApp.roles.find((r) => r.id === selectedRoleId) || config.mobileApp.roles[0];

  return (
    <PromoShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
            <Smartphone className="w-3.5 h-3.5" />
            Android &middot; iOS &middot; PWA
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            {config.mobileApp.headline}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">{config.mobileApp.subheadline}</p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href={config.mobileApp.androidUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              Google Play Store <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={config.mobileApp.iosUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              Apple App Store <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={config.mobileApp.pwaUrl}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
            >
              Buka Versi Web / PWA
            </a>
          </div>
        </div>

        {/* 5 Role Selector Tabs */}
        <div className="flex flex-wrap justify-center gap-2">
          {config.mobileApp.roles.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedRoleId(r.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                activeRole.id === r.id
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {r.roleName}
            </button>
          ))}
        </div>

        {/* Active Role Showcase Card */}
        {activeRole && (
          <div className="rounded-3xl bg-white border border-slate-200/80 p-7 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#10B981]">
                Peran: {activeRole.roleName}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {activeRole.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{activeRole.summary}</p>
              <ul className="space-y-2.5 pt-2">
                {activeRole.checklist.map((c) => (
                  <li key={c} className="flex items-center gap-2 text-sm font-medium text-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-[#10B981] flex-shrink-0" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="mx-auto max-w-[280px] rounded-[2.2rem] bg-slate-950 p-3 shadow-2xl border-4 border-slate-800">
                <div className="rounded-[1.6rem] bg-slate-900 p-4 text-white space-y-3">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>EDIAJAR App</span>
                    <span className="text-emerald-400 font-bold">{activeRole.roleName}</span>
                  </div>
                  {activeRole.screens.map((scr, i) => (
                    <div
                      key={scr}
                      className="rounded-xl bg-white/10 border border-white/10 p-3 space-y-1"
                    >
                      <p className="text-[10px] text-blue-300 font-bold">Layar 0{i + 1}</p>
                      <p className="text-xs font-bold">{scr}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PromoShell>
  );
}
