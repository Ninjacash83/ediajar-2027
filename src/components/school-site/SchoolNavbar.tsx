'use client';

import React, { useState } from 'react';
import {
  GraduationCap,
  ChevronDown,
  Search,
  Menu,
  X,
  Download,
  FileCheck2,
  Calendar,
  LogIn,
  ClipboardCheck,
  MessageCircle,
} from 'lucide-react';
import type { SchoolProfileData, TemplateMode } from '@/data/demoSchoolData';

interface SchoolNavbarProps {
  profile: SchoolProfileData;
  template: TemplateMode;
  highContrast?: boolean;
}

export default function SchoolNavbar({
  profile,
  template,
  highContrast = false,
}: SchoolNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const isAsri = template === 'asri';
  const isMeridian = template === 'meridian';

  const dropdownItems: Record<string, { label: string; href: string }[]> = {
    Informasi: [
      { label: 'Pengumuman', href: '#pengumuman' },
      { label: 'Berita Terbaru', href: '#berita' },
      { label: 'Info SPMB 2026/2027', href: '#spmb' },
    ],
    Layanan: [
      { label: 'Aspirasi & Pengaduan', href: '#kontak' },
      { label: 'Buku Tamu Digital QR', href: '#kontak' },
      { label: 'Standar & Maklumat Pelayanan', href: '#kontak' },
      { label: 'Pusat Unduhan', href: '#kontak' },
    ],
    Media: [
      { label: 'Galeri Kegiatan', href: '#galeri' },
      { label: 'Mading Digital', href: '#pengumuman' },
      { label: 'Program Unggulan', href: '#program' },
    ],
  };

  // ── ASRI / MADANI STYLE: Floating Rounded-Full White Pill Navbar ──
  if (isAsri) {
    return (
      <div className="sticky top-[52px] z-30 px-4 sm:px-6 lg:px-8 pt-4 pb-2">
        <div
          className={`max-w-7xl mx-auto rounded-full px-4 sm:px-6 h-16 flex items-center justify-between gap-3 shadow-md border transition-all ${
            highContrast
              ? 'bg-black text-white border-yellow-400'
              : 'bg-white/95 backdrop-blur-md text-slate-900 border-emerald-200/70'
          }`}
        >
          {/* Brand */}
          <a href="#beranda" className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
              {profile.logoUrl ? (
                <img
                  src={profile.logoUrl}
                  alt={profile.name}
                  className="w-full h-full object-contain rounded-full p-1 bg-white"
                />
              ) : (
                <GraduationCap className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm truncate leading-tight">{profile.name}</p>
              <p
                className={`text-[11px] truncate ${
                  highContrast ? 'text-yellow-300' : 'text-emerald-700 font-medium'
                }`}
              >
                {profile.jenjang} • {profile.city}
              </p>
            </div>
          </a>

          {/* Center Quick Links (Desktop) */}
          <nav className="hidden xl:flex items-center gap-5 text-xs font-semibold text-slate-600">
            <a href="#beranda" className="hover:text-emerald-700 transition-colors">
              Beranda
            </a>
            <a href="#fasilitas" className="hover:text-emerald-700 transition-colors">
              Fasilitas
            </a>
            <a href="#program" className="hover:text-emerald-700 transition-colors">
              Program
            </a>
            <a href="#galeri" className="hover:text-emerald-700 transition-colors">
              Galeri
            </a>
            <a href="#berita" className="hover:text-emerald-700 transition-colors">
              Berita
            </a>
          </nav>

          {/* Right Pill Buttons */}
          <div className="hidden md:flex items-center gap-2">
            <a
              href="/StandaloneBarcodeAttendance"
              className="px-3.5 py-2 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
            >
              Presensi
            </a>
            <a
              href="#spmb"
              className="px-4 py-2 rounded-full text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white shadow-sm transition-colors"
            >
              Daftar SPMB 2026/2027
            </a>
            <a
              href={`https://wa.me/${profile.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-full text-xs font-semibold border border-emerald-600 text-emerald-700 hover:bg-emerald-50 transition-colors inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
            <a
              href="/FakeLogin"
              className="px-3.5 py-2 rounded-full text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors"
            >
              Masuk
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-full hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden mt-2 max-w-7xl mx-auto rounded-2xl bg-white border border-emerald-100 shadow-lg p-4 space-y-2">
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <a
                href="#beranda"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-xl bg-slate-50"
              >
                Beranda
              </a>
              <a
                href="#pengumuman"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-xl bg-slate-50"
              >
                Pengumuman
              </a>
              <a
                href="#program"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-xl bg-slate-50"
              >
                Program
              </a>
              <a
                href="#kontak"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-xl bg-slate-50"
              >
                Kontak
              </a>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
              <a
                href="#spmb"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded-full text-xs font-semibold bg-teal-600 text-white"
              >
                Daftar SPMB 2026/2027
              </a>
              <a
                href="/FakeLogin"
                className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-900 text-white"
              >
                Masuk
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── WIBAWA / RAMAH / MERIDIAN STYLE: Dark Navy Utility Bar + Main White Navbar ──
  return (
    <div className="sticky top-[52px] z-30">
      {/* Dark Navy Utility Bar */}
      <div
        className={`text-xs border-b ${
          highContrast
            ? 'bg-black text-yellow-300 border-yellow-400'
            : isMeridian
              ? 'bg-slate-950 text-slate-300 border-slate-800'
              : 'bg-[#0B1B3A] text-slate-200 border-slate-800/80'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 truncate">
            <Calendar className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
            <span className="truncate">{todayFormatted}</span>
          </div>
          <div className="hidden sm:flex items-center gap-5">
            <a
              href="#kontak"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              Pusat Unduhan
            </a>
            <a
              href="#kontak"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
              Maklumat Pelayanan
            </a>
          </div>
        </div>
      </div>

      {/* Main White Navbar */}
      <div
        className={`border-b shadow-xs ${
          highContrast
            ? 'bg-black text-white border-yellow-400'
            : 'bg-white/95 backdrop-blur-md text-slate-900 border-slate-200/80'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* School Logo + Name */}
          <a href="#beranda" className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center flex-shrink-0 shadow-sm shadow-blue-600/20">
              {profile.logoUrl ? (
                <img
                  src={profile.logoUrl}
                  alt={profile.name}
                  className="w-full h-full object-contain rounded-xl p-1 bg-white"
                />
              ) : (
                <GraduationCap className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-extrabold text-sm sm:text-base truncate leading-tight">
                {profile.name}
              </p>
              <p
                className={`text-[11px] font-semibold truncate ${
                  highContrast ? 'text-yellow-300' : 'text-slate-500'
                }`}
              >
                {profile.jenjang} • {profile.city} • NPSN {profile.npsn}
              </p>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            <a
              href="#beranda"
              className="px-3 py-2 rounded-lg text-sm font-semibold hover:bg-blue-50 hover:text-[#2563EB] transition-colors"
            >
              Beranda
            </a>
            <a
              href="#fasilitas"
              className="px-3 py-2 rounded-lg text-sm font-semibold hover:bg-blue-50 hover:text-[#2563EB] transition-colors"
            >
              Profil
            </a>
            {Object.entries(dropdownItems).map(([label, links]) => (
              <div
                key={label}
                className="relative"
                onMouseEnter={() => setOpenDropdown(label)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === label ? null : label)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-blue-50 hover:text-[#2563EB] transition-colors"
                >
                  {label}
                  <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                </button>
                {openDropdown === label && (
                  <div className="absolute left-0 top-full pt-1 w-56 z-50">
                    <div className="rounded-xl bg-white text-slate-800 border border-slate-200 shadow-lg py-1.5">
                      {links.map((item) => (
                        <a
                          key={item.label}
                          href={item.href}
                          onClick={() => setOpenDropdown(null)}
                          className="block px-4 py-2 text-xs font-semibold hover:bg-blue-50 hover:text-[#2563EB] transition-colors"
                        >
                          {item.label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-2">
            <a
              href="#berita"
              aria-label="Cari informasi"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
            >
              <Search className="w-4 h-4" />
            </a>
            <a
              href="/StandaloneBarcodeAttendance"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-slate-700 transition-colors"
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-[#2563EB]" />
              Presensi
            </a>
            <a
              href="/FakeLogin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] hover:bg-blue-700 text-white shadow-sm shadow-blue-600/20 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              Masuk
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white text-slate-800 px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <a href="#beranda" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">
                Beranda
              </a>
              <a href="#pengumuman" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">
                Pengumuman
              </a>
              <a href="#fasilitas" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">
                Fasilitas
              </a>
              <a href="#program" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">
                Program
              </a>
              <a href="#galeri" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">
                Galeri
              </a>
              <a href="#spmb" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">
                SPMB 2026/2027
              </a>
            </div>
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <a
                href="/StandaloneBarcodeAttendance"
                className="flex-1 text-center px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200"
              >
                Presensi
              </a>
              <a
                href="/FakeLogin"
                className="flex-1 text-center px-3 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white"
              >
                Masuk
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
