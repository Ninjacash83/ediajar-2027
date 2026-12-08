'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Zap,
  Eye,
  PenLine,
  Users,
  LayoutGrid,
  Server,
  Globe,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  QrCode,
  Tv,
  MessageSquareText,
  FileCheck2,
  BookUser,
  ShieldCheck,
  ChevronDown,
  SlidersHorizontal,
  Layers,
  Monitor,
  Tablet,
  Smartphone,
  Laptop,
  PauseCircle,
  PlayCircle,
  Building2,
  Award,
  Clock,
  Lock,
} from 'lucide-react';
import { type EdiajarTemplate } from '@/data/ediajarTemplates';
import { useLandingConfig } from '@/services/landingConfigService';

type TemplateCategory = 'Semua' | EdiajarTemplate['category'];

interface TocItem {
  id: string;
  label: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

const TOC_ITEMS: TocItem[] = [
  { id: 'cara-kerja', label: 'Cara kerjanya' },
  { id: 'template-spmb', label: 'Template & SPMB' },
  { id: 'studio-vs-server', label: 'Website Studio vs Server' },
  { id: 'layanan-publik', label: 'Layanan Publik' },
  { id: 'paket-domain', label: 'Paket & Domain' },
  { id: 'tanya-jawab', label: 'Tanya Jawab' },
];

const HERO_PILLS: string[] = [
  'Bawaan Login Saja, sekolah yang menyalakan',
  '8 Template Khas EDIAJAR',
  '5 Status Editorial & Revisi Berversi',
  'Termasuk Paket Dasar, Lengkap, Premium',
];

const PUBLIC_SERVICES = [
  {
    icon: MessageSquareText,
    title: 'Aspirasi & Pengaduan Bertiket',
    badge: 'Nomor Tiket Otomatis',
    desc: 'Warga sekolah dan orang tua dapat mengirim aspirasi atau pengaduan dengan nomor tiket pelacakan, status tindak lanjut, dan respons terdata.',
    accent: 'text-blue-600 bg-blue-50 border-blue-200/70',
  },
  {
    icon: QrCode,
    title: 'Buku Tamu Digital QR',
    badge: 'Meja Piket & Resepsionis',
    desc: 'Tamu cukup pindai QR di meja piket menggunakan ponsel. Data kunjungan, keperluan, dan waktu kedatangan tercatat rapi tanpa buku kertas.',
    accent: 'text-emerald-600 bg-emerald-50 border-emerald-200/70',
  },
  {
    icon: Tv,
    title: 'Mading Digital TV Lobi',
    badge: 'Mode Layar Penuh',
    desc: 'Tampilkan pengumuman terbaru, agenda hari ini, dan sorotan prestasi langsung pada layar TV lobi atau ruang guru secara otomatis.',
    accent: 'text-indigo-600 bg-indigo-50 border-indigo-200/70',
  },
  {
    icon: FileCheck2,
    title: 'Standar Pelayanan Publik',
    badge: 'Transparansi Layanan',
    desc: 'Publikasikan maklumat pelayanan, persyaratan legalisir, mutasi siswa, hingga alur layanan tata usaha agar orang tua tidak bingung.',
    accent: 'text-amber-600 bg-amber-50 border-amber-200/70',
  },
  {
    icon: BookUser,
    title: 'Direktori Guru & Tenaga Kependidikan',
    badge: 'Sinkron Data Induk',
    desc: 'Daftar guru dan staf tersinkron otomatis dari Data Induk EDIAJAR, menampilkan jabatan serta mata pelajaran tanpa input ulang manual.',
    accent: 'text-teal-600 bg-teal-50 border-teal-200/70',
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Apakah website sekolah langsung terbuka ke publik saat akun EDIAJAR dibuat?',
    answer: 'Tidak. Mode bawaan setiap sekolah adalah "Login Saja" agar data belum tayang sebelum siap. Admin sekolah menyalakan Beranda Publik kapan saja melalui e-Humas -> Website Studio setelah identitas dan tampilan dirapikan.',
  },
  {
    question: 'Apakah data NPSN, jumlah siswa, guru, dan kelas harus diisi ulang di website?',
    answer: 'Tidak perlu. Server EDIAJAR otomatis menyinkronkan profil sekolah (NPSN, logo, kepala sekolah) dan menghitung statistik agregat siswa, guru, serta kelas langsung dari Data Induk.',
  },
  {
    question: 'Bagaimana jika sekolah ingin berganti template lalu kembali ke tampilan sebelumnya?',
    answer: 'Anda bebas mencoba 20 template gratis di Website Studio. Jika sudah berubah, EDIAJAR menyimpan riwayat sehingga sekolah masih bisa kembali ke tampilan lama dalam waktu 30 hari.',
  },
  {
    question: 'Apakah konten berita dan pengumuman aman dari skrip berbahaya?',
    answer: 'Ya. Setiap konten dari editor melewati 5 status editorial dengan revisi berversi (Draft, Review, Terjadwal, Terbit, Arsip) dan HTML dibersihkan (sanitized) otomatis di server sebelum ditayangkan.',
  },
  {
    question: 'Apakah e-Humas tersedia untuk semua paket dan bisa memakai domain .sch.id?',
    answer: 'Ya. e-Humas termasuk dalam Paket Dasar, Lengkap, dan Premium dengan subdomain bawaan namasekolah.ediajar.id serta dukungan penautan domain resmi sekolah (.sch.id).',
  },
];

export default function EHumasProductPage() {
  const { config } = useLandingConfig();
  const liveTemplates = useMemo(
    () => config.schoolTemplates.filter((t) => t.enabled),
    [config.schoolTemplates]
  );
  const [activeToc, setActiveToc] = useState<string>('cara-kerja');
  const [templateFilter, setTemplateFilter] = useState<TemplateCategory>('Semua');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(liveTemplates[0]?.id || 'penggalang');
  const [reduceMotionPreview, setReduceMotionPreview] = useState<boolean>(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const filteredTemplates = useMemo(() => {
    if (templateFilter === 'Semua') return liveTemplates;
    return liveTemplates.filter((t) => t.category === templateFilter);
  }, [templateFilter, liveTemplates]);

  const activeTemplate = useMemo(() => {
    return (
      filteredTemplates.find((t) => t.id === selectedTemplateId) ||
      filteredTemplates[0] ||
      liveTemplates[0] ||
      config.schoolTemplates[0]
    );
  }, [filteredTemplates, selectedTemplateId, liveTemplates, config.schoolTemplates]);

  useEffect(() => {
    const sectionIds = TOC_ITEMS.map((item) => item.id);
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveToc(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reduceMotionPreview ? 'auto' : 'smooth', block: 'start' });
      setActiveToc(id);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#F8FAFC] text-slate-900 scroll-smooth"
      style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}
    >
      {/* Font styles & smooth heading typography */}
      <style>{`
        .font-display-jakarta {
          font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif;
        }
      `}</style>

      {/* Top Product Header Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] flex items-center justify-center text-white shadow-sm shadow-blue-600/25">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display-jakarta font-extrabold text-slate-900 tracking-tight text-base">
                  EDIAJAR
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-sm font-semibold text-[#2563EB]">e-Humas</span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                PT. Hanjuang Cipta Gemilang
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/demo-sekolah"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:text-[#2563EB] hover:bg-blue-50 transition-colors"
            >
              Preview Demo Sekolah
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="/dashboard/e-humas/studio"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] hover:bg-blue-700 text-white shadow-sm shadow-blue-600/20 transition-all"
            >
              Buka Website Studio
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </header>

      {/* 1. HERO & VALUE PROPOSITION */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-white via-[#F8FAFC] to-[#F8FAFC]">
        <div className="pointer-events-none absolute -top-32 right-0 w-[520px] h-[520px] rounded-full bg-blue-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-0 w-[420px] h-[420px] rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          {/* Pill Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {HERO_PILLS.map((pill, idx) => (
              <span
                key={pill}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                  idx === 3
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : idx === 0
                      ? 'bg-blue-50 text-[#2563EB] border-blue-200'
                      : 'bg-white text-slate-700 border-slate-200 shadow-xs'
                }`}
              >
                {idx === 0 && <Lock className="w-3.5 h-3.5" />}
                {idx === 1 && <Layers className="w-3.5 h-3.5 text-[#2563EB]" />}
                {idx === 2 && <PenLine className="w-3.5 h-3.5 text-[#2563EB]" />}
                {idx === 3 && <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />}
                {pill}
              </span>
            ))}
          </div>

          <div className="max-w-4xl">
            <h1 className="font-display-jakarta text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
              Website Sekolah Resmi &amp; Layanan Publik Digital{' '}
              <span className="text-[#2563EB]">(e-Humas)</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed">
              Setiap subdomain sekolah EDIAJAR (
              <code className="px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] font-semibold text-sm sm:text-base border border-blue-100">
                namasekolah.ediajar.id
              </code>
              ) hadir bawaan dalam mode <strong>Login Saja</strong>—lalu berubah menjadi website
              sekolah resmi begitu Anda menyalakannya. Tersinkron otomatis dengan{' '}
              <strong>Data Induk</strong> (NPSN, logo, kepala sekolah, serta jumlah siswa, guru,
              dan kelas secara langsung), lengkap dengan{' '}
              <strong>Aspirasi &amp; Pengaduan bertiket</strong>,{' '}
              <strong>Buku Tamu QR di meja piket</strong>,{' '}
              <strong>Mading Digital TV lobi</strong>, <strong>Standar Pelayanan</strong>, dan{' '}
              <strong>Direktori Guru</strong>.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={`/demo-sekolah?template=${activeTemplate.id}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                Coba Preview Langsung
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => scrollToSection('cara-kerja')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm border border-slate-200 shadow-xs transition-all"
              >
                Lihat Cara Kerjanya
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Table of Contents */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        {/* Mobile Horizontal Sticky TOC */}
        <div className="lg:hidden sticky top-16 z-30 -mx-4 px-4 py-2.5 bg-[#F8FAFC]/95 backdrop-blur-md border-b border-slate-200/80 mb-8 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Isi halaman ini:
            </span>
            {TOC_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeToc === item.id
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Desktop Sticky Table of Contents */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24">
            <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Isi halaman ini
              </p>
              <nav className="space-y-1">
                {TOC_ITEMS.map((item) => {
                  const isActive = activeToc === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-all flex items-center justify-between ${
                        isActive
                          ? 'bg-blue-50 text-[#2563EB] font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />}
                    </button>
                  );
                })}
              </nav>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <div className="rounded-xl bg-emerald-50/80 border border-emerald-200/70 p-3.5">
                  <p className="text-xs font-bold text-emerald-800">
                    Termasuk di Semua Paket
                  </p>
                  <p className="text-[11px] text-emerald-700/90 mt-1 leading-relaxed">
                    Paket Dasar, Lengkap, dan Premium sudah mencakup e-Humas + 20 template gratis.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Sections Column */}
          <div className="lg:col-span-9 space-y-16">
            {/* 2. SECTION: CARA KERJA */}
            <section id="cara-kerja" className="scroll-mt-28">
              <div className="mb-7">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                  <Zap className="w-3.5 h-3.5" />
                  Alur Aktivasi Cepat
                </span>
                <h2 className="font-display-jakarta text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
                  Cara kerja website sekolah di EDIAJAR, dari Login Saja sampai tayang
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-2">
                  Empat langkah terstruktur agar sekolah bisa menyiapkan tampilan dengan tenang sebelum dibuka untuk publik.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* Card 1 */}
                <div className="flex flex-col rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs hover:shadow-md hover:border-blue-200 transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center border border-blue-100">
                      <Zap className="w-5 h-5" />
                    </div>
                    <span className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                      1
                    </span>
                  </div>
                  <h3 className="font-display-jakarta font-bold text-slate-900 text-base mb-2">
                    Nyalakan Beranda Publik
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                    Buka <strong>e-Humas &rarr; Website Studio</strong>. Mode bawaan{' '}
                    <em>Login Saja</em>. Aktifkan <strong>Beranda Publik</strong>, cek di{' '}
                    <em>Live Preview</em>, lalu <strong>Simpan Perubahan</strong>.
                  </p>
                </div>

                {/* Card 2 */}
                <div className="flex flex-col rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs hover:shadow-md hover:border-blue-200 transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                      <Eye className="w-5 h-5" />
                    </div>
                    <span className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                      2
                    </span>
                  </div>
                  <h3 className="font-display-jakarta font-bold text-slate-900 text-base mb-2">
                    Rapikan identitas dan tampilan
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                    Isi tagline, sambutan kepala sekolah, deskripsi SEO, dan sosmed. Pilih dari{' '}
                    <strong>20 template</strong>, gaya hero, warna merek, dan cek{' '}
                    <em>Live Preview</em> (Laptop, Desktop, Tablet, Ponsel).
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-slate-400">
                    <Laptop className="w-3.5 h-3.5" />
                    <Monitor className="w-3.5 h-3.5" />
                    <Tablet className="w-3.5 h-3.5" />
                    <Smartphone className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-medium text-slate-500">4 ukuran layar</span>
                  </div>
                </div>

                {/* Card 3 */}
                <div className="flex flex-col rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs hover:shadow-md hover:border-blue-200 transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#10B981] flex items-center justify-center border border-emerald-100">
                      <PenLine className="w-5 h-5" />
                    </div>
                    <span className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                      3
                    </span>
                  </div>
                  <h3 className="font-display-jakarta font-bold text-slate-900 text-base mb-2">
                    Tulis dan terbitkan konten
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                    Editor seragam untuk Pengumuman, Berita, dan Agenda dengan tombol:{' '}
                    <strong>Simpan Draft</strong>, <strong>Ajukan Review</strong>,{' '}
                    <strong>Jadwalkan</strong>, <strong>Terbitkan</strong> (HTML sanitized otomatis
                    di server).
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                      Terbit, Versi 1
                    </span>
                  </div>
                </div>

                {/* Card 4 */}
                <div className="flex flex-col rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs hover:shadow-md hover:border-blue-200 transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                      <Users className="w-5 h-5" />
                    </div>
                    <span className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                      4
                    </span>
                  </div>
                  <h3 className="font-display-jakarta font-bold text-slate-900 text-base mb-2">
                    Layani publik
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                    Sakelar aktif/nonaktif untuk Form Aspirasi &amp; Pengaduan, Buku Tamu Digital
                    QR, Mading Digital, dan Standar Pelayanan. Otomatis membuat{' '}
                    <code className="text-[11px] px-1 py-0.5 bg-slate-100 rounded text-slate-700">
                      robots.txt
                    </code>{' '}
                    dan{' '}
                    <code className="text-[11px] px-1 py-0.5 bg-slate-100 rounded text-slate-700">
                      sitemap.xml
                    </code>{' '}
                    per sekolah.
                  </p>
                </div>
              </div>
            </section>

            {/* 4. SECTION: TEMPLATE WEBSITE SEKOLAH (8 SIGNATURE EDIAJAR TEMPLATES) */}
            <section id="template-spmb" className="scroll-mt-28">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Galeri Tampilan &amp; SPMB
                  </span>
                  <h2 className="font-display-jakarta text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
                    8 Template Khas EDIAJAR: Dirancang Sesuai Karakter Setiap Jenjang
                  </h2>
                </div>
                <a
                  href={`/demo-sekolah?template=${activeTemplate.id}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-600/20 transition-all flex-shrink-0"
                >
                  Coba Preview Langsung
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* 4 Metric Cards with colored top borders */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
                <div className="rounded-2xl bg-white border border-slate-200/80 border-t-4 border-t-[#DC2626] p-5 shadow-xs">
                  <p className="font-display-jakarta text-3xl font-extrabold text-slate-900 tabular-nums">
                    4
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
                    template jenjang (SD, SMP, SMA, SMK)
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200/80 border-t-4 border-t-[#0D9488] p-5 shadow-xs">
                  <p className="font-display-jakarta text-3xl font-extrabold text-slate-900 tabular-nums">
                    1
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
                    template SLB &amp; inklusi (bilah aksesibilitas)
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200/80 border-t-4 border-t-[#047857] p-5 shadow-xs">
                  <p className="font-display-jakarta text-3xl font-extrabold text-slate-900 tabular-nums">
                    2
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
                    template Pesantren, Madrasah &amp; SIT
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200/80 border-t-4 border-t-[#1E1B4B] p-5 shadow-xs">
                  <p className="font-display-jakarta text-3xl font-extrabold text-slate-900 tabular-nums">
                    30
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
                    hari bisa kembali ke tampilan lama
                  </p>
                </div>
              </div>

              {/* Filter Tabs + Reduce Motion Toggle */}
              <div className="rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: 'Semua', label: 'Semua (8)' },
                        { id: 'Jenjang', label: 'Jenjang (4)' },
                        { id: 'Khusus', label: 'Khusus / SLB (1)' },
                        { id: 'Religius', label: 'Religius (2)' },
                        { id: 'Akademik', label: 'Akademik (1)' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setTemplateFilter(tab.id);
                          const firstMatch =
                            tab.id === 'Semua'
                              ? liveTemplates[0]
                              : liveTemplates.find((t) => t.category === tab.id);
                          if (firstMatch) setSelectedTemplateId(firstMatch.id);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                          templateFilter === tab.id
                            ? 'bg-[#2563EB] text-white shadow-xs'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setReduceMotionPreview((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors self-start sm:self-auto ${
                      reduceMotionPreview
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {reduceMotionPreview ? (
                      <PlayCircle className="w-3.5 h-3.5" />
                    ) : (
                      <PauseCircle className="w-3.5 h-3.5" />
                    )}
                    {reduceMotionPreview ? 'Animasi Dikurangi' : 'Kurangi animasi'}
                  </button>
                </div>

                {/* Directory Pills */}
                <div className="flex flex-wrap gap-2 py-4">
                  {filteredTemplates.map((tpl) => {
                    const isSelected = activeTemplate.id === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedTemplateId(tpl.id)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          isSelected
                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0 ring-2 ring-white/50"
                          style={{ backgroundColor: tpl.colors.primary }}
                        />
                        <span>{tpl.name}</span>
                        <span
                          className={`text-[10px] font-medium ${
                            isSelected ? 'text-white/75' : 'text-slate-400'
                          }`}
                        >
                          &bull; {tpl.target}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Template Spotlight Preview */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-2">
                  <div className="md:col-span-5">
                    <div
                      className={`h-full min-h-[220px] rounded-2xl p-5 text-white flex flex-col justify-between relative overflow-hidden ${
                        reduceMotionPreview ? '' : 'transition-all duration-300'
                      }`}
                      style={{
                        background: `linear-gradient(135deg, ${activeTemplate.colors.primary}, ${activeTemplate.colors.accent})`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/15 backdrop-blur-sm border border-white/25">
                          {activeTemplate.category}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {[
                            activeTemplate.colors.primary,
                            activeTemplate.colors.accent,
                            activeTemplate.colors.surface,
                          ].map((hex) => (
                            <span
                              key={hex}
                              className="w-4 h-4 rounded-full border border-white/70 shadow-xs"
                              style={{ backgroundColor: hex }}
                              title={`Warna ${hex}`}
                            />
                          ))}
                        </div>
                      </div>

                      <div
                        className="my-5 rounded-xl p-3.5 border shadow-xs"
                        style={{
                          backgroundColor: activeTemplate.colors.surface,
                          color: activeTemplate.colors.text,
                          borderColor: 'rgba(255,255,255,0.4)',
                        }}
                      >
                        <p className="text-[11px] font-semibold opacity-70">
                          namasekolah.ediajar.id
                        </p>
                        <p className="font-display-jakarta text-lg font-extrabold mt-0.5">
                          Tema {activeTemplate.name}
                        </p>
                        <p className="text-xs opacity-80 mt-0.5">{activeTemplate.target}</p>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-white/90 font-medium">
                        <span>{activeTemplate.colors.primary}</span>
                        <span>
                          {activeTemplate.accessibilityBar
                            ? 'Bilah Aksesibilitas Aktif'
                            : 'SPMB Siap Pakai'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-7 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="font-display-jakarta text-xl font-extrabold text-slate-900">
                          {activeTemplate.name}
                        </h3>
                        <span
                          className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: activeTemplate.colors.primary }}
                        >
                          {activeTemplate.target}
                        </span>
                        {activeTemplate.accessibilityBar && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200">
                            Bilah Aksesibilitas Bawaan
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {activeTemplate.tagline}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {activeTemplate.highlights.map((h) => (
                          <span
                            key={h}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">
                        Coba seluruh 8 template khas EDIAJAR gratis di halaman demo sekolah.
                      </span>
                      <a
                        href={`/demo-sekolah?template=${activeTemplate.id}`}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-semibold transition-all shadow-xs"
                        style={{ backgroundColor: activeTemplate.colors.primary }}
                      >
                        Coba Preview Langsung
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. SECTION: SIDE-BY-SIDE COMPARISON (STUDIO VS SERVER) */}
            <section id="studio-vs-server" className="scroll-mt-28">
              <div className="mb-7">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                  <Server className="w-3.5 h-3.5" />
                  Pembagian Tugas yang Jelas
                </span>
                <h2 className="font-display-jakarta text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
                  Website Studio vs Server EDIAJAR
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-2">
                  Sekolah fokus pada identitas dan konten; urusan performa, keamanan, dan SEO teknis ditangani otomatis oleh server.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Card: Website Studio */}
                <div className="rounded-3xl bg-blue-50/70 border border-blue-200/60 p-6 sm:p-7 shadow-xs">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shadow-sm shadow-blue-600/25">
                      <LayoutGrid className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                        Kendali Sekolah
                      </p>
                      <h3 className="font-display-jakarta text-lg sm:text-xl font-extrabold text-slate-900">
                        Yang diatur di Website Studio
                      </h3>
                    </div>
                  </div>

                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#2563EB] flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-slate-700 leading-relaxed">
                        <strong>Lima tab terstruktur:</strong> Beranda, Identitas &amp; SEO,
                        Tampilan, Navigasi, dan Bagian Situs.
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#2563EB] flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-slate-700 leading-relaxed">
                        <strong>Resep siap pakai (Butuh inspirasi?):</strong> Institusional Resmi,
                        Kampus Modern, Editorial Premium, Pelayanan Publik, dan Minimal Elegan.
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#2563EB] flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-slate-700 leading-relaxed">
                        <strong>Kontrol tata letak penuh:</strong> Atur urutan 7 blok beranda, 12
                        tautan menu publik (bisa sembunyikan/urutkan), dan letak tombol Masuk.
                      </div>
                    </li>
                  </ul>
                </div>

                {/* Right Card: Server EDIAJAR */}
                <div className="rounded-3xl bg-[#0B1120] text-white border border-slate-800 p-6 sm:p-7 shadow-lg">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 flex items-center justify-center">
                      <Server className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#10B981]">
                        Otomasi Infrastruktur
                      </p>
                      <h3 className="font-display-jakarta text-lg sm:text-xl font-extrabold text-white">
                        Yang dikerjakan server EDIAJAR
                      </h3>
                    </div>
                  </div>

                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-slate-300 leading-relaxed">
                        <strong className="text-white">Cepat &amp; terlindungi:</strong> Render
                        cepat halaman publik tanpa beban skrip berlebih, dengan{' '}
                        <span className="text-emerald-300 font-semibold">
                          rate-limit 60 permintaan/menit
                        </span>{' '}
                        per pengunjung.
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-slate-300 leading-relaxed">
                        <strong className="text-white">Data selalu mutakhir:</strong> Hitung
                        statistik agregat otomatis dari Data Induk, sembunyikan blok kosong, dan
                        turunkan agenda yang sudah lewat.
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-slate-300 leading-relaxed">
                        <strong className="text-white">SEO otomatis per sekolah:</strong> Hasilkan{' '}
                        <code className="px-1.5 py-0.5 rounded bg-white/10 text-emerald-300 text-xs">
                          robots.txt
                        </code>
                        ,{' '}
                        <code className="px-1.5 py-0.5 rounded bg-white/10 text-emerald-300 text-xs">
                          sitemap.xml
                        </code>
                        , Open Graph, dan structured data otomatis dari profil nyata.
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* 5. SECTION: LAYANAN PUBLIK */}
            <section id="layanan-publik" className="scroll-mt-28">
              <div className="mb-7">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#10B981]">
                  <Users className="w-3.5 h-3.5" />
                  Layanan Terintegrasi
                </span>
                <h2 className="font-display-jakarta text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
                  Layanan Publik Digital dalam Satu Ekosistem
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-2">
                  Aktifkan fitur layanan publik yang dibutuhkan sekolah lewat sakelar satu klik di Website Studio.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {PUBLIC_SERVICES.map((svc) => (
                  <div
                    key={svc.title}
                    className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center border ${svc.accent}`}
                      >
                        <svc.icon className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                        {svc.badge}
                      </span>
                    </div>
                    <h3 className="font-display-jakarta font-bold text-slate-900 text-base mb-2">
                      {svc.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                      {svc.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 6. SECTION: PAKET & DOMAIN */}
            <section id="paket-domain" className="scroll-mt-28">
              <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-xs">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-7 space-y-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <Award className="w-3.5 h-3.5" />
                      Termasuk Paket Dasar, Lengkap, Premium
                    </span>
                    <h2 className="font-display-jakarta text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                      Subdomain Resmi Instan &amp; Dukungan Domain Sekolah
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      Setiap sekolah otomatis memperoleh alamat{' '}
                      <code className="px-1.5 py-0.5 rounded bg-blue-50 text-[#2563EB] font-semibold text-xs sm:text-sm">
                        namasekolah.ediajar.id
                      </code>{' '}
                      dengan sertifikat SSL aktif, tanpa biaya hosting tambahan, serta siap ditautkan ke domain resmi{' '}
                      <strong>.sch.id</strong> sekolah Anda.
                    </p>
                  </div>

                  <div className="md:col-span-5 space-y-3">
                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 flex items-start gap-3">
                      <Building2 className="w-5 h-5 text-[#2563EB] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">Tanpa Biaya Server Terpisah</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Hosting, SSL, backup harian, dan 20 template sudah menyatu di langganan EDIAJAR.
                        </p>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 flex items-start gap-3">
                      <Clock className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">Rollback Aman 30 Hari</p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Bebas bereksperimen mengganti tema dan kembali ke tampilan lama kapan saja dalam 30 hari.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 7. SECTION: TANYA JAWAB (FAQ) */}
            <section id="tanya-jawab" className="scroll-mt-28">
              <div className="mb-6">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                  Tanya Jawab
                </span>
                <h2 className="font-display-jakarta text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
                  Pertanyaan yang Sering Diajukan
                </h2>
              </div>

              <div className="space-y-3">
                {FAQ_ITEMS.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={faq.question}
                      className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                      >
                        <span className="font-display-jakarta font-bold text-sm sm:text-base text-slate-900">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#2563EB]' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 pt-0 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                          <p className="pt-3">{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} <strong className="text-slate-800">EDIAJAR</strong> oleh{' '}
            <strong className="text-slate-700">PT. Hanjuang Cipta Gemilang</strong>. Seluruh hak cipta dilindungi.
          </p>
          <a
            href="/demo-sekolah"
            className="inline-flex items-center gap-1.5 font-semibold text-[#2563EB] hover:underline"
          >
            Coba Demo Sekolah
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </footer>
    </div>
  );
}
