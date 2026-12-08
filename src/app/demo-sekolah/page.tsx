'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Palette,
  Layout,
  Accessibility,
  Contrast,
  Type,
  AlignJustify,
  PauseCircle,
  PlayCircle,
  ArrowLeft,
  RotateCcw,
} from 'lucide-react';
import {
  demoSchoolData,
  type AccessibilitySettings,
  type HeroStyle,
  type TemplateMode,
} from '@/data/demoSchoolData';
import {
  EDIAJAR_TEMPLATES,
  getEdiajarTemplateById,
  type EdiajarTemplate,
} from '@/data/ediajarTemplates';
import SchoolNavbar from '@/components/school-site/SchoolNavbar';
import SchoolHero from '@/components/school-site/SchoolHero';
import SchoolAnnouncements from '@/components/school-site/SchoolAnnouncements';
import SchoolFacilities from '@/components/school-site/SchoolFacilities';
import SchoolPrograms from '@/components/school-site/SchoolPrograms';
import SchoolTestimonials from '@/components/school-site/SchoolTestimonials';
import SchoolGallery from '@/components/school-site/SchoolGallery';
import SchoolNews from '@/components/school-site/SchoolNews';
import SchoolSPMB from '@/components/school-site/SchoolSPMB';
import SchoolContactFooter from '@/components/school-site/SchoolContactFooter';

const HERO_OPTIONS: { id: HeroStyle; label: string }[] = [
  { id: 'default', label: 'Default' },
  { id: 'editorial', label: 'Editorial Terbelah' },
  { id: 'fullphoto', label: 'Foto Penuh' },
  { id: 'identitas', label: 'Identitas' },
];

function mapEdiajarToLayoutMode(tpl: EdiajarTemplate): TemplateMode {
  if (tpl.id === 'laksana') return 'asri';
  if (tpl.id === 'penegak') return 'ramah';
  if (tpl.id === 'pandega' || tpl.id === 'rakit') return 'meridian';
  return 'wibawa';
}

export default function DemoSekolahPage() {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('ramu');
  const [heroStyle, setHeroStyle] = useState<HeroStyle>('default');
  const [a11y, setA11y] = useState<AccessibilitySettings>({
    fontScale: 'normal',
    highContrast: false,
    wideSpacing: false,
    reduceMotion: false,
  });

  // Read ?template=<id> from URL when navigated from /e-humas or Website Studio
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tplParam = params.get('template');
    if (tplParam) {
      const matched = getEdiajarTemplateById(tplParam);
      setSelectedTemplateId(matched.id);
    }
  }, []);

  const activeTemplate = useMemo(
    () => getEdiajarTemplateById(selectedTemplateId),
    [selectedTemplateId]
  );

  const layoutMode: TemplateMode = useMemo(
    () => mapEdiajarToLayoutMode(activeTemplate),
    [activeTemplate]
  );

  // Dynamically apply CSS variables (--school-primary, --school-accent, --school-surface)
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--school-primary', activeTemplate.colors.primary);
    root.style.setProperty('--school-accent', activeTemplate.colors.accent);
    root.style.setProperty('--school-surface', activeTemplate.colors.surface);
    root.style.setProperty('--school-text', activeTemplate.colors.text);

    return () => {
      root.style.removeProperty('--school-primary');
      root.style.removeProperty('--school-accent');
      root.style.removeProperty('--school-surface');
      root.style.removeProperty('--school-text');
    };
  }, [activeTemplate]);

  const data = demoSchoolData;
  const showA11yToolbar = Boolean(activeTemplate.accessibilityBar);

  const containerStyle = {
    '--school-primary': activeTemplate.colors.primary,
    '--school-accent': activeTemplate.colors.accent,
    '--school-surface': activeTemplate.colors.surface,
    '--school-text': activeTemplate.colors.text,
    backgroundColor: a11y.highContrast ? '#000000' : 'var(--school-surface)',
    color: a11y.highContrast ? '#FFFFFF' : 'var(--school-text)',
    fontSize:
      a11y.fontScale === 'xlarge'
        ? '118%'
        : a11y.fontScale === 'large'
          ? '109%'
          : '100%',
    letterSpacing: a11y.wideSpacing ? '0.04em' : undefined,
    lineHeight: a11y.wideSpacing ? 1.85 : undefined,
  } as React.CSSProperties;

  return (
    <div
      data-school-site={activeTemplate.id}
      className="min-h-screen scroll-smooth transition-colors duration-300"
      style={containerStyle}
    >
      {/* Dynamic CSS Variable Theme Mapping for all 8 Signature EDIAJAR Templates */}
      <style>{`
        [data-school-site] .bg-\\[\\#2563EB\\],
        [data-school-site] .bg-teal-600,
        [data-school-site] .bg-emerald-600 {
          background-color: var(--school-primary) !important;
        }
        [data-school-site] .text-\\[\\#2563EB\\],
        [data-school-site] .text-emerald-700 {
          color: var(--school-primary) !important;
        }
        [data-school-site] .border-\\[\\#2563EB\\],
        [data-school-site] .border-l-\\[\\#2563EB\\],
        [data-school-site] .border-l-emerald-500 {
          border-color: var(--school-primary) !important;
        }
        [data-school-site] .bg-\\[\\#0B1B3A\\] {
          background-color: var(--school-primary) !important;
        }
      `}</style>

      {/* 1. LIVE TEMPLATE & ACCESSIBILITY TOOLBAR (8 SIGNATURE EDIAJAR TEMPLATES) */}
      <div className="sticky top-0 z-40 bg-slate-950 text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-[52px] py-2 flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Back + 8 Template Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/e-humas"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">e-Humas</span>
            </a>

            <div className="flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-blue-400 hidden lg:block" />
              <div className="flex flex-wrap items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                {EDIAJAR_TEMPLATES.map((tpl) => {
                  const isActive = tpl.id === activeTemplate.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      title={`${tpl.name} (${tpl.target})`}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                        isActive
                          ? 'text-white shadow-xs'
                          : 'text-slate-300 hover:text-white hover:bg-white/10'
                      }`}
                      style={isActive ? { backgroundColor: tpl.colors.primary } : undefined}
                    >
                      <span
                        className="w-2 h-2 rounded-full flex-shrink-0 border border-white/60"
                        style={{ backgroundColor: tpl.colors.primary }}
                      />
                      <span>{tpl.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Active Target Badge + Hero Style Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border border-white/15 bg-white/5"
              style={{ color: '#fff' }}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: activeTemplate.colors.accent }}
              />
              {activeTemplate.target}
            </span>

            <div className="flex items-center gap-1.5">
              <Layout className="w-3.5 h-3.5 text-emerald-400 hidden sm:block" />
              <select
                value={heroStyle}
                onChange={(e) => setHeroStyle(e.target.value as HeroStyle)}
                aria-label="Pilih gaya hero"
                className="bg-slate-900 text-slate-100 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {HERO_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    Hero: {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Built-in Accessibility Reading Bar — Automatically Enabled for "Penegak" */}
        {showA11yToolbar && (
          <div className="bg-teal-950/95 border-t border-teal-800/80">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-teal-200 font-semibold">
                <Accessibility className="w-4 h-4 text-teal-300" />
                <span>Bilah Alat Baca Aksesibilitas (Penegak — SLB &amp; Inklusi):</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setA11y((prev) => ({
                      ...prev,
                      fontScale:
                        prev.fontScale === 'normal'
                          ? 'large'
                          : prev.fontScale === 'large'
                            ? 'xlarge'
                            : 'normal',
                    }))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold"
                >
                  <Type className="w-3.5 h-3.5" />
                  Ukuran Huruf:{' '}
                  {a11y.fontScale === 'normal'
                    ? 'Normal'
                    : a11y.fontScale === 'large'
                      ? 'Besar'
                      : 'Ekstra'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setA11y((prev) => ({ ...prev, highContrast: !prev.highContrast }))
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${
                    a11y.highContrast
                      ? 'bg-yellow-400 text-black'
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  <Contrast className="w-3.5 h-3.5" />
                  Kontras Tinggi
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setA11y((prev) => ({ ...prev, wideSpacing: !prev.wideSpacing }))
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${
                    a11y.wideSpacing
                      ? 'bg-teal-500 text-white'
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  <AlignJustify className="w-3.5 h-3.5" />
                  Spasi Lebar
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setA11y((prev) => ({ ...prev, reduceMotion: !prev.reduceMotion }))
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${
                    a11y.reduceMotion
                      ? 'bg-amber-400 text-black'
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  {a11y.reduceMotion ? (
                    <PlayCircle className="w-3.5 h-3.5" />
                  ) : (
                    <PauseCircle className="w-3.5 h-3.5" />
                  )}
                  Kurangi Animasi
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setA11y({
                      fontScale: 'normal',
                      highContrast: false,
                      wideSpacing: false,
                      reduceMotion: false,
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-teal-200 font-semibold"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. PUBLIC SCHOOL WEBSITE SECTIONS (10 MODULAR SECTIONS IN ORDER) */}
      <SchoolNavbar
        profile={data.profile}
        template={layoutMode}
        highContrast={a11y.highContrast}
      />

      <main>
        <SchoolHero
          profile={data.profile}
          stats={data.stats}
          template={layoutMode}
          heroStyle={heroStyle}
          reduceMotion={a11y.reduceMotion}
          highContrast={a11y.highContrast}
        />

        <SchoolAnnouncements
          announcements={data.announcements}
          template={layoutMode}
          highContrast={a11y.highContrast}
        />

        <SchoolFacilities
          facilities={data.facilities}
          template={layoutMode}
          highContrast={a11y.highContrast}
        />

        <SchoolPrograms
          programs={data.programs}
          template={layoutMode}
          reduceMotion={a11y.reduceMotion}
          highContrast={a11y.highContrast}
        />

        <SchoolTestimonials
          testimonials={data.testimonials}
          template={layoutMode}
          highContrast={a11y.highContrast}
        />

        <SchoolGallery
          gallery={data.gallery}
          template={layoutMode}
          reduceMotion={a11y.reduceMotion}
          highContrast={a11y.highContrast}
        />

        <SchoolNews
          news={data.news}
          template={layoutMode}
          reduceMotion={a11y.reduceMotion}
          highContrast={a11y.highContrast}
        />

        <SchoolSPMB
          spmb={data.spmb}
          template={layoutMode}
          highContrast={a11y.highContrast}
        />
      </main>

      <SchoolContactFooter
        profile={data.profile}
        template={layoutMode}
        highContrast={a11y.highContrast}
      />
    </div>
  );
}
