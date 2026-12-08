'use client';

import React, { useState, useEffect } from 'react';
import {
  Tv,
  Megaphone,
  Calendar,
  Trophy,
  Pause,
  Play,
  SkipForward,
  Maximize2,
  GraduationCap,
} from 'lucide-react';
import { base44 } from '@/api/base44Client';

interface MadingSlide {
  id: string;
  type: 'Pengumuman' | 'Agenda' | 'Prestasi';
  title: string;
  body: string;
  meta: string;
  accent: string;
}

const FALLBACK_SLIDES: MadingSlide[] = [
  {
    id: 'm-1',
    type: 'Pengumuman',
    title: 'Pembukaan SPMB Gelombang I Tahun Ajaran 2026/2027',
    body: 'Pendaftaran calon murid baru jalur prestasi dan reguler telah dibuka secara daring melalui portal resmi sekolah dengan kuota 190 murid.',
    meta: 'Info Resmi Humas & Panitia SPMB',
    accent: 'from-blue-600 to-indigo-700',
  },
  {
    id: 'm-2',
    type: 'Prestasi',
    title: 'Juara 1 LKS Kimia Analisis Tingkat Provinsi Jawa Barat 2026',
    body: 'Selamat kepada tim delegasi kelas XII atas raihan medali emas pada ajang Lomba Kompetensi Siswa tingkat provinsi.',
    meta: 'Prestasi Akademik & Vokasi',
    accent: 'from-emerald-600 to-teal-700',
  },
  {
    id: 'm-3',
    type: 'Agenda',
    title: 'Penilaian Sumatif Akhir Semester (PSAS) Berbasis CBT 2.0',
    body: 'Seluruh peserta didik diimbau hadir 15 menit sebelum sesi dimulai dengan membawa kartu peserta ujian resmi.',
    meta: 'Agenda Akademik Pekan Ini',
    accent: 'from-amber-500 to-orange-600',
  },
];

export default function MadingDigitalTVPage() {
  const [schoolName, setSchoolName] = useState('SMK Kimia Dharma Bhakti');
  const [slides, setSlides] = useState<MadingSlide[]>(FALLBACK_SLIDES);
  const [marqueeText, setMarqueeText] = useState(
    'Selamat datang di Mading Digital EDIAJAR • SPMB 2026/2027 telah dibuka • Silakan pindai QR Buku Tamu di meja piket • Jaga kebersihan dan ketertiban lingkungan sekolah.'
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [now, setNow] = useState(new Date());

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-rotate slides every 8 seconds
  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const rot = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 8000);
    return () => clearInterval(rot);
  }, [paused, slides.length]);

  // Load live announcements, calendar, achievements, profile & marquee
  useEffect(() => {
    (async () => {
      try {
        const [profiles, anns, achievements, marquees] = await Promise.all([
          base44.entities.SchoolProfile.list().catch(() => []),
          base44.entities.Announcement.list('-tanggal_publikasi', 5).catch(() => []),
          base44.entities.StudentAchievement.list('-created_date', 5).catch(() => []),
          base44.entities.MarqueeSettings.list().catch(() => []),
        ]);

        if (Array.isArray(profiles) && profiles[0]?.nama_sekolah) {
          setSchoolName(profiles[0].nama_sekolah);
        }
        if (Array.isArray(marquees) && marquees[0]?.text) {
          setMarqueeText(marquees[0].text);
        }

        const liveSlides: MadingSlide[] = [];
        if (Array.isArray(anns)) {
          anns.slice(0, 3).forEach((a: { id?: string; judul?: string; konten?: string; tanggal_publikasi?: string }) => {
            if (a.judul) {
              liveSlides.push({
                id: `ann-${a.id}`,
                type: 'Pengumuman',
                title: a.judul,
                body: a.konten || 'Informasi resmi sekolah.',
                meta: a.tanggal_publikasi || 'Pengumuman Aktif',
                accent: 'from-blue-600 to-indigo-700',
              });
            }
          });
        }
        if (Array.isArray(achievements)) {
          achievements.slice(0, 2).forEach((ach: { id?: string; judul_prestasi?: string; nama_prestasi?: string; deskripsi?: string; tingkat?: string }) => {
            const title = ach.judul_prestasi || ach.nama_prestasi;
            if (title) {
              liveSlides.push({
                id: `ach-${ach.id}`,
                type: 'Prestasi',
                title,
                body: ach.deskripsi || 'Kebanggaan civitas akademika sekolah.',
                meta: ach.tingkat ? `Tingkat ${ach.tingkat}` : 'Prestasi Siswa',
                accent: 'from-emerald-600 to-teal-700',
              });
            }
          });
        }

        if (liveSlides.length > 0) {
          setSlides(liveSlides);
        }
      } catch {
        // Keep fallback slides
      }
    })();
  }, []);

  const currentSlide = slides[activeIndex] || slides[0];

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-white flex flex-col justify-between overflow-hidden select-none">
      <style>{`
        @keyframes madingMarquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
      `}</style>

      {/* Top Signage Header */}
      <header className="px-6 lg:px-10 py-4 bg-slate-950/80 border-b border-white/10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#2563EB] flex items-center justify-center shadow-lg shadow-blue-600/30">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg lg:text-2xl font-extrabold tracking-tight">{schoolName}</h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                <Tv className="w-3 h-3" />
                MADING TV LIVE
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {now.toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-2xl lg:text-3xl font-extrabold tabular-nums tracking-tight text-cyan-300">
              {now.toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </p>
            <p className="text-[11px] text-slate-400">WIB &middot; Auto-rotasi 8 dtk</p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
              title={paused ? 'Lanjutkan rotasi' : 'Jeda rotasi'}
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
              title="Slide berikutnya"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
              title="Layar Penuh 16:9"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main 16:9 Signage Stage */}
      <main className="flex-1 px-6 lg:px-10 py-8 flex items-center justify-center">
        <div className="w-full max-w-6xl aspect-video rounded-3xl overflow-hidden border border-white/15 bg-slate-900/90 shadow-2xl grid grid-cols-1 lg:grid-cols-12">
          {/* Featured Slide */}
          <div
            className={`lg:col-span-8 p-8 lg:p-12 bg-gradient-to-br ${currentSlide.accent} flex flex-col justify-between relative overflow-hidden`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-white/15 backdrop-blur-sm border border-white/25">
                {currentSlide.type === 'Pengumuman' && <Megaphone className="w-4 h-4" />}
                {currentSlide.type === 'Agenda' && <Calendar className="w-4 h-4" />}
                {currentSlide.type === 'Prestasi' && <Trophy className="w-4 h-4" />}
                {currentSlide.type}
              </span>
              <span className="text-xs font-bold text-white/80">
                Slide {activeIndex + 1} / {slides.length}
              </span>
            </div>

            <div className="my-auto py-6">
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight">
                {currentSlide.title}
              </h2>
              <p className="mt-5 text-base sm:text-xl text-white/90 leading-relaxed max-w-2xl">
                {currentSlide.body}
              </p>
            </div>

            <div className="flex items-center justify-between text-xs sm:text-sm text-white/80 pt-4 border-t border-white/20">
              <span>{currentSlide.meta}</span>
              <span>EDIAJAR e-Humas Signage</span>
            </div>
          </div>

          {/* Right Queue / Slide Indicators */}
          <div className="lg:col-span-4 p-6 bg-slate-950/90 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/10">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-4">
                Antrean Tayang
              </p>
              <div className="space-y-2.5">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                      idx === activeIndex
                        ? 'bg-white/15 border-blue-400/60 text-white'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      {s.type}
                    </span>
                    <p className="text-xs font-bold mt-0.5 line-clamp-2">{s.title}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-400">
              <p className="font-semibold text-white">Layanan Publik Cepat</p>
              <p className="mt-1">Buku Tamu QR: /buku-tamu &middot; Aspirasi: /aspirasi</p>
            </div>
          </div>
        </div>
      </main>

      {/* Running Marquee Footer */}
      <footer className="bg-[#2563EB] text-white py-3 overflow-hidden border-t border-blue-400/40">
        <div
          className="whitespace-nowrap text-sm font-bold tracking-wide"
          style={{ animation: 'madingMarquee 26s linear infinite' }}
        >
          {marqueeText}
        </div>
      </footer>
    </div>
  );
}
