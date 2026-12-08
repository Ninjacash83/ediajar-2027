export interface EdiajarTemplate {
  id: string;
  name: string;
  target: string;
  category: 'Jenjang' | 'Khusus' | 'Religius' | 'Akademik';
  colors: {
    primary: string;
    accent: string;
    surface: string;
    text: string;
  };
  tagline: string;
  highlights: string[];
  accessibilityBar?: boolean;
}

export const EDIAJAR_TEMPLATES: EdiajarTemplate[] = [
  {
    id: 'penggalang',
    name: 'Penggalang',
    target: 'SD / MI',
    category: 'Jenjang',
    colors: { primary: '#DC2626', accent: '#F59E0B', surface: '#FFFDF9', text: '#1E293B' },
    tagline: 'Ceria, hangat, dan mudah dipahami orang tua.',
    highlights: [
      'Warna khas Merah-Putih SD',
      'Kartu galeri & prestasi ramah anak',
      'Blok info SPMB menonjol',
    ],
  },
  {
    id: 'ramu',
    name: 'Ramu',
    target: 'SMP / MTs',
    category: 'Jenjang',
    colors: { primary: '#1E3A8A', accent: '#3B82F6', surface: '#F8FAFC', text: '#0F172A' },
    tagline: 'Dinamis dan terstruktur untuk masa tumbuh remaja.',
    highlights: [
      'Nuansa Biru Dongker khas SMP',
      'Showcase ekstrakurikuler & OSIS',
      'Statistik siswa/guru otomatis',
    ],
  },
  {
    id: 'rakit',
    name: 'Rakit',
    target: 'SMA / MA',
    category: 'Jenjang',
    colors: { primary: '#334155', accent: '#0284C7', surface: '#F1F5F9', text: '#0F172A' },
    tagline: 'Editorial modern dengan aksen Abu-Putih elegan.',
    highlights: [
      'Palet Putih Abu-abu khas SMA',
      'Tata letak berita & majalah sekolah',
      'Blok rekam jejak alumni & PTN',
    ],
  },
  {
    id: 'terap',
    name: 'Terap',
    target: 'SMK / Vokasi',
    category: 'Jenjang',
    colors: { primary: '#EA580C', accent: '#0F172A', surface: '#FFF7ED', text: '#0F172A' },
    tagline: 'Tegas, industrial, dan siap kerja.',
    highlights: [
      'Etalase Jurusan & Kompetensi Keahlian',
      'Daftar Mitra Industri (DUDI) & PKL',
      'Tautan cepat BKK & Portofolio Karya',
    ],
  },
  {
    id: 'penegak',
    name: 'Penegak',
    target: 'SLB & Sekolah Inklusi',
    category: 'Khusus',
    colors: { primary: '#0D9488', accent: '#115E59', surface: '#F0FDFA', text: '#0F172A' },
    tagline: 'Inklusif, nyaman dibaca, dan ramah aksesibilitas.',
    highlights: [
      'Bilah alat baca (ukuran font, kontras tinggi, spasi)',
      'Opsi matikan animasi (reduced motion)',
      'Navigasi sederhana & jelas',
    ],
    accessibilityBar: true,
  },
  {
    id: 'bantara',
    name: 'Bantara',
    target: 'Pesantren',
    category: 'Religius',
    colors: { primary: '#047857', accent: '#D97706', surface: '#ECFDF5', text: '#064E3B' },
    tagline: 'Teduh, berwibawa, dan kental nilai kepesantrenan.',
    highlights: [
      'Palet Hijau Zamrud & Emas',
      'Blok Program Tahfidz & Kajian Kitab',
      'Profil pengasuh & info pendaftaran santri',
    ],
  },
  {
    id: 'laksana',
    name: 'Laksana',
    target: 'Religius (Madrasah / SIT)',
    category: 'Religius',
    colors: { primary: '#0F766E', accent: '#B45309', surface: '#FAF7F2', text: '#134E4A' },
    tagline: 'Modern-religius dengan fokus karakter dan transparansi.',
    highlights: [
      'Floating Pill Navbar modern',
      'Sorotan pembiasaan karakter & 7KAIH',
      'Tombol cepat Presensi & WhatsApp',
    ],
  },
  {
    id: 'pandega',
    name: 'Pandega',
    target: 'Akademik & Unggulan',
    category: 'Akademik',
    colors: { primary: '#1E1B4B', accent: '#4F46E5', surface: '#F8FAFC', text: '#0F172A' },
    tagline: 'Institusional prestisius untuk standar akademik tinggi.',
    highlights: [
      'Tipografi formal & berwibawa',
      'Blok Akreditasi, Maklumat & Standar Pelayanan',
      'Cocok untuk sekolah unggulan & yayasan',
    ],
  },
];

export function getEdiajarTemplateById(id: string | null | undefined): EdiajarTemplate {
  if (!id) return EDIAJAR_TEMPLATES[1]; // Default Ramu
  const lower = id.toLowerCase();
  const exact = EDIAJAR_TEMPLATES.find((t) => t.id === lower);
  if (exact) return exact;
  return EDIAJAR_TEMPLATES[1];
}
