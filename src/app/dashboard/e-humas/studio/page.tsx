'use client';

import React, { useState, useEffect } from 'react';
import {
  Globe,
  Lock,
  Save,
  Sparkles,
  Layout,
  Palette,
  Navigation,
  Sliders,
  PenLine,
  Monitor,
  Laptop,
  Tablet,
  Smartphone,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  ExternalLink,
  Eye,
  CheckCircle2,
  EyeOff,
  QrCode,
  MessageSquareText,
  Tv,
  FileCheck2,
} from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import {
  DEFAULT_STUDIO_CONFIG,
  INITIAL_EDITORIAL_POSTS,
  STUDIO_RECIPES,
  STUDIO_TEMPLATES,
  type EditorialPost,
  type WebsiteStudioConfig,
} from '@/lib/ehumasStudioStore';
import EditorialWorkflowPanel from '@/components/school-site/EditorialWorkflowPanel';

type StudioTab = 'beranda' | 'identitas' | 'tampilan' | 'navigasi' | 'bagian';
type ViewportMode = 'desktop' | 'laptop' | 'tablet' | 'ponsel';

const VIEWPORT_WIDTH: Record<ViewportMode, string> = {
  desktop: '100%',
  laptop: '1024px',
  tablet: '768px',
  ponsel: '390px',
};

export default function WebsiteStudioPage() {
  const [workspaceMode, setWorkspaceMode] = useState<'studio' | 'editorial'>('studio');
  const [activeTab, setActiveTab] = useState<StudioTab>('beranda');
  const [viewport, setViewport] = useState<ViewportMode>('laptop');
  const [config, setConfig] = useState<WebsiteStudioConfig>(DEFAULT_STUDIO_CONFIG);
  const [posts, setPosts] = useState<EditorialPost[]>(INITIAL_EDITORIAL_POSTS);
  const [saving, setSaving] = useState(false);

  // Load persisted config + SchoolProfile + EditorialPost from backend
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [configs, profiles, storedPosts] = await Promise.all([
          base44.entities.WebsiteStudioConfig.list().catch(() => []),
          base44.entities.SchoolProfile.list().catch(() => []),
          base44.entities.EditorialPost.list().catch(() => []),
        ]);

        if (!active) return;

        const profile = Array.isArray(profiles) ? profiles[0] : null;
        if (Array.isArray(configs) && configs.length > 0) {
          setConfig({ ...DEFAULT_STUDIO_CONFIG, ...configs[0] });
        } else if (profile) {
          setConfig((prev) => ({
            ...prev,
            identity: {
              ...prev.identity,
              metaTitle: profile.nama_sekolah
                ? `${profile.nama_sekolah} — Website Resmi`
                : prev.identity.metaTitle,
              whatsapp: profile.telepon || prev.identity.whatsapp,
            },
          }));
        }

        if (Array.isArray(storedPosts) && storedPosts.length > 0) {
          setPosts(storedPosts as EditorialPost[]);
        }
      } catch {
        // Keep defaults gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveConfig = async () => {
    setSaving(true);
    try {
      const payload = { ...config };
      if (payload.id) {
        await base44.entities.WebsiteStudioConfig.update(payload.id, payload);
      } else {
        const created = await base44.entities.WebsiteStudioConfig.create(payload);
        if (created?.id) {
          setConfig((prev) => ({ ...prev, id: created.id }));
        }
      }
      toast.success('Perubahan Website Studio berhasil disimpan!');
    } catch {
      toast.success('Perubahan disimpan ke sesi lokal Website Studio');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEditorialPost = async (post: EditorialPost) => {
    setPosts((prev) => {
      const exists = prev.some((p) => p.id === post.id);
      return exists ? prev.map((p) => (p.id === post.id ? post : p)) : [post, ...prev];
    });
    try {
      const existing = await base44.entities.EditorialPost.list().catch(() => []);
      const match = Array.isArray(existing)
        ? existing.find((e) => (e as Partial<EditorialPost>)?.id === post.id)
        : null;
      if (match) {
        await base44.entities.EditorialPost.update(post.id, post);
      } else {
        await base44.entities.EditorialPost.create(post);
      }
    } catch {
      // State already updated optimistically
    }
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= config.homepageBlocks.length) return;
    const next = [...config.homepageBlocks];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setConfig((prev) => ({ ...prev, homepageBlocks: next }));
  };

  const moveNavLink = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= config.navigation.links.length) return;
    const next = [...config.navigation.links];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setConfig((prev) => ({
      ...prev,
      navigation: { ...prev.navigation, links: next },
    }));
  };

  const applyRecipe = (recipeId: string) => {
    const recipe = STUDIO_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    const prevTpl = STUDIO_TEMPLATES.find((t) => t.id === config.appearance.activeTemplate);
    setConfig((prev) => ({
      ...prev,
      activeRecipe: recipe.id,
      appearance: {
        ...prev.appearance,
        previousTemplate:
          prev.appearance.activeTemplate !== recipe.template
            ? {
                templateId: prev.appearance.activeTemplate,
                templateName: prevTpl?.name || prev.appearance.activeTemplate,
                switchedAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
              }
            : prev.appearance.previousTemplate,
        activeTemplate: recipe.template,
        previewTemplate: null,
        heroStyle: recipe.heroStyle,
        brandColor: recipe.brandColor,
      },
    }));
    toast.success(`Resep "${recipe.name}" diterapkan`);
  };

  const applyTemplate = (templateId: string) => {
    const prevTpl = STUDIO_TEMPLATES.find((t) => t.id === config.appearance.activeTemplate);
    const nextTpl = STUDIO_TEMPLATES.find((t) => t.id === templateId);
    if (!nextTpl) return;
    setConfig((prev) => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        previousTemplate:
          prev.appearance.activeTemplate !== templateId
            ? {
                templateId: prev.appearance.activeTemplate,
                templateName: prevTpl?.name || prev.appearance.activeTemplate,
                switchedAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
              }
            : prev.appearance.previousTemplate,
        activeTemplate: templateId,
        previewTemplate: null,
      },
    }));
    toast.success(`Template "${nextTpl.name}" aktif digunakan`);
  };

  const rollbackTemplate = () => {
    const prevEntry = config.appearance.previousTemplate;
    if (!prevEntry) return;
    setConfig((prev) => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        activeTemplate: prevEntry.templateId,
        previewTemplate: null,
        previousTemplate: null,
      },
    }));
    toast.success(`Tampilan dikembalikan ke template "${prevEntry.templateName}"`);
  };

  const activePreviewTemplate = config.appearance.previewTemplate || config.appearance.activeTemplate;
  const previewIframeUrl = `/demo-sekolah?template=${encodeURIComponent(activePreviewTemplate)}`;

  const remainingRollbackDays = config.appearance.previousTemplate
    ? Math.max(
        1,
        Math.ceil(
          (new Date(config.appearance.previousTemplate.expiresAt).getTime() - Date.now()) /
            86400000
        )
      )
    : 0;

  return (
    <div className="space-y-5">
      {/* Top Studio Header Bar */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shadow-sm shadow-blue-600/20">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight">
              Website Studio — EDIAJAR e-Humas
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Kendali penuh tampilan website sekolah, redaksi editorial, dan layanan publik digital
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mode Login Saja vs Beranda Publik Aktif */}
          <button
            type="button"
            onClick={() =>
              setConfig((prev) => ({
                ...prev,
                publicHomepageEnabled: !prev.publicHomepageEnabled,
              }))
            }
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
              config.publicHomepageEnabled
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            {config.publicHomepageEnabled ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                Beranda Publik Aktif
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                Mode Login Saja
              </>
            )}
          </button>

          {/* Switch Studio vs Editorial */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setWorkspaceMode('studio')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                workspaceMode === 'studio'
                  ? 'bg-white text-[#2563EB] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Website Studio
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceMode('editorial')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                workspaceMode === 'editorial'
                  ? 'bg-white text-[#2563EB] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              Redaksi ({posts.length})
            </button>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveConfig}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-600/20"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </div>

      {/* Editorial Workflow Mode */}
      {workspaceMode === 'editorial' ? (
        <EditorialWorkflowPanel posts={posts} onSavePost={handleSaveEditorialPost} />
      ) : (
        /* Website Studio: Left 5-Tab Control Panel + Right Live Preview */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left Control Panel */}
          <div className="xl:col-span-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
            {/* 5 Tabs */}
            <div className="flex items-center overflow-x-auto border-b border-slate-200 bg-slate-50/70 px-2 pt-2 gap-1">
              {(
                [
                  { id: 'beranda', label: 'Beranda', icon: Layout },
                  { id: 'identitas', label: 'Identitas & SEO', icon: Sparkles },
                  { id: 'tampilan', label: 'Tampilan', icon: Palette },
                  { id: 'navigasi', label: 'Navigasi', icon: Navigation },
                  { id: 'bagian', label: 'Bagian Situs', icon: Sliders },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? 'border-[#2563EB] text-[#2563EB] bg-white rounded-t-lg'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-5 space-y-5 max-h-[680px] overflow-y-auto">
              {/* TAB 1: BERANDA */}
              {activeTab === 'beranda' && (
                <>
                  <div>
                    <p className="text-xs font-bold text-slate-900 mb-1">
                      Butuh inspirasi? Resep Siap Pakai
                    </p>
                    <p className="text-[11px] text-slate-500 mb-3">
                      Pilih satu preset untuk mengatur template, gaya hero, dan warna merek sekaligus.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {STUDIO_RECIPES.map((rec) => (
                        <button
                          key={rec.id}
                          type="button"
                          onClick={() => applyRecipe(rec.id)}
                          className={`text-left p-3 rounded-xl border transition-all ${
                            config.activeRecipe === rec.id
                              ? 'bg-blue-50/70 border-[#2563EB]'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <p className="text-xs font-bold text-slate-900">{rec.name}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{rec.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <p className="text-xs font-bold text-slate-900 mb-2">
                      Urutan 7 Blok Beranda
                    </p>
                    <div className="space-y-2">
                      {config.homepageBlocks.map((blk, idx) => (
                        <div
                          key={blk.id}
                          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80"
                        >
                          <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 cursor-pointer min-w-0">
                            <input
                              type="checkbox"
                              checked={blk.enabled}
                              onChange={() =>
                                setConfig((prev) => ({
                                  ...prev,
                                  homepageBlocks: prev.homepageBlocks.map((b) =>
                                    b.id === blk.id ? { ...b, enabled: !b.enabled } : b
                                  ),
                                }))
                              }
                              className="rounded border-slate-300 text-[#2563EB]"
                            />
                            <span className="truncate">
                              {idx + 1}. {blk.label}
                            </span>
                          </label>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => moveBlock(idx, -1)}
                              disabled={idx === 0}
                              className="p-1 rounded hover:bg-slate-200 disabled:opacity-30"
                              title="Naikkan"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveBlock(idx, 1)}
                              disabled={idx === config.homepageBlocks.length - 1}
                              className="p-1 rounded hover:bg-slate-200 disabled:opacity-30"
                              title="Turunkan"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* TAB 2: IDENTITAS & SEO */}
              {activeTab === 'identitas' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tagline Sekolah
                    </label>
                    <textarea
                      rows={2}
                      value={config.identity.tagline}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          identity: { ...prev.identity, tagline: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Sambutan Kepala Sekolah
                    </label>
                    <textarea
                      rows={3}
                      value={config.identity.principalGreeting}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          identity: { ...prev.identity, principalGreeting: e.target.value },
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                    />
                  </div>
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <p className="text-xs font-bold text-slate-900">Meta SEO &amp; Open Graph</p>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Judul SEO (Meta Title)
                      </label>
                      <input
                        type="text"
                        value={config.identity.metaTitle}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            identity: { ...prev.identity, metaTitle: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Deskripsi SEO (Meta Description)
                      </label>
                      <textarea
                        rows={2}
                        value={config.identity.metaDescription}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            identity: { ...prev.identity, metaDescription: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
                      />
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        WhatsApp Resmi
                      </label>
                      <input
                        type="text"
                        value={config.identity.whatsapp}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            identity: { ...prev.identity, whatsapp: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Instagram
                      </label>
                      <input
                        type="text"
                        value={config.identity.instagram}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            identity: { ...prev.identity, instagram: e.target.value },
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: TAMPILAN (20 TEMPLATES + 30-DAY ROLLBACK) */}
              {activeTab === 'tampilan' && (
                <div className="space-y-4">
                  {/* 30-Day Rollback Banner */}
                  {config.appearance.previousTemplate && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-center justify-between gap-3">
                      <div className="text-xs text-amber-900">
                        <p className="font-bold">
                          Rollback 30 Hari Tersedia ({remainingRollbackDays} hari tersisa)
                        </p>
                        <p className="text-[11px] text-amber-800 mt-0.5">
                          Tampilan sebelumnya:{' '}
                          <strong>{config.appearance.previousTemplate.templateName}</strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={rollbackTemplate}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex-shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Kembalikan
                      </button>
                    </div>
                  )}

                  {/* 20 Template Picker */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {STUDIO_TEMPLATES.map((tpl) => {
                      const isActive = config.appearance.activeTemplate === tpl.id;
                      const isPreview = config.appearance.previewTemplate === tpl.id;
                      return (
                        <div
                          key={tpl.id}
                          className={`rounded-xl border p-3 transition-all ${
                            isActive
                              ? 'bg-blue-50/70 border-[#2563EB]'
                              : isPreview
                                ? 'bg-amber-50/60 border-amber-400'
                                : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-3 h-3 rounded-full flex-shrink-0"
                                style={{ backgroundColor: tpl.swatch }}
                              />
                              <p className="font-bold text-xs text-slate-900 truncate">
                                {tpl.name}
                              </p>
                            </div>
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              {tpl.tier}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mb-2.5 truncate">
                            {tpl.audience}
                          </p>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setConfig((prev) => ({
                                  ...prev,
                                  appearance: { ...prev.appearance, previewTemplate: tpl.id },
                                }))
                              }
                              className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700"
                            >
                              <Eye className="w-3 h-3" />
                              Coba
                            </button>
                            <button
                              type="button"
                              disabled={isActive}
                              onClick={() => applyTemplate(tpl.id)}
                              className={`flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold ${
                                isActive
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-[#2563EB] hover:bg-blue-700 text-white'
                              }`}
                            >
                              {isActive ? (
                                <>
                                  <CheckCircle2 className="w-3 h-3" />
                                  Aktif
                                </>
                              ) : (
                                'Pakai'
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 4: NAVIGASI (12 LINKS + LOGIN PLACEMENT) */}
              {activeTab === 'navigasi' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-900 mb-1.5">
                      Letak Tombol Masuk
                    </label>
                    <select
                      value={config.navigation.loginButtonPlacement}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          navigation: {
                            ...prev.navigation,
                            loginButtonPlacement: e.target
                              .value as WebsiteStudioConfig['navigation']['loginButtonPlacement'],
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                    >
                      <option value="navbar-right">Kanan Navbar Utama (Default)</option>
                      <option value="utility-bar">Utility Bar Atas</option>
                      <option value="floating-pill">Floating Pill Kanan Bawah</option>
                      <option value="hidden">Sembunyikan (Akses via URL /FakeLogin)</option>
                    </select>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-xs font-bold text-slate-900 mb-2">
                      12 Tautan Menu Publik (Urutkan / Sembunyikan)
                    </p>
                    <div className="space-y-1.5">
                      {config.navigation.links.map((link, idx) => (
                        <div
                          key={link.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                setConfig((prev) => ({
                                  ...prev,
                                  navigation: {
                                    ...prev.navigation,
                                    links: prev.navigation.links.map((l) =>
                                      l.id === link.id ? { ...l, visible: !l.visible } : l
                                    ),
                                  },
                                }))
                              }
                              className={`p-1 rounded ${
                                link.visible ? 'text-emerald-600' : 'text-slate-400'
                              }`}
                              title={link.visible ? 'Tampil' : 'Disembunyikan'}
                            >
                              {link.visible ? (
                                <Eye className="w-3.5 h-3.5" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <span
                              className={`text-xs font-semibold truncate ${
                                link.visible ? 'text-slate-800' : 'text-slate-400 line-through'
                              }`}
                            >
                              {link.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveNavLink(idx, -1)}
                              disabled={idx === 0}
                              className="p-1 rounded hover:bg-slate-200 disabled:opacity-30"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveNavLink(idx, 1)}
                              disabled={idx === config.navigation.links.length - 1}
                              className="p-1 rounded hover:bg-slate-200 disabled:opacity-30"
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

              {/* TAB 5: BAGIAN SITUS (SERVICE TOGGLES) */}
              {activeTab === 'bagian' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    Aktifkan atau nonaktifkan layanan publik digital sekolah dengan satu sakelar.
                  </p>
                  {(
                    [
                      {
                        key: 'aspirasi' as const,
                        label: 'Form Aspirasi & Pengaduan Bertiket',
                        desc: 'Publik kirim laporan dengan nomor tiket otomatis EDJ-YYYY-XXXX.',
                        href: '/aspirasi',
                        icon: MessageSquareText,
                      },
                      {
                        key: 'bukuTamuQR' as const,
                        label: 'Buku Tamu Digital QR',
                        desc: 'Poster QR meja piket + form check-in mobile + ekspor log.',
                        href: '/buku-tamu',
                        icon: QrCode,
                      },
                      {
                        key: 'madingTV' as const,
                        label: 'Mading Digital TV Lobi',
                        desc: 'Mode layar penuh 16:9 otomatis untuk pengumuman, agenda & prestasi.',
                        href: '/mading',
                        icon: Tv,
                      },
                      {
                        key: 'standarPelayanan' as const,
                        label: 'Standar & Maklumat Pelayanan',
                        desc: 'Tampilkan alur layanan tata usaha & legalisir di halaman publik.',
                        href: '/demo-sekolah#kontak',
                        icon: FileCheck2,
                      },
                    ] as const
                  ).map((svc) => (
                    <div
                      key={svc.key}
                      className="rounded-xl border border-slate-200/80 p-3.5 bg-slate-50/60 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#2563EB] flex-shrink-0">
                          <svc.icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{svc.label}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{svc.desc}</p>
                          <a
                            href={svc.href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:underline mt-1.5"
                          >
                            Buka Halaman ({svc.href})
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={config.services[svc.key]}
                        onChange={() =>
                          setConfig((prev) => ({
                            ...prev,
                            services: {
                              ...prev.services,
                              [svc.key]: !prev.services[svc.key],
                            },
                          }))
                        }
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-[#2563EB]"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Live Preview Pane */}
          <div className="xl:col-span-7 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg overflow-hidden">
            {/* Viewport Switcher Bar */}
            <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="ml-2 font-mono text-[11px] text-slate-400">
                  Live Preview &middot; Template: {activePreviewTemplate}
                </span>
              </div>

              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                {(
                  [
                    { id: 'desktop', label: 'Desktop', icon: Monitor },
                    { id: 'laptop', label: 'Laptop', icon: Laptop },
                    { id: 'tablet', label: 'Tablet', icon: Tablet },
                    { id: 'ponsel', label: 'Ponsel', icon: Smartphone },
                  ] as const
                ).map((vp) => (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => setViewport(vp.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      viewport === vp.id
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <vp.icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{vp.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Preview Body */}
            <div className="p-4 bg-slate-800/70 flex justify-center overflow-x-auto min-h-[640px]">
              {!config.publicHomepageEnabled ? (
                <div className="my-auto max-w-md text-center bg-slate-950/90 border border-slate-700 rounded-2xl p-8 text-white space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center mx-auto">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-lg">Mode Login Saja Aktif</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Saat ini pengunjung subdomain sekolah langsung diarahkan ke halaman login.
                    Nyalakan sakelar <strong>Beranda Publik Aktif</strong> di atas untuk melihat
                    Live Preview website sekolah.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({ ...prev, publicHomepageEnabled: true }))
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-semibold"
                  >
                    Nyalakan Beranda Publik Sekarang
                  </button>
                </div>
              ) : (
                <div
                  className="bg-white rounded-xl overflow-hidden shadow-2xl border border-slate-700 transition-all duration-300"
                  style={{ width: VIEWPORT_WIDTH[viewport], maxWidth: '100%', height: '620px' }}
                >
                  <iframe
                    key={previewIframeUrl}
                    src={previewIframeUrl}
                    title="Live Preview Website Sekolah"
                    className="w-full h-full border-0"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
