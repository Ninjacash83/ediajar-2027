'use client';

import React, { useState } from 'react';
import { ArrowRight, Calendar, Megaphone, X } from 'lucide-react';
import type { AnnouncementItem, TemplateMode } from '@/data/demoSchoolData';

interface SchoolAnnouncementsProps {
  announcements: AnnouncementItem[];
  template: TemplateMode;
  highContrast?: boolean;
}

export default function SchoolAnnouncements({
  announcements,
  template,
  highContrast = false,
}: SchoolAnnouncementsProps) {
  const [selected, setSelected] = useState<AnnouncementItem | null>(null);

  if (!announcements || announcements.length === 0) return null;

  const featured = announcements[0];
  const isAsri = template === 'asri';

  return (
    <section id="pengumuman" className="py-12 lg:py-14 scroll-mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isAsri ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-[#2563EB]'
              }`}
            >
              <Megaphone className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Pengumuman</h2>
          </div>
          <a
            href="/PublicAnnouncements"
            className={`text-xs sm:text-sm font-semibold inline-flex items-center gap-1 hover:underline ${
              isAsri ? 'text-emerald-700' : 'text-[#2563EB]'
            }`}
          >
            Semua pengumuman
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Featured Announcement Card */}
        <div
          className={`rounded-2xl border border-l-4 p-6 sm:p-7 shadow-sm transition-all ${
            highContrast
              ? 'bg-black text-white border-yellow-400 border-l-yellow-400'
              : isAsri
                ? 'bg-white border-slate-200/80 border-l-emerald-500'
                : 'bg-white border-slate-200/80 border-l-[#2563EB]'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                isAsri
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-blue-50 text-[#2563EB] border border-blue-200'
              }`}
            >
              {featured.badge}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                highContrast ? 'text-yellow-200' : 'text-slate-500'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              {featured.date}
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-extrabold leading-snug">{featured.title}</h3>
          <p
            className={`mt-2.5 text-sm leading-relaxed max-w-3xl ${
              highContrast ? 'text-yellow-100' : 'text-slate-600'
            }`}
          >
            {featured.excerpt}
          </p>

          <div className="mt-5">
            <button
              type="button"
              onClick={() => setSelected(featured)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white transition-colors ${
                isAsri
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-[#2563EB] hover:bg-blue-700'
              }`}
            >
              Baca Pengumuman
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Announcement Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white text-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-[#2563EB] mb-2">
                  {selected.badge} &middot; {selected.date}
                </span>
                <h3 className="text-lg font-extrabold leading-snug">{selected.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{selected.excerpt}</p>
            <p className="text-sm text-slate-700 leading-relaxed">{selected.content}</p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
