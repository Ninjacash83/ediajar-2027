'use client';

import React, { useState, useEffect } from 'react';
import {
  Globe,
  Save,
  RotateCcw,
  ExternalLink,
  Sparkles,
  Layers,
  CreditCard,
  Smartphone,
  Palette,
  FileText,
  Settings,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { toast } from 'sonner';
import SuperadminShell from '@/components/superadmin/SuperadminShell';
import {
  loadLandingConfig,
  saveLandingConfig,
  resetLandingConfig,
} from '@/services/landingConfigService';
import {
  DEFAULT_LANDING_CONFIG,
  type LandingCmsConfig,
  type ModuleBadge,
  type PromoArticle,
  type PromoFaq,
  type PromoVideo,
} from '@/data/ediajarData';

type CmsTab =
  | 'beranda'
  | 'modul'
  | 'harga'
  | 'mobile'
  | 'templates'
  | 'konten'
  | 'global';

const TABS: { id: CmsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'beranda', label: '1. Beranda & Hero', icon: Sparkles },
  { id: 'modul', label: '2. 17+ Modul', icon: Layers },
  { id: 'harga', label: '3. Harga & WA', icon: CreditCard },
  { id: 'mobile', label: '4. Aplikasi HP', icon: Smartphone },
  { id: 'templates', label: '5. 8 Template', icon: Palette },
  { id: 'konten', label: '6. Artikel/Video/FAQ', icon: FileText },
  { id: 'global', label: '7. Kontak & SEO', icon: Settings },
];

export default function SuperadminWebsitePromosiPage() {
  const [activeTab, setActiveTab] = useState<CmsTab>('beranda');
  const [subContentTab, setSubContentTab] = useState<'artikel' | 'video' | 'faq' | 'tentang'>('artikel');
  const [cfg, setCfg] = useState<LandingCmsConfig>(DEFAULT_LANDING_CONFIG);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadLandingConfig().then((loaded) => setCfg(loaded));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await saveLandingConfig(cfg);
      setCfg(saved);
      toast.success('Konfigurasi Website & Landing Promosi tersimpan & langsung aktif live!');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const reset = await resetLandingConfig();
      setCfg(reset);
      toast.info('Konfigurasi website dikembalikan ke data default EDIAJAR');
    } finally {
      setSaving(false);
    }
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= cfg.sections.length) return;
    const next = [...cfg.sections];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    setCfg({ ...cfg, sections: next });
  };

  const addModule = (catId: string) => {
    setCfg((prev) => ({
      ...prev,
      moduleCategories: prev.moduleCategories.map((c) =>
        c.id === catId
          ? {
              ...c,
              modules: [
                ...c.modules,
                {
                  id: `mod-${Date.now()}`,
                  name: 'Modul Baru',
                  shortDesc: 'Deskripsi singkat modul baru.',
                  fullDesc: 'Deskripsi lengkap modul.',
                  icon: 'sparkles',
                  badge: 'Baru',
                  enabled: true,
                  href: '/Dashboard',
                },
              ],
            }
          : c
      ),
    }));
  };

  return (
    <SuperadminShell
      title="Website & Landing Promosi CMS"
      subtitle="Sumber data live untuk /, /harga, /aplikasi-hp, /e-humas, /demo-sekolah, /artikel, /video, /tentang, /masuk"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            Lihat Website Live
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            type="button"
            disabled={saving}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Default
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/25"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Menyimpan...' : 'Simpan & Terbitkan'}
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* 7 Tabs Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
                activeTab === t.id
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                  : 'bg-[#0F172A] text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: BERANDA & HERO PROMOSI */}
        {activeTab === 'beranda' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 space-y-5">
              {/* Top Promo Banner */}
              <section className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-sm text-white">Top Promo Banner / Announcement Bar</h2>
                  <label className="inline-flex items-center gap-2 text-xs text-slate-300 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cfg.promoBanner.enabled}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          promoBanner: { ...cfg.promoBanner, enabled: e.target.checked },
                        })
                      }
                      className="rounded border-slate-700"
                    />
                    Aktif
                  </label>
                </div>
                <input
                  type="text"
                  value={cfg.promoBanner.text}
                  onChange={(e) =>
                    setCfg({ ...cfg, promoBanner: { ...cfg.promoBanner, text: e.target.value } })
                  }
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
                  placeholder="Teks pengumuman promo..."
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Warna Latar</label>
                    <input
                      type="color"
                      value={cfg.promoBanner.bgColor}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          promoBanner: { ...cfg.promoBanner, bgColor: e.target.value },
                        })
                      }
                      className="h-9 w-full rounded-lg bg-slate-900 border border-slate-700 p-1"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Label CTA</label>
                    <input
                      type="text"
                      value={cfg.promoBanner.ctaLabel}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          promoBanner: { ...cfg.promoBanner, ctaLabel: e.target.value },
                        })
                      }
                      className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Tautan CTA</label>
                    <input
                      type="text"
                      value={cfg.promoBanner.ctaHref}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          promoBanner: { ...cfg.promoBanner, ctaHref: e.target.value },
                        })
                      }
                      className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
                    />
                  </div>
                </div>
              </section>

              {/* Hero Section */}
              <section className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3.5">
                <h2 className="font-bold text-sm text-white">Hero Section &amp; Trust Badges</h2>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Headline Utama</label>
                  <input
                    type="text"
                    value={cfg.hero.headline}
                    onChange={(e) =>
                      setCfg({ ...cfg, hero: { ...cfg.hero, headline: e.target.value } })
                    }
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-bold text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Subheadline</label>
                  <textarea
                    rows={3}
                    value={cfg.hero.subheadline}
                    onChange={(e) =>
                      setCfg({ ...cfg, hero: { ...cfg.hero, subheadline: e.target.value } })
                    }
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 p-3 text-xs text-slate-200"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">CTA Utama (Label)</label>
                    <input
                      type="text"
                      value={cfg.hero.primaryCtaLabel}
                      onChange={(e) =>
                        setCfg({ ...cfg, hero: { ...cfg.hero, primaryCtaLabel: e.target.value } })
                      }
                      className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">CTA Utama (Link)</label>
                    <input
                      type="text"
                      value={cfg.hero.primaryCtaHref}
                      onChange={(e) =>
                        setCfg({ ...cfg, hero: { ...cfg.hero, primaryCtaHref: e.target.value } })
                      }
                      className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">CTA Sekunder (Label)</label>
                    <input
                      type="text"
                      value={cfg.hero.secondaryCtaLabel}
                      onChange={(e) =>
                        setCfg({ ...cfg, hero: { ...cfg.hero, secondaryCtaLabel: e.target.value } })
                      }
                      className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">CTA Sekunder (Link)</label>
                    <input
                      type="text"
                      value={cfg.hero.secondaryCtaHref}
                      onChange={(e) =>
                        setCfg({ ...cfg, hero: { ...cfg.hero, secondaryCtaHref: e.target.value } })
                      }
                      className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Trust Badges (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={cfg.hero.trustBadges.join(', ')}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        hero: {
                          ...cfg.hero,
                          trustBadges: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
                  />
                </div>
              </section>
            </div>

            {/* Right: Section Visibility & Order */}
            <div className="lg:col-span-5 rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3">
              <h2 className="font-bold text-sm text-white">Urutan &amp; Visibilitas Bagian Beranda</h2>
              <p className="text-xs text-slate-400">
                Aktifkan, sembunyikan, atau ubah urutan bagian yang tampil pada beranda utama (`/`).
              </p>
              <div className="space-y-2">
                {cfg.sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800"
                  >
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setCfg({
                            ...cfg,
                            sections: cfg.sections.map((s) =>
                              s.id === sec.id ? { ...s, visible: !s.visible } : s
                            ),
                          })
                        }
                        className={sec.visible ? 'text-emerald-400' : 'text-slate-500'}
                      >
                        {sec.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <span
                        className={`text-xs font-semibold ${
                          sec.visible ? 'text-white' : 'text-slate-500 line-through'
                        }`}
                      >
                        {idx + 1}. {sec.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        className="p-1 rounded hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === cfg.sections.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        className="p-1 rounded hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MANAJEMEN 17+ MODUL & FITUR */}
        {activeTab === 'modul' && (
          <div className="space-y-4">
            {cfg.moduleCategories.map((cat) => (
              <div
                key={cat.id}
                className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={cat.enabled}
                      onChange={() =>
                        setCfg({
                          ...cfg,
                          moduleCategories: cfg.moduleCategories.map((c) =>
                            c.id === cat.id ? { ...c, enabled: !c.enabled } : c
                          ),
                        })
                      }
                      className="rounded border-slate-700"
                    />
                    <h3 className="font-bold text-sm text-white">{cat.name}</h3>
                    <span className="text-[11px] text-slate-400">({cat.modules.length} modul)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => addModule(cat.id)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold"
                  >
                    <Plus className="w-3 h-3" />
                    Tambah Modul
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {cat.modules.map((mod) => (
                    <div
                      key={mod.id}
                      className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={mod.enabled}
                          onChange={() =>
                            setCfg({
                              ...cfg,
                              moduleCategories: cfg.moduleCategories.map((c) =>
                                c.id === cat.id
                                  ? {
                                      ...c,
                                      modules: c.modules.map((m) =>
                                        m.id === mod.id ? { ...m, enabled: !m.enabled } : m
                                      ),
                                    }
                                  : c
                              ),
                            })
                          }
                        />
                        <input
                          type="text"
                          value={mod.name}
                          onChange={(e) =>
                            setCfg({
                              ...cfg,
                              moduleCategories: cfg.moduleCategories.map((c) =>
                                c.id === cat.id
                                  ? {
                                      ...c,
                                      modules: c.modules.map((m) =>
                                        m.id === mod.id ? { ...m, name: e.target.value } : m
                                      ),
                                    }
                                  : c
                              ),
                            })
                          }
                          className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-bold text-white"
                        />
                        <select
                          value={mod.badge || ''}
                          onChange={(e) =>
                            setCfg({
                              ...cfg,
                              moduleCategories: cfg.moduleCategories.map((c) =>
                                c.id === cat.id
                                  ? {
                                      ...c,
                                      modules: c.modules.map((m) =>
                                        m.id === mod.id
                                          ? {
                                              ...m,
                                              badge: (e.target.value || undefined) as
                                                | ModuleBadge
                                                | undefined,
                                            }
                                          : m
                                      ),
                                    }
                                  : c
                              ),
                            })
                          }
                          className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-amber-300"
                        >
                          <option value="">Tanpa Badge</option>
                          <option value="IoT-Ready">IoT-Ready</option>
                          <option value="AI-Powered">AI-Powered</option>
                          <option value="WA-Sync">WA-Sync</option>
                          <option value="Populer">Populer</option>
                          <option value="Baru">Baru</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setCfg({
                              ...cfg,
                              moduleCategories: cfg.moduleCategories.map((c) =>
                                c.id === cat.id
                                  ? { ...c, modules: c.modules.filter((m) => m.id !== mod.id) }
                                  : c
                              ),
                            })
                          }
                          className="p-1 text-rose-400 hover:bg-rose-500/10 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={mod.shortDesc}
                        onChange={(e) =>
                          setCfg({
                            ...cfg,
                            moduleCategories: cfg.moduleCategories.map((c) =>
                              c.id === cat.id
                                ? {
                                    ...c,
                                    modules: c.modules.map((m) =>
                                      m.id === mod.id ? { ...m, shortDesc: e.target.value } : m
                                    ),
                                  }
                                : c
                            ),
                          })
                        }
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-300"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: HARGA, PAKET & HIGHLIGHT WHATSAPP */}
        {activeTab === 'harga' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cfg.pricing.tiers.map((tier) => (
                <div
                  key={tier.id}
                  className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <input
                      type="text"
                      value={tier.name}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          pricing: {
                            ...cfg.pricing,
                            tiers: cfg.pricing.tiers.map((t) =>
                              t.id === tier.id ? { ...t, name: e.target.value } : t
                            ),
                          },
                        })
                      }
                      className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-bold text-white"
                    />
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!tier.popular}
                        onChange={(e) =>
                          setCfg({
                            ...cfg,
                            pricing: {
                              ...cfg.pricing,
                              tiers: cfg.pricing.tiers.map((t) =>
                                t.id === tier.id ? { ...t, popular: e.target.checked } : t
                              ),
                            },
                          })
                        }
                      />
                      Paling Populer
                    </label>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Harga / Bln</label>
                      <input
                        type="number"
                        value={tier.monthlyPrice}
                        onChange={(e) =>
                          setCfg({
                            ...cfg,
                            pricing: {
                              ...cfg.pricing,
                              tiers: cfg.pricing.tiers.map((t) =>
                                t.id === tier.id
                                  ? { ...t, monthlyPrice: Number(e.target.value) || 0 }
                                  : t
                              ),
                            },
                          })
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Harga / Thn</label>
                      <input
                        type="number"
                        value={tier.annualPrice}
                        onChange={(e) =>
                          setCfg({
                            ...cfg,
                            pricing: {
                              ...cfg.pricing,
                              tiers: cfg.pricing.tiers.map((t) =>
                                t.id === tier.id
                                  ? { ...t, annualPrice: Number(e.target.value) || 0 }
                                  : t
                              ),
                            },
                          })
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Hemat (%)</label>
                      <input
                        type="number"
                        value={tier.savingsPercent}
                        onChange={(e) =>
                          setCfg({
                            ...cfg,
                            pricing: {
                              ...cfg.pricing,
                              tiers: cfg.pricing.tiers.map((t) =>
                                t.id === tier.id
                                  ? { ...t, savingsPercent: Number(e.target.value) || 0 }
                                  : t
                              ),
                            },
                          })
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* WhatsApp 2-Way & Calculator Config */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3">
                <h3 className="font-bold text-sm text-emerald-300">
                  Highlight WhatsApp Otomatis &amp; 2 Arah
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Pemicu Premium</label>
                    <input
                      type="number"
                      value={cfg.pricing.whatsappHighlight.premiumTriggers}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          pricing: {
                            ...cfg.pricing,
                            whatsappHighlight: {
                              ...cfg.pricing.whatsappHighlight,
                              premiumTriggers: Number(e.target.value) || 0,
                            },
                          },
                        })
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Pemicu Lengkap</label>
                    <input
                      type="number"
                      value={cfg.pricing.whatsappHighlight.completeTriggers}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          pricing: {
                            ...cfg.pricing,
                            whatsappHighlight: {
                              ...cfg.pricing.whatsappHighlight,
                              completeTriggers: Number(e.target.value) || 0,
                            },
                          },
                        })
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Simulasi Balasan Bot WA (Perintah MENU)
                  </label>
                  <textarea
                    rows={4}
                    value={cfg.pricing.whatsappHighlight.menuSimulationReply}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        pricing: {
                          ...cfg.pricing,
                          whatsappHighlight: {
                            ...cfg.pricing.whatsappHighlight,
                            menuSimulationReply: e.target.value,
                          },
                        },
                      })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-slate-200 font-mono"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3">
                <h3 className="font-bold text-sm text-amber-300">
                  Kalkulator Estimasi Biaya Sekolah
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Min Siswa</label>
                    <input
                      type="number"
                      value={cfg.pricing.calculator.minStudents}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          pricing: {
                            ...cfg.pricing,
                            calculator: {
                              ...cfg.pricing.calculator,
                              minStudents: Number(e.target.value) || 50,
                            },
                          },
                        })
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Max Siswa</label>
                    <input
                      type="number"
                      value={cfg.pricing.calculator.maxStudents}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          pricing: {
                            ...cfg.pricing,
                            calculator: {
                              ...cfg.pricing.calculator,
                              maxStudents: Number(e.target.value) || 2500,
                            },
                          },
                        })
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Default Siswa</label>
                    <input
                      type="number"
                      value={cfg.pricing.calculator.defaultStudents}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          pricing: {
                            ...cfg.pricing,
                            calculator: {
                              ...cfg.pricing.calculator,
                              defaultStudents: Number(e.target.value) || 400,
                            },
                          },
                        })
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Rp / Siswa / Bln</label>
                    <input
                      type="number"
                      value={cfg.pricing.calculator.pricePerStudentPerMonth}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          pricing: {
                            ...cfg.pricing,
                            calculator: {
                              ...cfg.pricing.calculator,
                              pricePerStudentPerMonth: Number(e.target.value) || 4500,
                            },
                          },
                        })
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SHOWCASE APLIKASI HP & 5 PERAN */}
        {activeTab === 'mobile' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Link Android (Play Store)</label>
                <input
                  type="text"
                  value={cfg.mobileApp.androidUrl}
                  onChange={(e) =>
                    setCfg({ ...cfg, mobileApp: { ...cfg.mobileApp, androidUrl: e.target.value } })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Link iOS (App Store)</label>
                <input
                  type="text"
                  value={cfg.mobileApp.iosUrl}
                  onChange={(e) =>
                    setCfg({ ...cfg, mobileApp: { ...cfg.mobileApp, iosUrl: e.target.value } })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Link Web / PWA</label>
                <input
                  type="text"
                  value={cfg.mobileApp.pwaUrl}
                  onChange={(e) =>
                    setCfg({ ...cfg, mobileApp: { ...cfg.mobileApp, pwaUrl: e.target.value } })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cfg.mobileApp.roles.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl bg-[#0F172A] border border-slate-800 p-4 space-y-2.5"
                >
                  <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-400">
                    Peran: {r.roleName}
                  </p>
                  <input
                    type="text"
                    value={r.title}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        mobileApp: {
                          ...cfg.mobileApp,
                          roles: cfg.mobileApp.roles.map((x) =>
                            x.id === r.id ? { ...x, title: e.target.value } : x
                          ),
                        },
                      })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                  />
                  <textarea
                    rows={2}
                    value={r.summary}
                    onChange={(e) =>
                      setCfg({
                        ...cfg,
                        mobileApp: {
                          ...cfg.mobileApp,
                          roles: cfg.mobileApp.roles.map((x) =>
                            x.id === r.id ? { ...x, summary: e.target.value } : x
                          ),
                        },
                      })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-300"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: E-HUMAS & 8 TEMPLATE SEKOLAH */}
        {activeTab === 'templates' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cfg.schoolTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-2xl bg-[#0F172A] border border-slate-800 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      value={tpl.colors.primary}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          schoolTemplates: cfg.schoolTemplates.map((t) =>
                            t.id === tpl.id
                              ? { ...t, colors: { ...t.colors, primary: e.target.value } }
                              : t
                          ),
                        })
                      }
                      className="w-7 h-7 rounded bg-transparent border border-slate-700"
                    />
                    <div>
                      <p className="font-bold text-sm text-white">{tpl.name}</p>
                      <p className="text-[11px] text-slate-400">{tpl.target}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-[11px]">
                    <label className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                      <input
                        type="checkbox"
                        checked={!!tpl.recommended}
                        onChange={() =>
                          setCfg({
                            ...cfg,
                            schoolTemplates: cfg.schoolTemplates.map((t) =>
                              t.id === tpl.id ? { ...t, recommended: !t.recommended } : t
                            ),
                          })
                        }
                      />
                      Rekomendasi
                    </label>
                    <label className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                      <input
                        type="checkbox"
                        checked={tpl.enabled}
                        onChange={() =>
                          setCfg({
                            ...cfg,
                            schoolTemplates: cfg.schoolTemplates.map((t) =>
                              t.id === tpl.id ? { ...t, enabled: !t.enabled } : t
                            ),
                          })
                        }
                      />
                      Aktif
                    </label>
                  </div>
                </div>
                <input
                  type="text"
                  value={tpl.tagline}
                  onChange={(e) =>
                    setCfg({
                      ...cfg,
                      schoolTemplates: cfg.schoolTemplates.map((t) =>
                        t.id === tpl.id ? { ...t, tagline: e.target.value } : t
                      ),
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200"
                />
              </div>
            ))}
          </div>
        )}

        {/* TAB 6: ARTIKEL, VIDEO, FAQ & TENTANG */}
        {activeTab === 'konten' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(['artikel', 'video', 'faq', 'tentang'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSubContentTab(st)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize ${
                    subContentTab === st
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 border border-slate-800'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {subContentTab === 'artikel' && (
              <div className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-white">Artikel &amp; Berita (/artikel)</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const next: PromoArticle = {
                        id: `art-${Date.now()}`,
                        title: 'Artikel Baru EDIAJAR',
                        slug: `artikel-${Date.now()}`,
                        category: 'Umum',
                        status: 'Terbit',
                        featured: false,
                        excerpt: 'Ringkasan artikel baru.',
                        content: 'Isi lengkap artikel baru EDIAJAR.',
                        date: new Date().toISOString().split('T')[0],
                      };
                      setCfg({ ...cfg, articles: [next, ...cfg.articles] });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Artikel
                  </button>
                </div>
                {cfg.articles.map((art) => (
                  <div
                    key={art.id}
                    className="rounded-xl bg-slate-900 border border-slate-800 p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={art.title}
                        onChange={(e) =>
                          setCfg({
                            ...cfg,
                            articles: cfg.articles.map((a) =>
                              a.id === art.id ? { ...a, title: e.target.value } : a
                            ),
                          })
                        }
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                      />
                      <select
                        value={art.status}
                        onChange={(e) =>
                          setCfg({
                            ...cfg,
                            articles: cfg.articles.map((a) =>
                              a.id === art.id
                                ? { ...a, status: e.target.value as PromoArticle['status'] }
                                : a
                            ),
                          })
                        }
                        className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-emerald-300"
                      >
                        <option value="Draft">Draft</option>
                        <option value="Terjadwal">Terjadwal</option>
                        <option value="Terbit">Terbit</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setCfg({
                            ...cfg,
                            articles: cfg.articles.filter((a) => a.id !== art.id),
                          })
                        }
                        className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={art.excerpt}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          articles: cfg.articles.map((a) =>
                            a.id === art.id ? { ...a, excerpt: e.target.value } : a
                          ),
                        })
                      }
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-300"
                    />
                  </div>
                ))}
              </div>
            )}

            {subContentTab === 'video' && (
              <div className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-white">Video Tutorial (/video)</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const next: PromoVideo = {
                        id: `vid-${Date.now()}`,
                        title: 'Tutorial Baru EDIAJAR',
                        playlist: 'Admin',
                        youtubeId: 'dQw4w9WgXcQ',
                        duration: '05:00',
                        description: 'Panduan singkat fitur EDIAJAR.',
                      };
                      setCfg({ ...cfg, videos: [next, ...cfg.videos] });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Video
                  </button>
                </div>
                {cfg.videos.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl bg-slate-900 border border-slate-800 p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2 items-center"
                  >
                    <input
                      type="text"
                      value={v.title}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          videos: cfg.videos.map((x) =>
                            x.id === v.id ? { ...x, title: e.target.value } : x
                          ),
                        })
                      }
                      className="sm:col-span-2 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                    />
                    <select
                      value={v.playlist}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          videos: cfg.videos.map((x) =>
                            x.id === v.id
                              ? { ...x, playlist: e.target.value as PromoVideo['playlist'] }
                              : x
                          ),
                        })
                      }
                      className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-amber-300"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Guru">Guru</option>
                      <option value="Hardware IoT">Hardware IoT</option>
                      <option value="Orang Tua">Orang Tua</option>
                    </select>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={v.youtubeId}
                        onChange={(e) =>
                          setCfg({
                            ...cfg,
                            videos: cfg.videos.map((x) =>
                              x.id === v.id ? { ...x, youtubeId: e.target.value } : x
                            ),
                          })
                        }
                        placeholder="YouTube ID"
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono text-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setCfg({ ...cfg, videos: cfg.videos.filter((x) => x.id !== v.id) })
                        }
                        className="p-1.5 text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {subContentTab === 'faq' && (
              <div className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-white">FAQ (/#faq)</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const next: PromoFaq = {
                        id: `faq-${Date.now()}`,
                        category: 'Umum',
                        question: 'Pertanyaan baru?',
                        answer: 'Jawaban lengkap untuk pertanyaan ini.',
                      };
                      setCfg({ ...cfg, faqs: [next, ...cfg.faqs] });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah FAQ
                  </button>
                </div>
                {cfg.faqs.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-xl bg-slate-900 border border-slate-800 p-3.5 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <select
                        value={f.category}
                        onChange={(e) =>
                          setCfg({
                            ...cfg,
                            faqs: cfg.faqs.map((x) =>
                              x.id === f.id
                                ? { ...x, category: e.target.value as PromoFaq['category'] }
                                : x
                            ),
                          })
                        }
                        className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-indigo-300"
                      >
                        <option value="Umum">Umum</option>
                        <option value="Teknis">Teknis</option>
                        <option value="Harga">Harga</option>
                        <option value="Keamanan">Keamanan</option>
                      </select>
                      <input
                        type="text"
                        value={f.question}
                        onChange={(e) =>
                          setCfg({
                            ...cfg,
                            faqs: cfg.faqs.map((x) =>
                              x.id === f.id ? { ...x, question: e.target.value } : x
                            ),
                          })
                        }
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-bold text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setCfg({ ...cfg, faqs: cfg.faqs.filter((x) => x.id !== f.id) })
                        }
                        className="p-1 text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={f.answer}
                      onChange={(e) =>
                        setCfg({
                          ...cfg,
                          faqs: cfg.faqs.map((x) =>
                            x.id === f.id ? { ...x, answer: e.target.value } : x
                          ),
                        })
                      }
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-300"
                    />
                  </div>
                ))}
              </div>
            )}

            {subContentTab === 'tentang' && (
              <div className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3">
                <h3 className="font-bold text-sm text-white">Halaman Tentang Kami (/tentang)</h3>
                <input
                  type="text"
                  value={cfg.about.companyName}
                  onChange={(e) =>
                    setCfg({ ...cfg, about: { ...cfg.about, companyName: e.target.value } })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
                />
                <input
                  type="text"
                  value={cfg.about.headline}
                  onChange={(e) =>
                    setCfg({ ...cfg, about: { ...cfg.about, headline: e.target.value } })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={3}
                  value={cfg.about.description}
                  onChange={(e) =>
                    setCfg({ ...cfg, about: { ...cfg.about, description: e.target.value } })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-slate-200"
                />
                <textarea
                  rows={2}
                  value={cfg.about.vision}
                  onChange={(e) =>
                    setCfg({ ...cfg, about: { ...cfg.about, vision: e.target.value } })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-slate-200"
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 7: NAVIGASI, FOOTER, KONTAK WA & SEO GLOBAL */}
        {activeTab === 'global' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3">
              <h3 className="font-bold text-sm text-white">Kontak Resmi, WhatsApp &amp; Halaman /masuk</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Nomor WA Resmi</label>
                  <input
                    type="text"
                    value={cfg.global.whatsappNumber}
                    onChange={(e) =>
                      setCfg({ ...cfg, global: { ...cfg.global, whatsappNumber: e.target.value } })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Email Resmi</label>
                  <input
                    type="email"
                    value={cfg.global.email}
                    onChange={(e) =>
                      setCfg({ ...cfg, global: { ...cfg.global, email: e.target.value } })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Pesan CTA WhatsApp Default</label>
                <input
                  type="text"
                  value={cfg.global.defaultWaMessage}
                  onChange={(e) =>
                    setCfg({ ...cfg, global: { ...cfg.global, defaultWaMessage: e.target.value } })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Suffix Domain (/masuk)</label>
                  <input
                    type="text"
                    value={cfg.global.masukDomainSuffix}
                    onChange={(e) =>
                      setCfg({ ...cfg, global: { ...cfg.global, masukDomainSuffix: e.target.value } })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Alamat Kantor</label>
                  <input
                    type="text"
                    value={cfg.global.address}
                    onChange={(e) =>
                      setCfg({ ...cfg, global: { ...cfg.global, address: e.target.value } })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl bg-[#0F172A] border border-slate-800 p-5 space-y-3">
              <h3 className="font-bold text-sm text-white">SEO Global, Open Graph &amp; Indexing</h3>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Global Meta Title</label>
                <input
                  type="text"
                  value={cfg.global.metaTitle}
                  onChange={(e) =>
                    setCfg({ ...cfg, global: { ...cfg.global, metaTitle: e.target.value } })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Global Meta Description</label>
                <textarea
                  rows={3}
                  value={cfg.global.metaDescription}
                  onChange={(e) =>
                    setCfg({ ...cfg, global: { ...cfg.global, metaDescription: e.target.value } })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-slate-200"
                />
              </div>
              <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.global.allowIndexing}
                    onChange={(e) =>
                      setCfg({ ...cfg, global: { ...cfg.global, allowIndexing: e.target.checked } })
                    }
                  />
                  Izinkan robots.txt indexing
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.global.generateSitemap}
                    onChange={(e) =>
                      setCfg({ ...cfg, global: { ...cfg.global, generateSitemap: e.target.checked } })
                    }
                  />
                  Otomatis generate sitemap.xml
                </label>
              </div>
            </section>
          </div>
        )}
      </div>
    </SuperadminShell>
  );
}
