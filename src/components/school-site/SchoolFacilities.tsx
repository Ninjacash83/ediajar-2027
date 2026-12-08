'use client';

import React from 'react';
import { FlaskConical, BookOpen, Trophy, Palette, Cpu, HeartPulse } from 'lucide-react';
import type { FacilityItem, TemplateMode } from '@/data/demoSchoolData';

interface SchoolFacilitiesProps {
  facilities: FacilityItem[];
  template: TemplateMode;
  highContrast?: boolean;
}

const ICON_MAP = {
  flask: FlaskConical,
  book: BookOpen,
  trophy: Trophy,
  palette: Palette,
  cpu: Cpu,
  heart: HeartPulse,
};

export default function SchoolFacilities({
  facilities,
  template,
  highContrast = false,
}: SchoolFacilitiesProps) {
  if (!facilities || facilities.length === 0) return null;

  const isAsri = template === 'asri';

  return (
    <section id="fasilitas" className="py-12 lg:py-14 scroll-mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-7">
          <span
            className={`text-xs font-bold uppercase tracking-wider ${
              isAsri ? 'text-emerald-700' : 'text-[#2563EB]'
            }`}
          >
            Sarana Pendukung Belajar
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1">
            Fasilitas &amp; Keunggulan
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {facilities.map((fac) => {
            const Icon = ICON_MAP[fac.icon] || FlaskConical;
            return (
              <div
                key={fac.id}
                className={`rounded-2xl border p-4 shadow-xs hover:shadow-md transition-all flex items-center gap-3.5 ${
                  highContrast
                    ? 'bg-black text-white border-yellow-400'
                    : 'bg-white border-slate-200/80'
                }`}
              >
                {/* Left Soft Icon Badge */}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    highContrast
                      ? 'bg-yellow-400 text-black'
                      : isAsri
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-blue-50 text-[#2563EB]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                {/* Middle Title + Short Description */}
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-sm leading-snug truncate">{fac.title}</h3>
                  <p
                    className={`text-xs mt-1 line-clamp-2 leading-relaxed ${
                      highContrast ? 'text-yellow-100' : 'text-slate-600'
                    }`}
                  >
                    {fac.description}
                  </p>
                </div>

                {/* Right Rounded Thumbnail Photo */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100">
                  <img
                    src={fac.image}
                    alt={fac.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
