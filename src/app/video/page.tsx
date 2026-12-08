'use client';

import React, { useState } from 'react';
import { PlayCircle, Clock } from 'lucide-react';
import PromoShell from '@/components/promo/PromoShell';
import { useLandingConfig } from '@/services/landingConfigService';
import type { PromoVideo } from '@/data/ediajarData';

export default function VideoPage() {
  const { config } = useLandingConfig();
  const [playlist, setPlaylist] = useState<'Semua' | PromoVideo['playlist']>('Semua');

  const filtered =
    playlist === 'Semua'
      ? config.videos
      : config.videos.filter((v) => v.playlist === playlist);

  return (
    <PromoShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Pusat Pelatihan Video
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
              Video Tutorial EDIAJAR
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['Semua', 'Admin', 'Guru', 'Hardware IoT', 'Orang Tua'] as const).map((pl) => (
              <button
                key={pl}
                type="button"
                onClick={() => setPlaylist(pl)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                  playlist === pl
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {pl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((vid) => (
            <div
              key={vid.id}
              className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs"
            >
              <div className="aspect-video bg-slate-900 relative flex items-center justify-center">
                <a
                  href={`https://www.youtube.com/watch?v=${vid.youtubeId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold backdrop-blur-sm transition-colors"
                >
                  <PlayCircle className="w-5 h-5 text-amber-300" />
                  Tonton di YouTube
                </a>
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/70 text-white text-[11px] font-mono">
                  <Clock className="w-3 h-3" />
                  {vid.duration}
                </span>
              </div>
              <div className="p-5 space-y-1.5">
                <span className="text-[11px] font-bold uppercase text-[#2563EB]">
                  Playlist: {vid.playlist}
                </span>
                <h2 className="font-bold text-base text-slate-900">{vid.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{vid.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PromoShell>
  );
}
