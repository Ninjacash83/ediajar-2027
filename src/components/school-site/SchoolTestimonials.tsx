'use client';

import React from 'react';
import { Quote } from 'lucide-react';
import type { TemplateMode, TestimonialItem } from '@/data/demoSchoolData';

interface SchoolTestimonialsProps {
  testimonials: TestimonialItem[];
  template: TemplateMode;
  highContrast?: boolean;
}

export default function SchoolTestimonials({
  testimonials,
  template,
  highContrast = false,
}: SchoolTestimonialsProps) {
  if (!testimonials || testimonials.length === 0) return null;

  const isAsri = template === 'asri';

  return (
    <section
      id="testimoni"
      className={`py-14 scroll-mt-32 border-y ${
        highContrast
          ? 'bg-black text-white border-yellow-400'
          : isAsri
            ? 'bg-emerald-50/40 border-emerald-100/80'
            : 'bg-slate-50 border-slate-200/70'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-7">
          <span
            className={`text-xs font-bold uppercase tracking-wider ${
              isAsri ? 'text-emerald-700' : 'text-[#2563EB]'
            }`}
          >
            Testimoni
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1">
            Kata Mereka
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl border p-6 shadow-xs flex flex-col justify-between ${
                highContrast
                  ? 'bg-black text-white border-yellow-400'
                  : 'bg-white border-slate-200/80'
              }`}
            >
              <div>
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center mb-4 ${
                    isAsri ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-[#2563EB]'
                  }`}
                >
                  <Quote className="w-4 h-4" />
                </div>
                <p
                  className={`text-sm leading-relaxed ${
                    highContrast ? 'text-yellow-100' : 'text-slate-600'
                  }`}
                >
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full ${item.avatarColor} text-white font-bold text-xs flex items-center justify-center flex-shrink-0`}
                >
                  {item.initials}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{item.name}</p>
                  <p
                    className={`text-xs truncate ${
                      highContrast ? 'text-yellow-300' : 'text-slate-500'
                    }`}
                  >
                    {item.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
