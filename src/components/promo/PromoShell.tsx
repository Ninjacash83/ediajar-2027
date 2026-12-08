'use client';

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  MessageCircle,
  LogIn,
} from 'lucide-react';
import { useLandingConfig } from '@/services/landingConfigService';
import RoleSimulationSwitcher from '@/components/rbac/RoleSimulationSwitcher';

interface PromoShellProps {
  children: React.ReactNode;
}

export default function PromoShell({ children }: PromoShellProps) {
  const { config } = useLandingConfig();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const waHref = `https://wa.me/${config.global.whatsappNumber}?text=${encodeURIComponent(
    config.global.defaultWaMessage
  )}`;

  const enabledCategories = config.moduleCategories.filter((c) => c.enabled);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Promo Banner */}
      {config.promoBanner.enabled && (
        <div
          className="text-white text-xs py-2 px-4 text-center"
          style={{ backgroundColor: config.promoBanner.bgColor }}
        >
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2">
            <span className="font-medium">{config.promoBanner.text}</span>
            {config.promoBanner.ctaLabel && (
              <Link
                to={config.promoBanner.ctaHref}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 hover:bg-white/30 font-bold transition-colors"
              >
                {config.promoBanner.ctaLabel}
                <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Main Sticky Navbar with Dynamic Mega Menu */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shadow-sm shadow-blue-600/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-base leading-none tracking-tight">EDIAJAR</p>
              <p className="text-[10px] text-slate-500 font-semibold">
                PT. Hanjuang Cipta Gemilang
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1 text-xs font-semibold text-slate-700">
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMegaOpen((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-[#2563EB]"
              >
                Fitur &amp; Modul
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {megaOpen && (
                <div className="absolute left-0 top-full pt-2 w-[720px] z-50">
                  <div className="rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 grid grid-cols-2 gap-4">
                    {enabledCategories.map((cat) => (
                      <div key={cat.id} className="space-y-1.5">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                          {cat.name}
                        </p>
                        {cat.modules
                          .filter((m) => m.enabled)
                          .slice(0, 4)
                          .map((mod) => (
                            <Link
                              key={mod.id}
                              to={mod.href}
                              onClick={() => setMegaOpen(false)}
                              className="block px-2.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                            >
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-900">
                                  {mod.name}
                                </span>
                                {mod.badge && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-50 text-[#2563EB]">
                                    {mod.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 line-clamp-1">
                                {mod.shortDesc}
                              </p>
                            </Link>
                          ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link to="/e-humas" className="px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-[#2563EB]">
              e-Humas
            </Link>
            <Link to="/aplikasi-hp" className="px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-[#2563EB]">
              Aplikasi HP
            </Link>
            <Link to="/harga" className="px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-[#2563EB]">
              Harga
            </Link>
            <Link to="/artikel" className="px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-[#2563EB]">
              Artikel
            </Link>
            <Link to="/video" className="px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-[#2563EB]">
              Video
            </Link>
            <Link to="/tentang" className="px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-[#2563EB]">
              Tentang
            </Link>
          </nav>

          {/* Right CTAs */}
          <div className="hidden md:flex items-center gap-2">
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
            <Link
              to="/masuk"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-600/20"
            >
              <LogIn className="w-3.5 h-3.5" />
              Masuk
            </Link>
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
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 text-xs font-semibold">
            <div className="grid grid-cols-2 gap-2">
              <Link to="/" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">Beranda</Link>
              <Link to="/e-humas" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">e-Humas</Link>
              <Link to="/aplikasi-hp" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">Aplikasi HP</Link>
              <Link to="/harga" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">Harga</Link>
              <Link to="/artikel" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">Artikel</Link>
              <Link to="/video" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">Video</Link>
              <Link to="/tentang" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">Tentang</Link>
              <Link to="/demo-sekolah" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-slate-50">Demo Sekolah</Link>
            </div>
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <Link to="/masuk" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 rounded-xl bg-[#2563EB] text-white">
                Masuk Portal
              </Link>
              <a href={waHref} target="_blank" rel="noreferrer" className="flex-1 text-center py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                WhatsApp
              </a>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Dynamic Global Footer */}
      <footer className="bg-[#0B1120] text-slate-300 border-t border-slate-800 pt-12 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
            <div className="md:col-span-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-extrabold text-white text-base leading-none">EDIAJAR</p>
                  <p className="text-[11px] text-slate-400">{config.about.companyName}</p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{config.global.metaDescription}</p>
              <p className="text-xs text-slate-500">
                {config.global.address} &middot; {config.global.email}
              </p>
            </div>

            <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
              <div>
                <p className="font-bold text-white mb-2.5">Produk</p>
                <ul className="space-y-2 text-slate-400">
                  <li><Link to="/#fitur" className="hover:text-white">17+ Modul</Link></li>
                  <li><Link to="/e-humas" className="hover:text-white">e-Humas &amp; 8 Template</Link></li>
                  <li><Link to="/aplikasi-hp" className="hover:text-white">Aplikasi HP</Link></li>
                  <li><Link to="/harga" className="hover:text-white">Paket &amp; Harga</Link></li>
                </ul>
              </div>
              <div>
                <p className="font-bold text-white mb-2.5">Demo &amp; Portal</p>
                <ul className="space-y-2 text-slate-400">
                  <li><Link to="/demo-sekolah" className="hover:text-white">Demo Website Sekolah</Link></li>
                  <li><Link to="/buku-tamu" className="hover:text-white">Buku Tamu QR</Link></li>
                  <li><Link to="/aspirasi" className="hover:text-white">Aspirasi Bertiket</Link></li>
                  <li><Link to="/mading" className="hover:text-white">Mading TV Lobi</Link></li>
                </ul>
              </div>
              <div>
                <p className="font-bold text-white mb-2.5">Sumber Daya</p>
                <ul className="space-y-2 text-slate-400">
                  <li><Link to="/artikel" className="hover:text-white">Artikel &amp; Berita</Link></li>
                  <li><Link to="/video" className="hover:text-white">Video Tutorial</Link></li>
                  <li><Link to="/tentang" className="hover:text-white">Tentang Kami</Link></li>
                  <li><Link to="/masuk" className="hover:text-white">Masuk Sekolah</Link></li>
                </ul>
              </div>
              <div>
                <p className="font-bold text-white mb-2.5">Kontak</p>
                <ul className="space-y-2 text-slate-400">
                  <li><a href={waHref} target="_blank" rel="noreferrer" className="hover:text-emerald-300">WhatsApp Resmi</a></li>
                  <li><a href={config.global.instagram} target="_blank" rel="noreferrer" className="hover:text-white">Instagram</a></li>
                  <li><a href={config.global.youtube} target="_blank" rel="noreferrer" className="hover:text-white">YouTube</a></li>
                </ul>
              </div>
            </div>
          </div>
          <p className="pt-6 text-xs text-slate-500 text-center">
            &copy; {new Date().getFullYear()} EDIAJAR by {config.about.companyName}. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>

      <RoleSimulationSwitcher />
    </div>
  );
}
