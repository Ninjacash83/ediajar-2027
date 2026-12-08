'use client';

import React from 'react';
import {
  ArrowRight,
  Award,
  Users,
  GraduationCap,
  School,
  MessageCircle,
  Megaphone,
  Download,
  MessageSquareText,
  FileCheck2,
  Phone,
  ClipboardList,
} from 'lucide-react';
import type {
  HeroStyle,
  SchoolLiveStats,
  SchoolProfileData,
  TemplateMode,
} from '@/data/demoSchoolData';

interface SchoolHeroProps {
  profile: SchoolProfileData;
  stats: SchoolLiveStats;
  template: TemplateMode;
  heroStyle: HeroStyle;
  reduceMotion?: boolean;
  highContrast?: boolean;
}

const QUICK_SERVICES = [
  { label: 'Info SPMB', href: '#spmb', icon: ClipboardList },
  { label: 'Pengumuman', href: '#pengumuman', icon: Megaphone },
  { label: 'Pusat Unduhan', href: '#kontak', icon: Download },
  { label: 'Aspirasi', href: '#kontak', icon: MessageSquareText },
  { label: 'Maklumat Pelayanan', href: '#kontak', icon: FileCheck2 },
  { label: 'Kontak', href: '#kontak', icon: Phone },
];

export default function SchoolHero({
  profile,
  stats,
  template,
  heroStyle,
  reduceMotion = false,
  highContrast = false,
}: SchoolHeroProps) {
  const isAsri = template === 'asri';
  const isWibawa = template === 'wibawa';
  const isMeridian = template === 'meridian';

  const primaryBtnClass = isAsri
    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20'
    : 'bg-[#2563EB] hover:bg-blue-700 text-white shadow-md shadow-blue-600/20';

  const pillBadgeClass = highContrast
    ? 'bg-yellow-400 text-black'
    : isAsri
      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
      : 'bg-blue-50 text-[#2563EB] border border-blue-200';

  // Full Photo Hero Variant
  if (heroStyle === 'fullphoto') {
    return (
      <section id="beranda" className="relative overflow-hidden">
        <div className="relative min-h-[500px] lg:min-h-[560px] flex items-center">
          <img
            src={profile.heroImage}
            alt={profile.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-slate-900/40" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full text-white">
            <div className="max-w-2xl space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white/15 backdrop-blur-sm border border-white/25">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                {profile.jenjang} &middot; {profile.city}
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                {profile.name}
              </h1>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {profile.tagline}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#spmb"
                  className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all ${primaryBtnClass}`}
                >
                  Daftar SPMB 2026/2027
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={`https://wa.me/${profile.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/25 backdrop-blur-sm transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  Tanya via WhatsApp
                </a>
              </div>

              <div className="flex flex-wrap gap-3 pt-4">
                <div className="px-4 py-2.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
                  <p className="text-xl font-extrabold tabular-nums">{stats.activeStudents}</p>
                  <p className="text-[11px] text-slate-200">Siswa aktif</p>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
                  <p className="text-xl font-extrabold tabular-nums">{stats.teachers}</p>
                  <p className="text-[11px] text-slate-200">Guru</p>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20">
                  <p className="text-xl font-extrabold tabular-nums">{stats.classes}</p>
                  <p className="text-[11px] text-slate-200">Rombongan belajar</p>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-emerald-500/20 backdrop-blur-md border border-emerald-300/30 flex items-center gap-2">
                  <Award className="w-5 h-5 text-emerald-300" />
                  <div>
                    <p className="text-xs font-extrabold">{profile.accreditation}</p>
                    <p className="text-[10px] text-emerald-200">{profile.accreditationNote}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Identitas Centered Variant
  if (heroStyle === 'identitas') {
    return (
      <section
        id="beranda"
        className={`py-14 lg:py-20 border-b ${
          highContrast
            ? 'bg-black text-white border-yellow-400'
            : isAsri
              ? 'bg-gradient-to-b from-emerald-50/70 to-white border-emerald-100'
              : 'bg-gradient-to-b from-blue-50/60 to-white border-slate-200/70'
        }`}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${pillBadgeClass}`}>
              &bull; {profile.jenjang} &middot; {profile.city}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
              <Award className="w-3.5 h-3.5 text-amber-600" />
              {profile.accreditation}
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            {profile.name}
          </h1>
          <p className={`text-sm sm:text-lg max-w-2xl mx-auto leading-relaxed ${highContrast ? 'text-yellow-100' : 'text-slate-600'}`}>
            {profile.tagline}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#spmb"
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all ${primaryBtnClass}`}
            >
              Daftar SPMB 2026/2027
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={`https://wa.me/${profile.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 transition-all"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              Tanya via WhatsApp
            </a>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto pt-6">
            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs text-slate-900">
              <p className="text-2xl font-extrabold text-[#2563EB] tabular-nums">{stats.activeStudents}</p>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">Siswa aktif</p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs text-slate-900">
              <p className="text-2xl font-extrabold text-[#10B981] tabular-nums">{stats.teachers}</p>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">Guru</p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs text-slate-900">
              <p className="text-2xl font-extrabold text-indigo-600 tabular-nums">{stats.classes}</p>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">Rombongan belajar</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Default & Editorial Split Hero
  const isEditorial = heroStyle === 'editorial';

  return (
    <section
      id="beranda"
      className={`relative overflow-hidden ${
        highContrast
          ? 'bg-black text-white'
          : isAsri
            ? 'bg-gradient-to-b from-emerald-50/60 via-[#F8FAFC] to-[#F8FAFC]'
            : isMeridian
              ? 'bg-gradient-to-br from-slate-50 via-blue-50/40 to-emerald-50/30'
              : 'bg-gradient-to-b from-white via-[#F8FAFC] to-[#F8FAFC]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${
            isEditorial ? 'lg:flex-row-reverse' : ''
          }`}
        >
          {/* Left Column */}
          <div className={`lg:col-span-6 space-y-5 ${isEditorial ? 'lg:order-2' : ''}`}>
            <span
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${pillBadgeClass}`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isAsri ? 'bg-emerald-500' : 'bg-[#2563EB]'
                }`}
              />
              {profile.jenjang} &middot; {profile.city}
            </span>

            <h1
              className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] ${
                isEditorial ? 'font-serif' : ''
              }`}
            >
              {profile.name}
            </h1>

            <p
              className={`text-sm sm:text-base lg:text-lg leading-relaxed ${
                highContrast ? 'text-yellow-100' : 'text-slate-600'
              }`}
            >
              {profile.tagline}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#spmb"
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold ${
                  reduceMotion ? '' : 'transition-all hover:-translate-y-0.5'
                } ${primaryBtnClass}`}
              >
                Daftar SPMB 2026/2027
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/${profile.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border transition-colors ${
                  highContrast
                    ? 'border-yellow-400 text-yellow-300 hover:bg-yellow-400 hover:text-black'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                }`}
              >
                <MessageCircle className="w-4 h-4 text-[#10B981]" />
                Tanya via WhatsApp
              </a>
            </div>

            {/* Accreditation Badge Card */}
            <div className="pt-2">
              <div
                className={`inline-flex items-center gap-3.5 px-4 py-3 rounded-2xl border shadow-xs ${
                  highContrast
                    ? 'bg-black border-yellow-400 text-white'
                    : 'bg-white border-slate-200/80 text-slate-900'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    isAsri
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold tracking-wide uppercase">
                    {profile.accreditation}
                  </p>
                  <p className={`text-xs ${highContrast ? 'text-yellow-200' : 'text-slate-500'}`}>
                    {profile.accreditationNote} &middot; NPSN {profile.npsn}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Photo + Floating Live Stat Cards */}
          <div className={`lg:col-span-6 relative ${isEditorial ? 'lg:order-1' : ''}`}>
            <div className="relative rounded-3xl overflow-hidden shadow-xl border border-slate-200/80 aspect-[4/3]">
              <img
                src={profile.heroImage}
                alt={profile.name}
                className={`w-full h-full object-cover ${
                  reduceMotion ? '' : 'transition-transform duration-700 hover:scale-105'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
            </div>

            {/* Floating Live Stat Cards synced from Data Induk */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 -mt-10 sm:-mt-12 mx-3 sm:mx-5 relative z-10">
              <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/80 p-3 sm:p-4 shadow-lg text-slate-900">
                <div className="flex items-center gap-1.5 text-[#2563EB] mb-1">
                  <GraduationCap className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Data Induk
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-extrabold tabular-nums">
                  {stats.activeStudents}
                </p>
                <p className="text-[11px] sm:text-xs font-semibold text-slate-500">Siswa aktif</p>
              </div>

              <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/80 p-3 sm:p-4 shadow-lg text-slate-900">
                <div className="flex items-center gap-1.5 text-[#10B981] mb-1">
                  <Users className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Pendidik
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-extrabold tabular-nums">{stats.teachers}</p>
                <p className="text-[11px] sm:text-xs font-semibold text-slate-500">Guru</p>
              </div>

              <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/80 p-3 sm:p-4 shadow-lg text-slate-900">
                <div className="flex items-center gap-1.5 text-indigo-600 mb-1">
                  <School className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Rombel
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-extrabold tabular-nums">{stats.classes}</p>
                <p className="text-[11px] sm:text-xs font-semibold text-slate-500">
                  Rombongan belajar
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Optional 6-column Quick Service Strip (in Wibawa mode) */}
        {isWibawa && (
          <div className="mt-10 pt-6 border-t border-slate-200/80">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {QUICK_SERVICES.map((svc) => (
                <a
                  key={svc.label}
                  href={svc.href}
                  className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-xs font-semibold shadow-xs transition-all ${
                    highContrast
                      ? 'bg-black border-yellow-400 text-yellow-300 hover:bg-yellow-400 hover:text-black'
                      : 'bg-white border-slate-200/80 text-slate-700 hover:border-blue-300 hover:text-[#2563EB] hover:shadow-sm'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center flex-shrink-0">
                    <svc.icon className="w-4 h-4" />
                  </div>
                  <span className="truncate">{svc.label}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
