'use client';

import React from 'react';
import { ExternalLink, BookOpen, MessageCircle, CalendarDays } from 'lucide-react';
import type { SPMBData, TemplateMode } from '@/data/demoSchoolData';

interface SchoolSPMBProps {
  spmb: SPMBData | null | undefined;
  template: TemplateMode;
  highContrast?: boolean;
}

export default function SchoolSPMB({
  spmb,
  template,
  highContrast = false,
}: SchoolSPMBProps) {
  if (!spmb || !spmb.steps || spmb.steps.length === 0) return null;

  const isAsri = template === 'asri';

  return (
    <section
      id="spmb"
      className={`py-14 scroll-mt-32 border-y ${
        highContrast
          ? 'bg-black text-white border-yellow-400'
          : isAsri
            ? 'bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 border-emerald-100'
            : 'bg-gradient-to-br from-blue-50/70 via-white to-indigo-50/40 border-slate-200/80'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {spmb.statusLabel}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white text-slate-700 border border-slate-200">
                {spmb.academicYear}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200">
                {spmb.quotaLabel}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{spmb.heading}</h2>
            <p
              className={`text-sm sm:text-base leading-relaxed ${
                highContrast ? 'text-yellow-100' : 'text-slate-600'
              }`}
            >
              {spmb.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={spmb.registerUrl}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white shadow-sm transition-all ${
                  isAsri
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-[#2563EB] hover:bg-blue-700'
                }`}
              >
                Daftar di formulir resmi
                <ExternalLink className="w-4 h-4" />
              </a>
              <a
                href={spmb.guideUrl}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <BookOpen className="w-4 h-4 text-[#2563EB]" />
                Panduan SPMB 2026/2027
              </a>
              <a
                href={spmb.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                Tanya panitia
              </a>
            </div>
          </div>

          {/* Right Column: JADWAL TAHAPAN Timeline Card */}
          <div className="lg:col-span-6">
            <div
              className={`rounded-3xl border p-6 sm:p-7 shadow-md ${
                highContrast
                  ? 'bg-black text-white border-yellow-400'
                  : 'bg-white border-slate-200/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <CalendarDays
                    className={`w-4 h-4 ${isAsri ? 'text-emerald-600' : 'text-[#2563EB]'}`}
                  />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    JADWAL TAHAPAN
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  Daring 24 Jam
                </span>
              </div>

              <ol className="relative space-y-6 before:content-[''] before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {spmb.steps.map((item) => (
                  <li key={item.step} className="relative pl-11">
                    <span
                      className={`absolute left-0 top-0.5 w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold border-2 ${
                        item.status === 'aktif'
                          ? isAsri
                            ? 'bg-emerald-600 text-white border-emerald-200'
                            : 'bg-[#2563EB] text-white border-blue-200'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {item.step}
                    </span>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-bold text-sm">{item.title}</h4>
                      {item.status === 'aktif' && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Berlangsung
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-xs font-semibold mt-0.5 ${
                        isAsri ? 'text-emerald-700' : 'text-[#2563EB]'
                      }`}
                    >
                      {item.dateRange}
                    </p>
                    <p
                      className={`text-xs mt-1 leading-relaxed ${
                        highContrast ? 'text-yellow-100' : 'text-slate-600'
                      }`}
                    >
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
