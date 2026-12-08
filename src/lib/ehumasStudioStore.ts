export type EditorialStatus =
  | 'Draft'
  | 'Menunggu Review'
  | 'Terjadwal'
  | 'Terbit'
  | 'Arsip';

export type EditorialCategory = 'Berita' | 'Pengumuman' | 'Agenda';

export interface EditorialRevision {
  version: number;
  title: string;
  contentHtml: string;
  status: EditorialStatus;
  updatedAt: string;
  editorName: string;
  note: string;
}

export interface EditorialPost {
  id: string;
  category: EditorialCategory;
  title: string;
  contentHtml: string;
  status: EditorialStatus;
  version: number;
  scheduledAt?: string;
  publishedAt?: string;
  updatedAt: string;
  revisions: EditorialRevision[];
}

export interface HomepageBlockItem {
  id: string;
  label: string;
  enabled: boolean;
}

export interface PublicNavLink {
  id: string;
  label: string;
  href: string;
  visible: boolean;
}

export interface TemplateHistoryEntry {
  templateId: string;
  templateName: string;
  switchedAt: string;
  expiresAt: string;
}

export interface WebsiteStudioConfig {
  id?: string;
  publicHomepageEnabled: boolean;
  activeRecipe: string;
  homepageBlocks: HomepageBlockItem[];
  identity: {
    tagline: string;
    principalGreeting: string;
    metaTitle: string;
    metaDescription: string;
    instagram: string;
    youtube: string;
    facebook: string;
    whatsapp: string;
  };
  appearance: {
    activeTemplate: string;
    previewTemplate: string | null;
    heroStyle: 'default' | 'editorial' | 'fullphoto' | 'identitas';
    brandColor: string;
    reduceMotion: boolean;
    previousTemplate: TemplateHistoryEntry | null;
  };
  navigation: {
    loginButtonPlacement: 'navbar-right' | 'utility-bar' | 'floating-pill' | 'hidden';
    links: PublicNavLink[];
  };
  services: {
    aspirasi: boolean;
    bukuTamuQR: boolean;
    madingTV: boolean;
    standarPelayanan: boolean;
  };
}

import { EDIAJAR_TEMPLATES } from '@/data/ediajarTemplates';

export const STUDIO_RECIPES: {
  id: string;
  name: string;
  desc: string;
  template: string;
  heroStyle: WebsiteStudioConfig['appearance']['heroStyle'];
  brandColor: string;
}[] = [
  {
    id: 'institusional-resmi',
    name: 'Institusional Resmi',
    desc: 'Tegas, berwibawa, dan terstruktur untuk SMP / sekolah negeri.',
    template: 'ramu',
    heroStyle: 'default',
    brandColor: '#1E3A8A',
  },
  {
    id: 'vokasi-industri',
    name: 'Vokasi & Industri',
    desc: 'Oranye vokasi tegas untuk SMK, jurusan, dan mitra DUDI.',
    template: 'terap',
    heroStyle: 'editorial',
    brandColor: '#EA580C',
  },
  {
    id: 'akademik-unggulan',
    name: 'Akademik Unggulan',
    desc: 'Indigo Royal formal & prestisius untuk sekolah unggulan.',
    template: 'pandega',
    heroStyle: 'fullphoto',
    brandColor: '#1E1B4B',
  },
  {
    id: 'pelayanan-inklusi',
    name: 'Inklusi & Aksesibilitas',
    desc: 'Ramah disabilitas dengan bilah alat baca aksesibilitas bawaan.',
    template: 'penegak',
    heroStyle: 'default',
    brandColor: '#0D9488',
  },
  {
    id: 'religius-modern',
    name: 'Religius Modern',
    desc: 'Floating pill navbar tosca untuk Madrasah & SIT.',
    template: 'laksana',
    heroStyle: 'identitas',
    brandColor: '#0F766E',
  },
];

export const STUDIO_TEMPLATES: {
  id: string;
  name: string;
  tier: 'Jenjang' | 'Khusus' | 'Religius' | 'Akademik';
  audience: string;
  swatch: string;
}[] = EDIAJAR_TEMPLATES.map((t) => ({
  id: t.id,
  name: t.name,
  tier: t.category,
  audience: t.target,
  swatch: t.colors.primary,
}));

export const DEFAULT_STUDIO_CONFIG: WebsiteStudioConfig = {
  publicHomepageEnabled: false,
  activeRecipe: 'institusional-resmi',
  homepageBlocks: [
    { id: 'hero', label: 'Hero & Statistik Data Induk', enabled: true },
    { id: 'pengumuman', label: 'Pengumuman Penting', enabled: true },
    { id: 'fasilitas', label: 'Fasilitas & Keunggulan', enabled: true },
    { id: 'program', label: 'Program Unggulan', enabled: true },
    { id: 'testimoni', label: 'Kata Mereka / Testimoni', enabled: true },
    { id: 'galeri', label: 'Galeri Kegiatan', enabled: true },
    { id: 'spmb', label: 'Berita & Blok SPMB 2026/2027', enabled: true },
  ],
  identity: {
    tagline:
      'Mencetak lulusan vokasi unggul yang berakhlak, kompeten, dan siap bersaing di era digital.',
    principalGreeting:
      'Selamat datang di portal resmi sekolah. Melalui EDIAJAR e-Humas, kami menghadirkan keterbukaan informasi akademik dan layanan publik digital untuk orang tua, siswa, dan masyarakat.',
    metaTitle: 'Website Resmi Sekolah — EDIAJAR',
    metaDescription:
      'Portal informasi resmi sekolah, pendaftaran SPMB 2026/2027, pengumuman, buku tamu QR, dan layanan aspirasi digital.',
    instagram: 'https://instagram.com/ediajar.id',
    youtube: 'https://youtube.com/@ediajar',
    facebook: 'https://facebook.com/ediajar.id',
    whatsapp: '6281234567890',
  },
  appearance: {
    activeTemplate: 'ramu',
    previewTemplate: null,
    heroStyle: 'default',
    brandColor: '#1E3A8A',
    reduceMotion: false,
    previousTemplate: {
      templateId: 'terap',
      templateName: 'Terap',
      switchedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
      expiresAt: new Date(Date.now() + 27 * 86400000).toISOString(),
    },
  },
  navigation: {
    loginButtonPlacement: 'navbar-right',
    links: [
      { id: 'nav-1', label: 'Beranda', href: '#beranda', visible: true },
      { id: 'nav-2', label: 'Profil Sekolah', href: '#fasilitas', visible: true },
      { id: 'nav-3', label: 'Program Unggulan', href: '#program', visible: true },
      { id: 'nav-4', label: 'Pengumuman', href: '#pengumuman', visible: true },
      { id: 'nav-5', label: 'Berita Terbaru', href: '#berita', visible: true },
      { id: 'nav-6', label: 'Galeri Kegiatan', href: '#galeri', visible: true },
      { id: 'nav-7', label: 'SPMB 2026/2027', href: '#spmb', visible: true },
      { id: 'nav-8', label: 'Aspirasi & Pengaduan', href: '/aspirasi', visible: true },
      { id: 'nav-9', label: 'Buku Tamu QR', href: '/buku-tamu', visible: true },
      { id: 'nav-10', label: 'Mading Digital TV', href: '/mading', visible: true },
      { id: 'nav-11', label: 'Standar Pelayanan', href: '#kontak', visible: true },
      { id: 'nav-12', label: 'Kontak & Lokasi', href: '#kontak', visible: true },
    ],
  },
  services: {
    aspirasi: true,
    bukuTamuQR: true,
    madingTV: true,
    standarPelayanan: true,
  },
};

export const INITIAL_EDITORIAL_POSTS: EditorialPost[] = [
  {
    id: 'post-1',
    category: 'Pengumuman',
    title: 'Pembukaan SPMB Gelombang I Tahun Ajaran 2026/2027',
    contentHtml:
      '<p>Pendaftaran calon peserta didik baru jalur prestasi dan reguler telah dibuka secara daring melalui portal resmi sekolah.</p><table class="w-full border-collapse border border-slate-200 text-sm my-3"><thead><tr><th class="border border-slate-200 bg-slate-50 px-3 py-2 text-left font-semibold">Tahap</th><th class="border border-slate-200 bg-slate-50 px-3 py-2 text-left font-semibold">Jadwal</th></tr></thead><tbody><tr><td class="border border-slate-200 px-3 py-2">Pendaftaran Online</td><td class="border border-slate-200 px-3 py-2">1 Des 2026 – 28 Feb 2027</td></tr></tbody></table>',
    status: 'Terbit',
    version: 2,
    publishedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    revisions: [
      {
        version: 1,
        title: 'Draft Pembukaan SPMB 2026/2027',
        contentHtml: '<p>Pendaftaran calon peserta didik baru segera dibuka.</p>',
        status: 'Draft',
        updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
        editorName: 'Admin Humas',
        note: 'Draft awal pengumuman',
      },
      {
        version: 2,
        title: 'Pembukaan SPMB Gelombang I Tahun Ajaran 2026/2027',
        contentHtml:
          '<p>Pendaftaran calon peserta didik baru jalur prestasi dan reguler telah dibuka secara daring melalui portal resmi sekolah.</p>',
        status: 'Terbit',
        updatedAt: new Date(Date.now() - 86400000).toISOString(),
        editorName: 'Admin Humas',
        note: 'Menambahkan tabel jadwal resmi & menerbitkan',
      },
    ],
  },
  {
    id: 'post-2',
    category: 'Berita',
    title: 'Tim Kimia Analisis Raih Juara 1 LKS Provinsi Jawa Barat',
    contentHtml:
      '<p>Delegasi siswa kelas XII berhasil meraih peringkat pertama pada ajang Lomba Kompetensi Siswa tingkat provinsi.</p>',
    status: 'Menunggu Review',
    version: 1,
    updatedAt: new Date().toISOString(),
    revisions: [
      {
        version: 1,
        title: 'Tim Kimia Analisis Raih Juara 1 LKS Provinsi Jawa Barat',
        contentHtml:
          '<p>Delegasi siswa kelas XII berhasil meraih peringkat pertama pada ajang Lomba Kompetensi Siswa tingkat provinsi.</p>',
        status: 'Menunggu Review',
        updatedAt: new Date().toISOString(),
        editorName: 'Tim Redaksi',
        note: 'Diajukan untuk review Wakasek Humas',
      },
    ],
  },
];

export function clientSanitizeHtml(rawHtml: string): string {
  let html = String(rawHtml || '');
  html = html.replace(
    /<\s*(script|style|iframe|object|embed|form|input|button|textarea|select|meta|link)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
    ''
  );
  html = html.replace(/<\s*(script|style|iframe|object|embed|input|meta|link)[^>]*\/?>/gi, '');
  html = html.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  html = html.replace(/(href|src)\s*=\s*(['"])\s*(?:javascript|vbscript|data):[^'"]*\2/gi, '$1=$2#$2');
  html = html.replace(/<(table|thead|tbody|tr|th|td)\b[^>]*>/gi, (_match, tag: string) => {
    const t = tag.toLowerCase();
    if (t === 'table') return '<table class="w-full border-collapse border border-slate-200 text-sm my-3">';
    if (t === 'th') return '<th class="border border-slate-200 bg-slate-50 px-3 py-2 text-left font-semibold">';
    if (t === 'td') return '<td class="border border-slate-200 px-3 py-2">';
    return `<${t}>`;
  });
  return html.trim();
}

export async function sanitizeHtmlViaServer(rawHtml: string): Promise<{
  sanitizedHtml: string;
  sanitizedByServer: boolean;
}> {
  try {
    const res = await fetch('/api/ehumas/sanitize-html', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ html: rawHtml }),
    });
    if (res.ok) {
      const data = await res.json();
      if (typeof data?.sanitizedHtml === 'string') {
        return { sanitizedHtml: data.sanitizedHtml, sanitizedByServer: true };
      }
    }
  } catch {
    // Fallback to client sanitizer when running static build without dev middleware
  }
  return { sanitizedHtml: clientSanitizeHtml(rawHtml), sanitizedByServer: false };
}
