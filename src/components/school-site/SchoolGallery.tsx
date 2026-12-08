'use client';

import React, { useState } from 'react';
import { X, ZoomIn, Calendar } from 'lucide-react';
import type { GalleryItem, TemplateMode } from '@/data/demoSchoolData';

interface SchoolGalleryProps {
  gallery: GalleryItem[];
  template: TemplateMode;
  reduceMotion?: boolean;
  highContrast?: boolean;
}

export default function SchoolGallery({
  gallery,
  template,
  reduceMotion = false,
  highContrast = false,
}: SchoolGalleryProps) {
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  if (!gallery || gallery.length === 0) return null;

  const isAsri = template === 'asri';

  return (
    <section id="galeri" className="py-12 lg:py-14 scroll-mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-7">
          <span
            className={`text-xs font-bold uppercase tracking-wider ${
              isAsri ? 'text-emerald-700' : 'text-[#2563EB]'
            }`}
          >
            Dokumentasi Sekolah
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1">
            Galeri Kegiatan
          </h2>
        </div>

        {/* Bento / Masonry 4-column grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
          {gallery.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className={`group text-left rounded-2xl overflow-hidden border shadow-xs hover:shadow-lg transition-all w-full ${
                highContrast
                  ? 'bg-black text-white border-yellow-400'
                  : 'bg-white border-slate-200/80'
              }`}
            >
              <div
                className={`relative overflow-hidden bg-slate-100 ${
                  item.tall ? 'aspect-[4/5]' : 'aspect-[4/3]'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className={`w-full h-full object-cover ${
                    reduceMotion ? '' : 'transition-transform duration-500 group-hover:scale-105'
                  }`}
                />
                <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/25 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity w-10 h-10 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-md">
                    <ZoomIn className="w-4 h-4" />
                  </span>
                </div>
              </div>

              {/* Clean white bottom caption area */}
              <div className="p-4">
                <p className="font-bold text-sm leading-snug line-clamp-2">{item.title}</p>
                <p
                  className={`text-xs mt-1 ${
                    highContrast ? 'text-yellow-300' : 'text-slate-500'
                  }`}
                >
                  {item.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="bg-white text-slate-900 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-slate-950 max-h-[70vh] flex items-center justify-center">
              <img
                src={lightboxItem.image}
                alt={lightboxItem.title}
                className="max-h-[70vh] w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Tutup lightbox"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-base text-slate-900">{lightboxItem.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{lightboxItem.subtitle}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Calendar className="w-3.5 h-3.5" />
                {lightboxItem.date}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
