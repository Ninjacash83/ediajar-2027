'use client';

import React, { useState } from 'react';
import { Calendar, X, ArrowRight } from 'lucide-react';
import PromoShell from '@/components/promo/PromoShell';
import { useLandingConfig } from '@/services/landingConfigService';
import type { PromoArticle } from '@/data/ediajarData';

export default function ArtikelPage() {
  const { config } = useLandingConfig();
  const [selected, setSelected] = useState<PromoArticle | null>(null);

  const published = config.articles.filter((a) => a.status === 'Terbit');

  return (
    <PromoShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            Wawasan &amp; Pembaruan EDIAJAR
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
            Artikel &amp; Berita Terbaru
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {published.map((art) => (
            <article
              key={art.id}
              className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-[#2563EB]">
                    {art.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    {art.date}
                  </span>
                </div>
                <h2 className="font-bold text-base text-slate-900 leading-snug">{art.title}</h2>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {art.excerpt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(art)}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline"
              >
                Baca selengkapnya <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          ))}
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-[#2563EB]">
                  {selected.category} &middot; {selected.date}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">{selected.title}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{selected.content}</p>
          </div>
        </div>
      )}
    </PromoShell>
  );
}
