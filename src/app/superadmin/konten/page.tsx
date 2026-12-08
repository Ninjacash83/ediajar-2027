'use client';

import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Globe,
  CheckCircle2,
  Clock,
  Save,
} from 'lucide-react';
import { toast } from 'sonner';
import SuperadminShell from '@/components/superadmin/SuperadminShell';

type CmsType = 'Berita' | 'Artikel' | 'Agenda/Event' | 'Video Tutorial' | 'FAQ';
type CmsStatus = 'Draft' | 'Terjadwal' | 'Terbit';

interface CmsItem {
  id: string;
  type: CmsType;
  title: string;
  slug: string;
  category: string;
  status: CmsStatus;
  seoDescription: string;
  targetPath: string;
  updatedAt: string;
}

const INITIAL_CMS: CmsItem[] = [
  {
    id: 'cms-1',
    type: 'Artikel',
    title: 'Panduan Transformasi Digital Sekolah dengan EDIAJAR e-Humas 2026',
    slug: 'panduan-transformasi-digital-sekolah-ediajar',
    category: 'Edukasi SaaS',
    status: 'Terbit',
    seoDescription: 'Pelajari cara mengaktifkan website sekolah resmi, buku tamu QR, dan mading TV lobi dalam 5 menit.',
    targetPath: '/artikel',
    updatedAt: '2026-12-06',
  },
  {
    id: 'cms-2',
    type: 'Video Tutorial',
    title: 'Cara Mengatur 8 Template Website Sekolah di Website Studio',
    slug: 'tutorial-8-template-website-studio',
    category: 'Tutorial Admin',
    status: 'Terbit',
    seoDescription: 'Video langkah demi langkah memilih template Penggalang hingga Pandega di EDIAJAR.',
    targetPath: '/video',
    updatedAt: '2026-12-05',
  },
  {
    id: 'cms-3',
    type: 'FAQ',
    title: 'Apakah domain .sch.id bisa ditautkan ke subdomain EDIAJAR?',
    slug: 'faq-domain-sch-id',
    category: 'Domain & Paket',
    status: 'Terbit',
    seoDescription: 'Ya, sekolah dapat menautkan domain resmi .sch.id dengan SSL otomatis.',
    targetPath: '/#faq',
    updatedAt: '2026-12-04',
  },
  {
    id: 'cms-4',
    type: 'Agenda/Event',
    title: 'Webinar Nasional: Implementasi CBT 2.0 & Modul Ajar AI',
    slug: 'webinar-nasional-cbt-ai',
    category: 'Event',
    status: 'Terjadwal',
    seoDescription: 'Ikuti sesi live bersama tim produk PT. Hanjuang Cipta Gemilang.',
    targetPath: '/artikel',
    updatedAt: '2026-12-07',
  },
];

export default function SuperadminKontenPage() {
  const [items, setItems] = useState<CmsItem[]>(INITIAL_CMS);
  const [filterType, setFilterType] = useState<'Semua' | CmsType>('Semua');
  const [selectedId, setSelectedId] = useState<string>(INITIAL_CMS[0].id);

  const active = items.find((i) => i.id === selectedId) || items[0];

  const updateActive = (patch: Partial<CmsItem>) => {
    setItems((prev) => prev.map((i) => (i.id === active.id ? { ...i, ...patch } : i)));
  };

  const createNew = () => {
    const id = `cms-${Date.now()}`;
    const next: CmsItem = {
      id,
      type: 'Berita',
      title: 'Judul Konten Baru EDIAJAR',
      slug: `konten-baru-${Date.now()}`,
      category: 'Umum',
      status: 'Draft',
      seoDescription: 'Ringkasan SEO untuk halaman utama website EDIAJAR.',
      targetPath: '/artikel',
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setItems((prev) => [next, ...prev]);
    setSelectedId(id);
    toast.info('Draft konten baru dibuat');
  };

  const filtered = filterType === 'Semua' ? items : items.filter((i) => i.type === filterType);

  return (
    <SuperadminShell
      title="CMS Konten Utama EDIAJAR"
      subtitle="Kelola Berita, Artikel (/artikel), Video Tutorial (/video), Agenda, dan FAQ (/#faq)"
      actions={
        <button
          type="button"
          onClick={createNew}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" />
          Konten Baru
        </button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left List */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0F172A] border border-slate-800/90 p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(['Semua', 'Berita', 'Artikel', 'Agenda/Event', 'Video Tutorial', 'FAQ'] as const).map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterType(t)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                    filterType === t
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              )
            )}
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                  item.id === active.id
                    ? 'bg-indigo-600/15 border-indigo-500/60'
                    : 'bg-slate-900/70 border-slate-800 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase text-indigo-300">
                    {item.type} &middot; {item.targetPath}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.status === 'Terbit'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : item.status === 'Terjadwal'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="text-xs font-bold text-white line-clamp-2">{item.title}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Right Editor & SEO Preview */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0F172A] border border-slate-800/90 p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
              <FileText className="w-4 h-4 text-indigo-400" />
              Editor Konten &amp; SEO
            </span>
            <button
              type="button"
              onClick={() => toast.success(`Konten "${active.title}" disimpan (${active.status})`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              <Save className="w-3.5 h-3.5" />
              Simpan
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Jenis</label>
              <select
                value={active.type}
                onChange={(e) => updateActive({ type: e.target.value as CmsType })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              >
                <option value="Berita">Berita</option>
                <option value="Artikel">Artikel</option>
                <option value="Agenda/Event">Agenda/Event</option>
                <option value="Video Tutorial">Video Tutorial</option>
                <option value="FAQ">FAQ</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Kategori</label>
              <input
                type="text"
                value={active.category}
                onChange={(e) => updateActive({ category: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Status</label>
              <select
                value={active.status}
                onChange={(e) => updateActive({ status: e.target.value as CmsStatus })}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              >
                <option value="Draft">Draft</option>
                <option value="Terjadwal">Terjadwal</option>
                <option value="Terbit">Terbit</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Judul</label>
            <input
              type="text"
              value={active.title}
              onChange={(e) => updateActive({ title: e.target.value })}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-semibold text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              Meta Deskripsi SEO
            </label>
            <textarea
              rows={3}
              value={active.seoDescription}
              onChange={(e) => updateActive({ seoDescription: e.target.value })}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 p-3 text-xs text-slate-200"
            />
          </div>

          {/* Google SEO Preview Box */}
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
              Preview SEO Google
            </p>
            <p className="text-[11px] text-emerald-400 font-mono">
              https://ediajar.id{active.targetPath}/{active.slug}
            </p>
            <p className="text-sm font-bold text-blue-400">{active.title}</p>
            <p className="text-xs text-slate-400 line-clamp-2">{active.seoDescription}</p>
            <div className="pt-2 flex items-center gap-2 text-[11px] text-slate-500">
              {active.status === 'Terbit' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Clock className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>Terakhir diperbarui {active.updatedAt}</span>
            </div>
          </div>
        </div>
      </div>
    </SuperadminShell>
  );
}
