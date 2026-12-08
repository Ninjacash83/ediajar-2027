'use client';

import React from 'react';
import { Calendar } from 'lucide-react';
import type { NewsItem, TemplateMode } from '@/data/demoSchoolData';

interface SchoolNewsProps {
  news: NewsItem[];
  template: TemplateMode;
  reduceMotion?: boolean;
  highContrast?: boolean;
}

export default function SchoolNews({
  news,
  template,
  reduceMotion = false,
  highContrast = false,
}: SchoolNewsProps) {
  if (!news || news.length === 0) return null;

  const isAsri = template === 'asri';

  return (
    <section id="berita" className="py-12 lg:py-14 scroll-mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-7">
          <span
            className={`text-xs font-bold uppercase tracking-wider ${
              isAsri ? 'text-emerald-700' : 'text-[#2563EB]'
            }`}
          >
            Kabar &amp; Liputan Sekolah
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1">
            Berita Terbaru
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {news.map((item) => (
            <article
              key={item.id}
              className={`group rounded-2xl border overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col ${
                highContrast
                  ? 'bg-black text-white border-yellow-400'
                  : 'bg-white border-slate-200/80'
              }`}
            >
              <div className="aspect-[16/10] overflow-hidden bg-slate-100 relative">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className={`w-full h-full object-cover ${
                    reduceMotion ? '' : 'transition-transform duration-500 group-hover:scale-105'
                  }`}
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-slate-800 shadow-xs">
                  {item.category}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div
                  className={`flex items-center gap-1.5 text-xs mb-2 ${
                    highContrast ? 'text-yellow-300' : 'text-slate-500'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{item.date}</span>
                </div>
                <h3 className="font-bold text-base leading-snug group-hover:text-[#2563EB] transition-colors">
                  {item.title}
                </h3>
                <p
                  className={`mt-2 text-xs sm:text-sm line-clamp-3 leading-relaxed ${
                    highContrast ? 'text-yellow-100' : 'text-slate-600'
                  }`}
                >
                  {item.excerpt}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
