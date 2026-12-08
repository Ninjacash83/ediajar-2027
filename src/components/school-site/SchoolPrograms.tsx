'use client';

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { ProgramItem, TemplateMode } from '@/data/demoSchoolData';

interface SchoolProgramsProps {
  programs: ProgramItem[];
  template: TemplateMode;
  reduceMotion?: boolean;
  highContrast?: boolean;
}

export default function SchoolPrograms({
  programs,
  template,
  reduceMotion = false,
  highContrast = false,
}: SchoolProgramsProps) {
  const [activeId, setActiveId] = useState<string>(programs[0]?.id || '');

  if (!programs || programs.length === 0) return null;

  const activeProgram = programs.find((p) => p.id === activeId) || programs[0];
  const isAsri = template === 'asri';

  return (
    <section id="program" className="py-12 lg:py-14 scroll-mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                isAsri ? 'text-emerald-700' : 'text-[#2563EB]'
              }`}
            >
              Kurikulum &amp; Pengembangan Bakat
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1">
              Program Unggulan
            </h2>
          </div>

          {/* Interactive Pill Tabs */}
          <div className="flex flex-wrap gap-2">
            {programs.map((prog) => {
              const isSelected = activeProgram.id === prog.id;
              return (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() => setActiveId(prog.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                    isSelected
                      ? isAsri
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                      : highContrast
                        ? 'bg-black text-yellow-300 border-yellow-400 hover:bg-yellow-400 hover:text-black'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {prog.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured Split Card */}
        <div
          className={`rounded-3xl border overflow-hidden shadow-sm ${
            highContrast
              ? 'bg-black text-white border-yellow-400'
              : 'bg-white border-slate-200/80'
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Info */}
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl font-extrabold tabular-nums text-slate-300">
                    {activeProgram.index}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: activeProgram.dotColor }}
                  />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {activeProgram.category}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {activeProgram.name}
                </h3>
                <p
                  className={`mt-3 text-sm sm:text-base leading-relaxed ${
                    highContrast ? 'text-yellow-100' : 'text-slate-600'
                  }`}
                >
                  {activeProgram.description}
                </p>

                <ul className="mt-5 space-y-2">
                  {activeProgram.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2 text-xs sm:text-sm font-medium">
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] flex-shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7">
                <a
                  href="#spmb"
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                    highContrast
                      ? 'border-yellow-400 text-yellow-300 hover:bg-yellow-400 hover:text-black'
                      : isAsri
                        ? 'border-emerald-600 text-emerald-700 hover:bg-emerald-50'
                        : 'border-[#2563EB] text-[#2563EB] hover:bg-blue-50'
                  }`}
                >
                  Selengkapnya
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Right Large Rounded Photo */}
            <div className="lg:col-span-6 p-4 sm:p-6">
              <div className="h-full min-h-[260px] rounded-2xl overflow-hidden bg-slate-100">
                <img
                  src={activeProgram.image}
                  alt={activeProgram.name}
                  className={`w-full h-full object-cover ${
                    reduceMotion ? '' : 'transition-transform duration-500 hover:scale-105'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
