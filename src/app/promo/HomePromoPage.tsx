'use client';

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  MessageSquare,
  Smartphone,
  ChevronDown,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import PromoShell from '@/components/promo/PromoShell';
import { useLandingConfig } from '@/services/landingConfigService';

export default function HomePromoPage() {
  const { config } = useLandingConfig();
  const [openFaq, setOpenFaq] = useState<string | null>(config.faqs[0]?.id || null);

  const sectionRenderers: Record<string, () => React.ReactNode> = {
    hero: () => (
      <section key="hero" className="relative overflow-hidden bg-gradient-to-b from-white via-blue-50/40 to-[#F8FAFC] border-b border-slate-200/80 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            {config.hero.trustBadges.map((b) => (
              <span
                key={b}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-700 shadow-xs"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
                {b}
              </span>
            ))}
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-[1.1]">
            {config.hero.headline}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            {config.hero.subheadline}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={config.hero.primaryCtaHref}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-600/20"
            >
              {config.hero.primaryCtaLabel}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={config.hero.secondaryCtaHref}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold text-sm"
            >
              {config.hero.secondaryCtaLabel}
            </Link>
          </div>
        </div>
      </section>
    ),

    painPoints: () => (
      <section key="painPoints" className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-slate-900 mb-8">
          {config.hero.painPointsTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {config.hero.painPoints.map((pp) => (
            <div key={pp.title} className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
                <AlertCircle className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900">{pp.title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{pp.detail}</p>
            </div>
          ))}
        </div>
      </section>
    ),

    modules: () => (
      <section key="modules" id="fitur" className="py-14 bg-white border-y border-slate-200/80 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              4 Kategori &middot; 17+ Modul Terintegrasi
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
              Semua Kebutuhan Operasional Sekolah dalam Satu Platform
            </h2>
          </div>

          <div className="space-y-8">
            {config.moduleCategories
              .filter((c) => c.enabled)
              .map((cat) => (
                <div key={cat.id}>
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                    {cat.name}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {cat.modules
                      .filter((m) => m.enabled)
                      .map((mod) => (
                        <Link
                          key={mod.id}
                          to={mod.href}
                          className="group rounded-2xl bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-blue-300 p-5 transition-all hover:shadow-md"
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <p className="font-bold text-sm text-slate-900 group-hover:text-[#2563EB]">
                              {mod.name}
                            </p>
                            {mod.badge && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                                {mod.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{mod.shortDesc}</p>
                        </Link>
                      ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>
    ),

    mobileApp: () => (
      <section key="mobileApp" className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 text-white p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
              <Smartphone className="w-3.5 h-3.5" />
              Aplikasi HP Multi-Peran
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">{config.mobileApp.headline}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{config.mobileApp.subheadline}</p>
            <Link
              to="/aplikasi-hp"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
            >
              Jelajahi 5 Peran Aplikasi HP
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-2.5">
            {config.mobileApp.roles.slice(0, 4).map((r) => (
              <div key={r.id} className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                <p className="text-xs font-extrabold text-amber-300">{r.roleName}</p>
                <p className="text-[11px] text-slate-200 mt-1 line-clamp-2">{r.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    ),

    whatsapp: () => (
      <section key="whatsapp" className="py-14 bg-emerald-50/50 border-y border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              <MessageSquare className="w-3.5 h-3.5" />
              WhatsApp 2 Arah Otomatis
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {config.pricing.whatsappHighlight.title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Hingga <strong>{config.pricing.whatsappHighlight.premiumTriggers} pemicu otomatis</strong> (Premium) dan{' '}
              <strong>{config.pricing.whatsappHighlight.completeTriggers} pemicu</strong> (Lengkap) dengan kuota{' '}
              <strong>{config.pricing.whatsappHighlight.quotaComplete.toLocaleString('id-ID')}</strong> s/d{' '}
              <strong>{config.pricing.whatsappHighlight.quotaPremium.toLocaleString('id-ID')} pesan/bulan</strong>.
            </p>
            <Link to="/harga" className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:underline">
              Lihat simulasi &amp; rincian kuota <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-5 rounded-2xl bg-white border border-emerald-200 p-5 shadow-sm space-y-3">
            <div className="flex justify-end">
              <span className="px-3.5 py-2 rounded-2xl rounded-tr-sm bg-emerald-600 text-white text-xs font-bold">
                {config.pricing.whatsappHighlight.menuSimulationPrompt}
              </span>
            </div>
            <div className="rounded-2xl rounded-tl-sm bg-slate-100 p-3.5 text-xs text-slate-700 whitespace-pre-line leading-relaxed">
              {config.pricing.whatsappHighlight.menuSimulationReply}
            </div>
          </div>
        </div>
      </section>
    ),

    faq: () => (
      <section key="faq" id="faq" className="py-14 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-slate-900 mb-7">
          Pertanyaan yang Sering Diajukan
        </h2>
        <div className="space-y-3">
          {config.faqs.map((faq) => {
            const isOpen = openFaq === faq.id;
            return (
              <div key={faq.id} className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-3"
                >
                  <span className="font-bold text-sm text-slate-900">{faq.question}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-600 border-t border-slate-100 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    ),

    ctaBanner: () => (
      <section key="ctaBanner" className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-[#2563EB] to-indigo-700 text-white p-8 sm:p-10 text-center space-y-4 shadow-xl">
          <Sparkles className="w-7 h-7 text-amber-300 mx-auto" />
          <h2 className="text-2xl sm:text-3xl font-extrabold">Siap Transformasi Digital Sekolah Anda?</h2>
          <p className="text-sm text-blue-100 max-w-xl mx-auto">
            Coba langsung demo 8 template website sekolah atau masuk ke dashboard interaktif EDIAJAR.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link to="/demo-sekolah" className="px-5 py-2.5 rounded-xl bg-white text-[#2563EB] font-bold text-xs">
              Buka Demo Sekolah
            </Link>
            <Link to="/masuk" className="px-5 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white font-bold text-xs">
              Masuk Portal
            </Link>
          </div>
        </div>
      </section>
    ),
  };

  return (
    <PromoShell>
      {config.sections
        .filter((s) => s.visible)
        .map((s) => sectionRenderers[s.id]?.())}
    </PromoShell>
  );
}
