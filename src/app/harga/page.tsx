'use client';

import React, { useState } from 'react';
import { CheckCircle2, MessageSquare, Calculator } from 'lucide-react';
import PromoShell from '@/components/promo/PromoShell';
import { useLandingConfig } from '@/services/landingConfigService';

export default function HargaPage() {
  const { config } = useLandingConfig();
  const [billing, setBilling] = useState<'monthly' | 'annual'>('annual');
  const [studentCount, setStudentCount] = useState<number>(
    config.pricing.calculator.defaultStudents
  );

  const estimatedMonthly = studentCount * config.pricing.calculator.pricePerStudentPerMonth;

  return (
    <PromoShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Header & Billing Toggle */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Paket &amp; Harga Transparan untuk Setiap Skala Sekolah
          </h1>
          <div className="inline-flex items-center bg-white border border-slate-200 p-1 rounded-full shadow-xs">
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                billing === 'monthly' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
              }`}
            >
              Bulanan
            </button>
            <button
              type="button"
              onClick={() => setBilling('annual')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                billing === 'annual' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
              }`}
            >
              Tahunan (Hemat 20%)
            </button>
          </div>
        </div>

        {/* 4 Pricing Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {config.pricing.tiers.map((tier) => {
            const price = billing === 'annual' ? Math.round(tier.annualPrice / 12) : tier.monthlyPrice;
            return (
              <div
                key={tier.id}
                className={`rounded-3xl border p-6 flex flex-col justify-between ${
                  tier.popular
                    ? 'bg-slate-900 text-white border-[#2563EB] shadow-xl ring-2 ring-[#2563EB]/30'
                    : 'bg-white text-slate-900 border-slate-200/80 shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h2 className="font-extrabold text-lg">{tier.name}</h2>
                    {tier.popular && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950">
                        Paling Populer
                      </span>
                    )}
                  </div>
                  <p className={`text-xs ${tier.popular ? 'text-slate-300' : 'text-slate-500'}`}>
                    {tier.subtitle}
                  </p>
                  <p className="mt-5 text-2xl font-extrabold tabular-nums">
                    {price === 0 ? 'Gratis' : `Rp ${price.toLocaleString('id-ID')}`}
                    {price > 0 && <span className="text-xs font-medium opacity-70"> /bln</span>}
                  </p>
                  <ul className="mt-5 space-y-2.5 text-xs">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#10B981] flex-shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={`https://wa.me/${config.global.whatsappNumber}?text=${encodeURIComponent(
                    `Halo tim EDIAJAR, saya tertarik dengan paket ${tier.name}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`mt-6 w-full text-center py-2.5 rounded-xl text-xs font-bold transition-colors ${
                    tier.popular
                      ? 'bg-[#2563EB] hover:bg-blue-500 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
                  }`}
                >
                  {tier.ctaLabel}
                </a>
              </div>
            );
          })}
        </div>

        {/* Interactive Cost Calculator & WhatsApp 2-Way Block */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-7 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 text-[#2563EB] font-bold text-sm">
              <Calculator className="w-5 h-5" />
              Kalkulator Estimasi Biaya Sekolah
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold mb-2">
                <span>Jumlah Siswa Aktif</span>
                <span className="text-[#2563EB]">{studentCount} siswa</span>
              </div>
              <input
                type="range"
                min={config.pricing.calculator.minStudents}
                max={config.pricing.calculator.maxStudents}
                step={25}
                value={studentCount}
                onChange={(e) => setStudentCount(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>
            <div className="rounded-2xl bg-blue-50/70 border border-blue-200/70 p-4">
              <p className="text-xs text-slate-600">Estimasi investasi setara per bulan:</p>
              <p className="text-2xl font-extrabold text-[#2563EB] mt-1 tabular-nums">
                Rp {estimatedMonthly.toLocaleString('id-ID')} / bulan
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Rekomendasi paket:{' '}
                <strong>
                  {studentCount <= 150
                    ? 'Pilot Gratis'
                    : studentCount <= 600
                      ? 'Reguler'
                      : 'Pro Ekosistem'}
                </strong>
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-emerald-50/70 border border-emerald-200/70 p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
              <MessageSquare className="w-5 h-5" />
              {config.pricing.whatsappHighlight.title}
            </div>
            <p className="text-xs text-emerald-900/80 leading-relaxed">
              {config.pricing.whatsappHighlight.addonNote}
            </p>
            <div className="rounded-2xl bg-white border border-emerald-200 p-4 space-y-2">
              <div className="flex justify-end">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                  {config.pricing.whatsappHighlight.menuSimulationPrompt}
                </span>
              </div>
              <p className="text-xs text-slate-700 whitespace-pre-line bg-slate-50 p-3 rounded-xl">
                {config.pricing.whatsappHighlight.menuSimulationReply}
              </p>
            </div>
          </div>
        </div>
      </div>
    </PromoShell>
  );
}
