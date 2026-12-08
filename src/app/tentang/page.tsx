'use client';

import React from 'react';
import { Building2, ShieldCheck, CheckCircle2, Milestone } from 'lucide-react';
import PromoShell from '@/components/promo/PromoShell';
import { useLandingConfig } from '@/services/landingConfigService';

export default function TentangPage() {
  const { config } = useLandingConfig();
  const { about } = config;

  return (
    <PromoShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
            <Building2 className="w-3.5 h-3.5" />
            {about.companyName}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            {about.headline}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">{about.description}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 space-y-3">
            <h2 className="font-extrabold text-lg text-slate-900">Visi &amp; Misi</h2>
            <p className="text-sm font-semibold text-[#2563EB]">{about.vision}</p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 pt-1">
              {about.missions.map((m) => (
                <li key={m} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] flex-shrink-0 mt-0.5" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 space-y-3">
            <h2 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#10B981]" />
              Legalitas &amp; Keamanan
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
              {about.legality.map((l) => (
                <li key={l} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2563EB] flex-shrink-0 mt-0.5" />
                  <span>{l}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 space-y-4">
          <h2 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
            <Milestone className="w-5 h-5 text-[#2563EB]" />
            Roadmap Produk EDIAJAR
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {about.roadmap.map((r) => (
              <div key={r.quarter} className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-extrabold text-[#2563EB]">{r.quarter}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                    {r.status}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900">{r.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PromoShell>
  );
}
