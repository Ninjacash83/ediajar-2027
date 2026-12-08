'use client';

import React from 'react';
import {
  MapPin,
  ExternalLink,
  Phone,
  Mail,
  GraduationCap,
  Award,
} from 'lucide-react';
import type { SchoolProfileData, TemplateMode } from '@/data/demoSchoolData';

interface SchoolContactFooterProps {
  profile: SchoolProfileData;
  template: TemplateMode;
  highContrast?: boolean;
}

export default function SchoolContactFooter({
  profile,
  template,
  highContrast = false,
}: SchoolContactFooterProps) {
  const isAsri = template === 'asri';

  return (
    <div id="kontak" className="scroll-mt-32">
      {/* Elevated Address & Google Maps Card */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className={`rounded-3xl border p-6 sm:p-8 shadow-md ${
              highContrast
                ? 'bg-black text-white border-yellow-400'
                : 'bg-white border-slate-200/80'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isAsri ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-[#2563EB]'
                    }`}
                  >
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Lokasi Sekolah
                    </p>
                    <h2 className="text-lg sm:text-xl font-extrabold">Alamat &amp; Kontak Resmi</h2>
                  </div>
                </div>

                <p
                  className={`text-sm sm:text-base leading-relaxed ${
                    highContrast ? 'text-yellow-100' : 'text-slate-600'
                  }`}
                >
                  {profile.address}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-[#2563EB]" />
                    {profile.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-[#10B981]" />
                    {profile.email}
                  </span>
                </div>
              </div>

              <div className="w-full md:w-auto md:min-w-[280px]">
                <a
                  href={profile.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold border transition-colors ${
                    highContrast
                      ? 'border-yellow-400 text-yellow-300 hover:bg-yellow-400 hover:text-black'
                      : isAsri
                        ? 'border-emerald-600 text-emerald-700 hover:bg-emerald-50'
                        : 'border-[#2563EB] text-[#2563EB] hover:bg-blue-50'
                  }`}
                >
                  Buka Lokasi di Google Maps
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Public School Footer */}
      <footer
        className={`border-t pt-12 pb-8 ${
          highContrast
            ? 'bg-black text-white border-yellow-400'
            : isAsri
              ? 'bg-emerald-950 text-emerald-100 border-emerald-900'
              : 'bg-slate-900 text-slate-300 border-slate-800'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            {/* Left School Identity */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0 ${
                    isAsri ? 'bg-emerald-600' : 'bg-[#2563EB]'
                  }`}
                >
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base leading-tight">
                    {profile.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 mt-0.5">
                    <Award className="w-3 h-3" />
                    {profile.accreditation} &middot; NPSN {profile.npsn}
                  </span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-white/75">{profile.tagline}</p>
              <p className="text-xs leading-relaxed text-white/60">{profile.address}</p>
            </div>

            {/* Right 4 Link Groups */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
              <div>
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-white mb-3">
                  TAUTAN UTAMA
                </h4>
                <ul className="space-y-2 text-xs text-white/75">
                  <li>
                    <a href="#beranda" className="hover:text-white transition-colors">
                      Beranda
                    </a>
                  </li>
                  <li>
                    <a href="#fasilitas" className="hover:text-white transition-colors">
                      Fasilitas &amp; Profil
                    </a>
                  </li>
                  <li>
                    <a href="#program" className="hover:text-white transition-colors">
                      Program Unggulan
                    </a>
                  </li>
                  <li>
                    <a href="#spmb" className="hover:text-white transition-colors">
                      SPMB 2026/2027
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-white mb-3">
                  INFORMASI
                </h4>
                <ul className="space-y-2 text-xs text-white/75">
                  <li>
                    <a href="#pengumuman" className="hover:text-white transition-colors">
                      Pengumuman
                    </a>
                  </li>
                  <li>
                    <a href="#berita" className="hover:text-white transition-colors">
                      Berita Terbaru
                    </a>
                  </li>
                  <li>
                    <a href="#testimoni" className="hover:text-white transition-colors">
                      Kata Mereka
                    </a>
                  </li>
                  <li>
                    <a href="/PublicSchedule" className="hover:text-white transition-colors">
                      Jadwal Pelajaran
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-white mb-3">
                  LAYANAN
                </h4>
                <ul className="space-y-2 text-xs text-white/75">
                  <li>
                    <a href="#kontak" className="hover:text-white transition-colors">
                      Pusat Unduhan
                    </a>
                  </li>
                  <li>
                    <a href="#kontak" className="hover:text-white transition-colors">
                      Maklumat Pelayanan
                    </a>
                  </li>
                  <li>
                    <a href="#kontak" className="hover:text-white transition-colors">
                      Standar Pelayanan
                    </a>
                  </li>
                  <li>
                    <a href="/Pengaduan" className="hover:text-white transition-colors">
                      Aspirasi &amp; Pengaduan
                    </a>
                  </li>
                  <li>
                    <a href="/BukuTamu" className="hover:text-white transition-colors">
                      Buku Tamu QR
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-white mb-3">
                  MEDIA
                </h4>
                <ul className="space-y-2 text-xs text-white/75">
                  <li>
                    <a href="/StandaloneDashboard" className="hover:text-white transition-colors">
                      Mading Digital
                    </a>
                  </li>
                  <li>
                    <a href="/Teachers" className="hover:text-white transition-colors">
                      Guru &amp; Staf
                    </a>
                  </li>
                  <li>
                    <a href="#galeri" className="hover:text-white transition-colors">
                      Galeri
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55">
            <p>
              &copy; {new Date().getFullYear()} {profile.name}. Ditenagai oleh{' '}
              <strong className="text-white/85">EDIAJAR e-Humas</strong> (PT. Hanjuang Cipta
              Gemilang).
            </p>
            <a href="/e-humas" className="text-emerald-300 hover:underline font-semibold">
              Pelajari EDIAJAR e-Humas &rarr;
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
