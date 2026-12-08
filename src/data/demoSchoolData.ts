export type TemplateMode = 'wibawa' | 'asri' | 'ramah' | 'meridian';
export type HeroStyle = 'default' | 'editorial' | 'fullphoto' | 'identitas';

export interface AccessibilitySettings {
  fontScale: 'normal' | 'large' | 'xlarge';
  highContrast: boolean;
  wideSpacing: boolean;
  reduceMotion: boolean;
}

export interface SchoolProfileData {
  name: string;
  shortName: string;
  jenjang: string;
  city: string;
  npsn: string;
  tagline: string;
  accreditation: string;
  accreditationNote: string;
  principalName: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  mapsUrl: string;
  heroImage: string;
  logoUrl?: string;
}

export interface SchoolLiveStats {
  activeStudents: number;
  teachers: number;
  classes: number;
}

export interface AnnouncementItem {
  id: string;
  badge: string;
  date: string;
  title: string;
  excerpt: string;
  content: string;
  priority: 'penting' | 'normal';
}

export interface FacilityItem {
  id: string;
  icon: 'flask' | 'book' | 'trophy' | 'palette' | 'cpu' | 'heart';
  title: string;
  description: string;
  image: string;
}

export interface ProgramItem {
  id: string;
  index: string;
  name: string;
  category: string;
  description: string;
  highlights: string[];
  image: string;
  dotColor: string;
}

export interface TestimonialItem {
  id: string;
  initials: string;
  name: string;
  role: string;
  quote: string;
  avatarColor: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  image: string;
  tall?: boolean;
}

export interface NewsItem {
  id: string;
  date: string;
  category: string;
  title: string;
  excerpt: string;
  image: string;
}

export interface SPMBStep {
  step: string;
  title: string;
  dateRange: string;
  detail: string;
  status: 'aktif' | 'berikutnya' | 'selesai';
}

export interface SPMBData {
  isOpen: boolean;
  statusLabel: string;
  academicYear: string;
  quotaLabel: string;
  heading: string;
  description: string;
  registerUrl: string;
  guideUrl: string;
  whatsappUrl: string;
  steps: SPMBStep[];
}

export interface SchoolSiteData {
  profile: SchoolProfileData;
  stats: SchoolLiveStats;
  announcements: AnnouncementItem[];
  facilities: FacilityItem[];
  programs: ProgramItem[];
  testimonials: TestimonialItem[];
  gallery: GalleryItem[];
  news: NewsItem[];
  spmb: SPMBData;
}

export const demoSchoolData: SchoolSiteData = {
  profile: {
    name: 'SMK Kimia Dharma Bhakti',
    shortName: 'SMK KDB',
    jenjang: 'SMK',
    city: 'BANDUNG',
    npsn: '20219183',
    tagline:
      'Mencetak lulusan vokasi kimia analisis, farmasi industri, dan teknologi laboratorium yang berakhlak, terampil, dan siap terserap industri nasional.',
    accreditation: 'AKREDITASI A',
    accreditationNote: 'BAN-PDM • Unggul',
    principalName: 'Drs. H. Ahmad Fauzi, M.Pd.',
    address: 'Jl. Cipadung Raya No. 48, Kec. Cibiru, Kota Bandung, Jawa Barat 40614',
    phone: '(022) 7801-9183',
    whatsapp: '6281234567890',
    email: 'humas@smkkdb-bandung.sch.id',
    mapsUrl: 'https://maps.google.com/?q=SMK+Bandung+Jawa+Barat',
    heroImage:
      'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1400&q=80',
  },
  stats: {
    activeStudents: 81,
    teachers: 15,
    classes: 11,
  },
  announcements: [
    {
      id: 'ann-1',
      badge: 'Pengumuman Penting',
      date: '07 Desember 2026',
      title: 'Pembukaan Seleksi Penerimaan Murid Baru (SPMB) Gelombang I Tahun Ajaran 2026/2027',
      excerpt:
        'Pendaftaran calon murid baru jalur prestasi akademik, non-akademik, dan reguler telah resmi dibuka secara daring melalui portal EDIAJAR dengan kuota 190 murid.',
      content:
        'Calon peserta didik dapat melengkapi formulir secara daring, mengunggah rapor semester 1–5, dan memantau status verifikasi berkas secara langsung tanpa perlu antre di sekolah.',
      priority: 'penting',
    },
    {
      id: 'ann-2',
      badge: 'Akademik',
      date: '04 Desember 2026',
      title: 'Jadwal Penilaian Sumatif Akhir Semester (PSAS) Berbasis CBT 2.0',
      excerpt:
        'Seluruh siswa kelas X, XI, dan XII wajib memastikan kartu peserta ujian dan akun CBT telah terverifikasi sebelum pelaksanaan ujian dimulai.',
      content:
        'Pelaksanaan PSAS dilakukan secara terjadwal di laboratorium komputer dan ruang kelas dengan pemantauan proktor.',
      priority: 'normal',
    },
  ],
  facilities: [
    {
      id: 'fac-1',
      icon: 'flask',
      title: 'Laboratorium Kimia & IPA',
      description:
        'Dilengkapi spektrofotometer, ruang asam standar industri, dan instrumen titrasi modern untuk praktik analisis harian.',
      image:
        'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'fac-2',
      icon: 'book',
      title: 'Perpustakaan & Pustaka Digital',
      description:
        'Koleksi ribuan referensi sains, jurnal kimia terapan, ruang baca tenang, dan akses e-book terintegrasi akun siswa.',
      image:
        'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'fac-3',
      icon: 'trophy',
      title: 'Lapangan Olahraga Multifungsi',
      description:
        'Area futsal, basket, dan bulu tangkis berstandar sekolah untuk menunjang kebugaran jasmani dan prestasi ekstrakurikuler.',
      image:
        'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'fac-4',
      icon: 'palette',
      title: 'Sanggar Seni & Kreativitas',
      description:
        'Ruang latihan tari tradisional, musik akustik, dan dokumentasi media siswa untuk mengembangkan bakat non-akademik.',
      image:
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'fac-5',
      icon: 'cpu',
      title: 'Lab Komputer & CBT Center',
      description:
        'Jaringan fiber optik berkecepatan tinggi dengan 60 unit komputer siap pakai untuk praktikum simulasi dan ujian CBT.',
      image:
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'fac-6',
      icon: 'heart',
      title: 'Unit Kesehatan Sekolah (UKS)',
      description:
        'Layanan pertolongan pertama, pemeriksaan kesehatan berkala, dan pencatatan rekam medis siswa yang terintegrasi.',
      image:
        'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=400&q=80',
    },
  ],
  programs: [
    {
      id: 'prog-1',
      index: '01',
      name: 'Kelas Sains Terapan',
      category: 'Program Vokasi Unggulan',
      description:
        'Pembelajaran berbasis proyek laboratorium nyata bersama praktisi industri kimia dan farmasi Jawa Barat. Siswa dibimbing dari teknik sampling hingga uji mutu standar ISO.',
      highlights: [
        'Sertifikasi kompetensi LSP-P1',
        'Praktik industri (PKL) 6 bulan di mitra DUDI',
        'Bimbingan lomba LKS Kimia Nasional',
      ],
      image:
        'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?auto=format&fit=crop&w=900&q=80',
      dotColor: '#2563EB',
    },
    {
      id: 'prog-2',
      index: '02',
      name: 'Literasi Digital',
      category: 'Transformasi Pembelajaran',
      description:
        'Integrasi penuh LMS EDIAJAR, pelaporan praktikum digital, pengolahan data spektroskopi, dan etika bermedia sosial bagi seluruh peserta didik.',
      highlights: [
        'Akses bahan ajar & tugas daring 24/7',
        'Pelatihan analisis data laboratorium',
        'Portofolio digital karya siswa',
      ],
      image:
        'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
      dotColor: '#10B981',
    },
    {
      id: 'prog-3',
      index: '03',
      name: 'Futsal',
      category: 'Ekstrakurikuler Prestasi',
      description:
        'Pembinaan tim futsal putra dan putri dengan pelatih berlisensi yang rutin meraih podium pada turnamen pelajar tingkat kota dan provinsi.',
      highlights: [
        'Latihan rutin 3x seminggu',
        'Sparring & liga pelajar Bandung',
        'Pembentukan sportivitas & kerja tim',
      ],
      image:
        'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=900&q=80',
      dotColor: '#F59E0B',
    },
    {
      id: 'prog-4',
      index: '04',
      name: 'Tari Tradisional',
      category: 'Seni & Budaya Sunda',
      description:
        'Pelestarian seni tari klasik dan kreasi Jawa Barat yang aktif tampil dalam festival budaya daerah, upacara adat sekolah, dan pentas seni tahunan.',
      highlights: [
        'Tari Jaipong & kreasi nusantara',
        'Kostum & sanggar latihan lengkap',
        'Tampil di festival seni tingkat provinsi',
      ],
      image:
        'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=900&q=80',
      dotColor: '#EC4899',
    },
  ],
  testimonials: [
    {
      id: 'test-1',
      initials: 'IR',
      name: 'Ibu Ratna Sari',
      role: 'Orang tua siswa',
      quote:
        'Sejak memakai EDIAJAR, saya bisa memantau kehadiran anak dan pengumuman sekolah secara langsung tanpa khawatir tertinggal informasi penting.',
      avatarColor: 'bg-blue-600',
    },
    {
      id: 'test-2',
      initials: 'A',
      name: 'Andika Pratama',
      role: 'Alumni • Analis QC Industri Farmasi',
      quote:
        'Praktikum laboratorium di SMK Kimia Dharma Bhakti benar-benar sesuai standar kerja industri. Tiga minggu setelah lulus saya langsung diterima kerja.',
      avatarColor: 'bg-emerald-600',
    },
    {
      id: 'test-3',
      initials: 'BS',
      name: 'Bapak Sutrisno',
      role: 'Orang tua siswa',
      quote:
        'Pelayanan tata usaha dan sistem pengaduan bertiketnya sangat responsif. Guru-gurunya ramah dan perkembangan akademik anak sangat terasa.',
      avatarColor: 'bg-indigo-600',
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      title: 'Uji Kompetensi Praktik Analisis Titrimetri',
      subtitle: 'Kegiatan Semester Ini',
      date: 'November 2026',
      image:
        'https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=800&q=80',
      tall: true,
    },
    {
      id: 'gal-2',
      title: 'Upacara Peringatan Hari Guru Nasional',
      subtitle: 'Kegiatan Semester Ini',
      date: '25 November 2026',
      image:
        'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'gal-3',
      title: 'Kunjungan Industri Mitra Farmasi Bandung',
      subtitle: 'PKL & Hubin',
      date: 'Oktober 2026',
      image:
        'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=800&q=80',
      tall: true,
    },
    {
      id: 'gal-4',
      title: 'Pentas Seni & Gelar Karya P5 Siswa',
      subtitle: 'Kegiatan Semester Ini',
      date: 'Oktober 2026',
      image:
        'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80',
    },
  ],
  news: [
    {
      id: 'news-1',
      date: '05 Desember 2026',
      category: 'Prestasi',
      title: 'Tim Kimia Analisis Raih Juara 1 LKS Tingkat Provinsi Jawa Barat 2026',
      excerpt:
        'Delegasi siswa kelas XII berhasil mengungguli 34 SMK se-Jawa Barat pada bidang lomba Chemistry Laboratory Technology dengan nilai akurasi titrasi tertinggi.',
      image:
        'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'news-2',
      date: '28 November 2026',
      category: 'Kemitraan',
      title: 'Penandatanganan MoU Penyerapan Lulusan dengan 8 Perusahaan Farmasi',
      excerpt:
        'Bursa Kerja Khusus (BKK) sekolah resmi memperluas kerja sama magang bersertifikat dan rekrutmen langsung bagi lulusan angkatan 2026/2027.',
      image:
        'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'news-3',
      date: '19 November 2026',
      category: 'Kegiatan',
      title: 'Peluncuran Buku Tamu Digital QR & Mading TV Lobi Terintegrasi EDIAJAR',
      excerpt:
        'Sebagai bentuk transparansi layanan publik, sekolah kini menghadirkan pencatatan tamu nirkertas dan papan informasi digital waktu nyata di lobi utama.',
      image:
        'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    },
  ],
  spmb: {
    isOpen: true,
    statusLabel: 'Pendaftaran dibuka',
    academicYear: 'Tahun ajaran 2026/2027',
    quotaLabel: 'Kuota 190 murid',
    heading: 'SPMB 2026/2027',
    description:
      'Bergabunglah bersama komunitas belajar vokasi unggulan. Proses pendaftaran, unggah berkas, dan pemantauan hasil seleksi dilakukan 100% daring dan transparan.',
    registerUrl: '/PublicPPDB',
    guideUrl: '#pengumuman',
    whatsappUrl: 'https://wa.me/6281234567890?text=Halo%20Panitia%20SPMB%202026%2F2027',
    steps: [
      {
        step: '01',
        title: 'Pendaftaran & Unggah Berkas',
        dateRange: '1 Desember 2026 – 28 Februari 2027',
        detail: 'Pengisian formulir daring, pemilihan kompetensi keahlian, dan verifikasi rapor.',
        status: 'aktif',
      },
      {
        step: '02',
        title: 'Seleksi & Tes Minat Bakat',
        dateRange: '5 – 12 Maret 2027',
        detail: 'Ujian potensi dasar berbasis komputer dan wawancara minat kejuruan.',
        status: 'berikutnya',
      },
      {
        step: '03',
        title: 'Pengumuman & Daftar Ulang',
        dateRange: '18 – 26 Maret 2027',
        detail: 'Hasil seleksi diumumkan daring dan dapat diunduh langsung dari portal SPMB.',
        status: 'berikutnya',
      },
    ],
  },
};
