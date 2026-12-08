'use client';

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, ArrowRight, LogIn, ShieldCheck } from 'lucide-react';
import PromoShell from '@/components/promo/PromoShell';
import { useLandingConfig } from '@/services/landingConfigService';

export default function MasukPortalPage() {
  const { config } = useLandingConfig();
  const [subdomain, setSubdomain] = useState('');

  const handleGoSubdomain = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = subdomain.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!cleaned) {
      window.location.href = '/FakeLogin';
      return;
    }
    window.location.href = `/FakeLogin?tenant=${encodeURIComponent(cleaned)}`;
  };

  return (
    <PromoShell>
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-3xl bg-white border border-slate-200/80 p-7 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto">
              <Globe className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Masuk ke Portal Sekolah</h1>
            <p className="text-xs sm:text-sm text-slate-600">{config.global.masukGuideText}</p>
          </div>

          <form onSubmit={handleGoSubdomain} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Alamat Subdomain Sekolah
              </label>
              <div className="flex items-center rounded-xl border border-slate-300 overflow-hidden focus-within:ring-2 focus-within:ring-[#2563EB]">
                <input
                  type="text"
                  value={subdomain}
                  onChange={(e) => setSubdomain(e.target.value)}
                  placeholder="namasekolah"
                  className="flex-1 px-3.5 py-2.5 text-sm font-semibold focus:outline-none"
                />
                <span className="px-3 py-2.5 bg-slate-100 text-slate-600 text-xs font-mono font-bold border-l border-slate-200">
                  {config.global.masukDomainSuffix}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-bold shadow-sm"
            >
              Lanjut ke Halaman Login
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
            <Link
              to="/FakeLogin"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
            >
              <LogIn className="w-4 h-4" />
              Masuk Langsung ke Portal Lokal (/FakeLogin)
            </Link>
            <p className="text-[11px] text-slate-400 text-center inline-flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
              Koneksi terenkripsi HTTPS &middot; EDIAJAR RBAC 6 Peran
            </p>
          </div>
        </div>
      </div>
    </PromoShell>
  );
}
