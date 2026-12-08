import { EDIAJAR_TEMPLATES, type EdiajarTemplate } from '@/data/ediajarTemplates';

export type ModuleBadge = 'IoT-Ready' | 'AI-Powered' | 'WA-Sync' | 'Populer' | 'Baru';

export interface PromoModuleItem {
  id: string;
  name: string;
  shortDesc: string;
  fullDesc: string;
  icon: string;
  badge?: ModuleBadge;
  enabled: boolean;
  href: string;
}

export interface PromoModuleCategory {
  id: string;
  name: string;
  enabled: boolean;
  modules: PromoModuleItem[];
}

export interface PricingTier {
  id: string;
  name: string;
  subtitle: string;
  monthlyPrice: number;
  annualPrice: number;
  savingsPercent: number;
  popular?: boolean;
  ctaLabel: string;
  features: string[];
}

export interface MobileRoleShowcase {
  id: string;
  roleName: string;
  title: string;
  summary: string;
  checklist: string[];
  screens: string[];
}

export interface PromoArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: 'Draft' | 'Terjadwal' | 'Terbit';
  featured: boolean;
  excerpt: string;
  content: string;
  date: string;
}

export interface PromoVideo {
  id: string;
  title: string;
  playlist: 'Admin' | 'Guru' | 'Hardware IoT' | 'Orang Tua';
  youtubeId: string;
  duration: string;
  description: string;
}

export interface PromoFaq {
  id: string;
  category: 'Umum' | 'Teknis' | 'Harga' | 'Keamanan';
  question: string;
  answer: string;
}

export interface ManagedSchoolTemplate extends EdiajarTemplate {
  enabled: boolean;
  recommended?: boolean;
}

export interface LandingSectionConfig {
  id: 'hero' | 'painPoints' | 'modules' | 'mobileApp' | 'whatsapp' | 'faq' | 'ctaBanner';
  label: string;
  visible: boolean;
}

export interface LandingCmsConfig {
  id?: string;
  promoBanner: {
    enabled: boolean;
    text: string;
    bgColor: string;
    ctaLabel: string;
    ctaHref: string;
  };
  hero: {
    headline: string;
    subheadline: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    trustBadges: string[];
    painPointsTitle: string;
    painPoints: { title: string; detail: string }[];
  };
  sections: LandingSectionConfig[];
  moduleCategories: PromoModuleCategory[];
  pricing: {
    tiers: PricingTier[];
    whatsappHighlight: {
      title: string;
      premiumTriggers: number;
      completeTriggers: number;
      quotaComplete: number;
      quotaPremium: number;
      addonNote: string;
      menuSimulationPrompt: string;
      menuSimulationReply: string;
    };
    calculator: {
      minStudents: number;
      maxStudents: number;
      defaultStudents: number;
      pricePerStudentPerMonth: number;
    };
  };
  mobileApp: {
    headline: string;
    subheadline: string;
    androidUrl: string;
    iosUrl: string;
    pwaUrl: string;
    roles: MobileRoleShowcase[];
  };
  schoolTemplates: ManagedSchoolTemplate[];
  articles: PromoArticle[];
  videos: PromoVideo[];
  faqs: PromoFaq[];
  about: {
    companyName: string;
    headline: string;
    description: string;
    vision: string;
    missions: string[];
    legality: string[];
    roadmap: { quarter: string; title: string; status: string }[];
  };
  global: {
    whatsappNumber: string;
    defaultWaMessage: string;
    email: string;
    address: string;
    instagram: string;
    youtube: string;
    linkedin: string;
    masukDomainSuffix: string;
    masukGuideText: string;
    metaTitle: string;
    metaDescription: string;
    ogImage: string;
    allowIndexing: boolean;
    generateSitemap: boolean;
  };
}

export const DEFAULT_LANDING_CONFIG: LandingCmsConfig = {
  promoBanner: {
    enabled: true,
    text: 'Program Pilot Gratis 2026/2027 dibuka untuk 50 sekolah pertama — termasuk Website e-Humas & 8 Template!',
    bgColor: '#2563EB',
    ctaLabel: 'Daftar Pilot Gratis',
    ctaHref: '/harga',
  },
  hero: {
    headline: 'Satu Ekosistem, Semua Tuntas.',
    subheadline:
      'Platform manajemen sekolah terpadu dari PT. Hanjuang Cipta Gemilang: 17+ modul operasional, absensi IoT RFID & Fingerprint, CBT 2.0, notifikasi WhatsApp 2 arah, dan Website Sekolah resmi e-Humas dalam satu dasbor.',
    primaryCtaLabel: 'Coba Demo Sekolah',
    primaryCtaHref: '/demo-sekolah',
    secondaryCtaLabel: 'Lihat Paket & Harga',
    secondaryCtaHref: '/harga',
    trustBadges: ['Data Terenkripsi · HTTPS', 'Mengikuti UU PDP', 'Multi-Jenjang SD–SMK & Pesantren'],
    painPointsTitle: 'Kenapa banyak sekolah beralih dari sistem terpisah ke EDIAJAR?',
    painPoints: [
      {
        title: 'Data Tersebar di Banyak Aplikasi',
        detail: 'Absensi, nilai rapor, SPP, dan website sekolah terpisah sehingga operator harus input berulang.',
      },
      {
        title: 'Orang Tua Terlambat Dapat Informasi',
        detail: 'Pengumuman penting dan status kehadiran anak tidak sampai secara real-time ke WhatsApp orang tua.',
      },
      {
        title: 'Website Sekolah Sulit Dikelola',
        detail: 'Harus sewa hosting & vendor terpisah hanya untuk memperbarui berita, PPDB, dan profil sekolah.',
      },
    ],
  },
  sections: [
    { id: 'hero', label: 'Hero Promosi', visible: true },
    { id: 'painPoints', label: 'Pain Point Storytelling', visible: true },
    { id: 'modules', label: '17+ Modul & Fitur', visible: true },
    { id: 'mobileApp', label: 'Showcase Aplikasi HP', visible: true },
    { id: 'whatsapp', label: 'Highlight WhatsApp 2 Arah', visible: true },
    { id: 'faq', label: 'Tanya Jawab (FAQ)', visible: true },
    { id: 'ctaBanner', label: 'Banner CTA Akhir', visible: true },
  ],
  moduleCategories: [
    {
      id: 'kesiswaan',
      name: 'Kesiswaan & Orang Tua',
      enabled: true,
      modules: [
        { id: 'm-absensi', name: 'e-Absensi RFID & QR', shortDesc: 'Presensi siswa & guru real-time via mesin RFID, Fingerprint, dan QR.', fullDesc: 'Terhubung langsung ke notifikasi WhatsApp orang tua saat siswa tap kartu.', icon: 'fingerprint', badge: 'IoT-Ready', enabled: true, href: '/StudentAttendance' },
        { id: 'm-bk', name: 'e-Poin & BK', shortDesc: 'Catatan pelanggaran, poin prestasi, dan layanan bimbingan konseling.', fullDesc: 'Dasbor pelanggaran dan rekam pembinaan siswa terstruktur.', icon: 'shield', badge: 'Populer', enabled: true, href: '/Counseling' },
        { id: 'm-7kaih', name: 'Jurnal 7KAIH (Anak Sholeh)', shortDesc: 'Pemantauan 7 Kebiasaan Anak Indonesia Hebat & buku kendali.', fullDesc: 'Terintegrasi antara siswa, guru, dan orang tua.', icon: 'sparkles', badge: 'Baru', enabled: true, href: '/AnakSholeh' },
        { id: 'm-piket', name: 'e-Piket & Perizinan', shortDesc: 'Jadwal piket guru/siswa serta izin keluar-masuk sekolah.', fullDesc: 'Rekap piket harian dan surat izin digital.', icon: 'clipboard', enabled: true, href: '/TeacherDuty' },
      ],
    },
    {
      id: 'akademik',
      name: 'Akademik & Pembelajaran',
      enabled: true,
      modules: [
        { id: 'm-jadwal', name: 'e-Jadwal & Bel Sekolah', shortDesc: 'Penjadwalan pelajaran anti-bentrok dan bel otomatis.', fullDesc: 'Tersinkron ke dasbor guru, siswa, dan mading TV.', icon: 'calendar', enabled: true, href: '/Schedule' },
        { id: 'm-jurnal', name: 'e-Jurnal KBM', shortDesc: 'Jurnal mengajar harian guru lengkap dengan absensi kelas.', fullDesc: 'Rekap otomatis kehadiran mengajar dan laporan kepala sekolah.', icon: 'book', enabled: true, href: '/TeachingJournal' },
        { id: 'm-lms', name: 'Bahan Ajar LMS', shortDesc: 'Materi pelajaran, tugas online, forum diskusi, dan kelas video.', fullDesc: 'E-Learning terpadu tanpa perlu akun tambahan.', icon: 'laptop', badge: 'Populer', enabled: true, href: '/LearningMaterials' },
        { id: 'm-ai', name: 'Modul Ajar AI', shortDesc: 'Generator RPP/Modul Ajar dan kisi-kisi soal berbasis AI.', fullDesc: 'Mempercepat persiapan administrasi guru hingga 80%.', icon: 'bot', badge: 'AI-Powered', enabled: true, href: '/RPPGenerator' },
        { id: 'm-cbt', name: 'CBT 2.0 & Try Out', shortDesc: 'Ujian berbasis komputer dengan pemantauan & analisis butir soal.', fullDesc: 'Anti-curang, auto-koreksi, dan cetak kartu ujian.', icon: 'monitor', badge: 'Populer', enabled: true, href: '/CBT2Dashboard' },
        { id: 'm-rapor', name: 'e-Rapor & Leger Nilai', shortDesc: 'Pengolahan nilai, katrol nilai, leger, dan cetak rapor digital.', fullDesc: 'Mendukung Kurikulum Merdeka dan arsip rapor.', icon: 'award', enabled: true, href: '/DigitalReport' },
      ],
    },
    {
      id: 'administrasi',
      name: 'Data & Administrasi',
      enabled: true,
      modules: [
        { id: 'm-induk', name: 'Data Induk Terpadu', shortDesc: 'Database siswa, guru, kelas, mapel, dan alumni satu pintu.', fullDesc: 'Otomatis tersinkron ke seluruh modul & website sekolah.', icon: 'database', enabled: true, href: '/Students' },
        { id: 'm-tu', name: 'e-TU & 22 Buku Administrasi', shortDesc: 'Surat menyurat, arsip ijazah, buku induk, dan dokumen sekolah.', fullDesc: 'Digitalisasi penuh tata usaha dan akreditasi.', icon: 'file', enabled: true, href: '/Mail' },
        { id: 'm-keuangan', name: 'e-Keuangan & SPP', shortDesc: 'Pembayaran SPP, tabungan siswa, e-money, RKAS, dan buku kas.', fullDesc: 'Pengingat tagihan otomatis via WhatsApp.', icon: 'wallet', badge: 'WA-Sync', enabled: true, href: '/Payments' },
        { id: 'm-sarpras', name: 'Sarpras & Perpustakaan', shortDesc: 'Inventaris KIB, peminjaman fasilitas, dan katalog buku DDC.', fullDesc: 'Dilengkapi cetak label buku dan peminjaman digital.', icon: 'building', enabled: true, href: '/Facilities' },
      ],
    },
    {
      id: 'komunikasi',
      name: 'Komunikasi & Layanan Publik',
      enabled: true,
      modules: [
        { id: 'm-wa', name: 'Notifikasi WA 2 Arah', shortDesc: '29 pemicu notifikasi otomatis + menu interaktif WA orang tua.', fullDesc: 'Kirim status hadir, tagihan SPP, dan balas perintah MENU.', icon: 'message', badge: 'WA-Sync', enabled: true, href: '/harga' },
        { id: 'm-ehumas', name: 'e-Humas & Website Studio', shortDesc: 'Website resmi sekolah dengan 8 template khas EDIAJAR.', fullDesc: 'Termasuk Buku Tamu QR, Aspirasi Bertiket, dan Mading TV.', icon: 'globe', badge: 'Baru', enabled: true, href: '/e-humas' },
        { id: 'm-ppdb', name: 'SPMB / PPDB Online', shortDesc: 'Pendaftaran murid baru daring lengkap dengan jadwal tahapan.', fullDesc: 'Verifikasi berkas dan pengumuman kelulusan otomatis.', icon: 'users', badge: 'Populer', enabled: true, href: '/demo-sekolah#spmb' },
      ],
    },
  ],
  pricing: {
    tiers: [
      {
        id: 'pilot',
        name: 'Pilot Gratis',
        subtitle: 'Untuk sekolah yang ingin uji coba penuh',
        monthlyPrice: 0,
        annualPrice: 0,
        savingsPercent: 0,
        ctaLabel: 'Mulai Pilot Gratis',
        features: [
          'Hingga 150 siswa aktif',
          'Data Induk, Absensi & Jurnal KBM',
          'Website e-Humas (8 Template) + Buku Tamu QR',
          'Add-on WhatsApp tersedia terpisah',
        ],
      },
      {
        id: 'reguler',
        name: 'Reguler',
        subtitle: 'Operasional lengkap sekolah berkembang',
        monthlyPrice: 1250000,
        annualPrice: 12000000,
        savingsPercent: 20,
        ctaLabel: 'Pilih Paket Reguler',
        features: [
          'Hingga 600 siswa aktif',
          'Semua 17+ Modul Akademik, TU & Keuangan',
          '20 Pemicu Notifikasi WA (5.000 pesan/bln)',
          'Website e-Humas + Domain .sch.id siap taut',
        ],
      },
      {
        id: 'pro',
        name: 'Pro Ekosistem',
        subtitle: 'Otomasi penuh IoT, AI & WA 2 Arah',
        monthlyPrice: 2500000,
        annualPrice: 24000000,
        savingsPercent: 20,
        popular: true,
        ctaLabel: 'Pilih Pro Ekosistem',
        features: [
          'Siswa tanpa batas (1 sekolah)',
          '29 Pemicu Notifikasi WA 2 Arah (10.000 pesan/bln)',
          'Modul Ajar AI + CBT 2.0 + IoT RFID/Fingerprint',
          'Dukungan prioritas & pendampingan migrasi data',
        ],
      },
      {
        id: 'yayasan',
        name: 'Yayasan / Custom',
        subtitle: 'Multi-sekolah dalam satu kendali yayasan',
        monthlyPrice: 4500000,
        annualPrice: 43200000,
        savingsPercent: 20,
        ctaLabel: 'Hubungi Tim Yayasan',
        features: [
          'Multi-unit sekolah (SD, SMP, SMA/SMK)',
          'Dasbor Eksekutif Yayasan & Konsolidasi Keuangan',
          'Kuota WA & AI kustom sesuai skala yayasan',
          'Dedicated SLA & integrasi khusus',
        ],
      },
    ],
    whatsappHighlight: {
      title: 'Notifikasi WhatsApp Otomatis & Interaktif 2 Arah',
      premiumTriggers: 29,
      completeTriggers: 20,
      quotaComplete: 5000,
      quotaPremium: 10000,
      addonNote: 'Paket Pilot Gratis & Dasar dapat menambah Add-on Kuota WA mulai Rp 150.000 / 2.500 pesan.',
      menuSimulationPrompt: 'MENU',
      menuSimulationReply:
        'Halo Bapak/Ibu! Balas angka:\n1. Cek Kehadiran Hari Ini\n2. Info Tagihan SPP\n3. Jadwal Pelajaran Anak\n4. Pengumuman Sekolah Terbaru',
    },
    calculator: {
      minStudents: 50,
      maxStudents: 2500,
      defaultStudents: 450,
      pricePerStudentPerMonth: 4500,
    },
  },
  mobileApp: {
    headline: 'Satu Aplikasi HP untuk 5 Peran di Ekosistem Sekolah',
    subheadline:
      'Ringan, cepat, dan tersedia di Android, iOS, serta PWA tanpa perlu instalasi rumit. Setiap peran melihat menu yang relevan secara otomatis.',
    androidUrl: 'https://play.google.com/store',
    iosUrl: 'https://apps.apple.com',
    pwaUrl: '/FakeLogin',
    roles: [
      {
        id: 'guru',
        roleName: 'Guru',
        title: 'Mengajar & Administrasi dari Genggaman',
        summary: 'Catat absensi kelas, isi jurnal KBM, buat modul ajar AI, dan pantau ujian CBT langsung dari HP.',
        checklist: ['Absensi kelas 1-tap & QR Guru', 'Jurnal KBM & input nilai cepat', 'Notifikasi jadwal mengajar otomatis'],
        screens: ['Beranda Jadwal Hari Ini', 'Input Presensi Kelas', 'Rekap Nilai & CBT'],
      },
      {
        id: 'siswa',
        roleName: 'Siswa',
        title: 'Belajar Interaktif, CBT & 7KAIH',
        summary: 'Akses materi LMS, kumpulkan tugas, ikuti ujian CBT, dan isi jurnal kebiasaan Anak Sholeh.',
        checklist: ['Materi pelajaran & tugas online', 'Kartu pelajar & ujian CBT digital', 'Jurnal 7KAIH & poin prestasi'],
        screens: ['Dashboard Siswa', 'Ujian CBT 2.0', 'Jurnal 7KAIH'],
      },
      {
        id: 'orang_tua',
        roleName: 'Orang Tua',
        title: 'Tenang Memantau Perkembangan Anak',
        summary: 'Terima notifikasi kehadiran real-time, lihat rapor digital, cek tagihan SPP, dan kirim aspirasi bertiket.',
        checklist: ['Notifikasi tap RFID masuk/pulang', 'Pantau nilai & rapor digital', 'Riwayat pembayaran & aspirasi'],
        screens: ['Status Kehadiran Anak', 'Rapor & Nilai', 'Tagihan SPP & Aspirasi'],
      },
      {
        id: 'admin_sekolah',
        roleName: 'Admin Sekolah / Tendik',
        title: 'Kontrol Operasional & e-Humas',
        summary: 'Kelola Data Induk, verifikasi PPDB, pantau buku tamu QR, dan terbitkan pengumuman seketika.',
        checklist: ['Statistik sekolah real-time', 'Moderasi pengaduan & buku tamu QR', 'Approval konten Website Studio'],
        screens: ['Command Dashboard', 'Verifikasi SPMB', 'Website Studio'],
      },
      {
        id: 'yayasan_komite',
        roleName: 'Yayasan / Komite',
        title: 'Ringkasan Eksekutif & Keuangan',
        summary: 'Pantau neraca keuangan, realisasi RKAS, kedisiplinan guru, dan capaian mutu sekolah.',
        checklist: ['Laporan kas & RKAS transparan', 'Analitik kehadiran & mutu akademik', 'Agenda rapat komite & supervisi'],
        screens: ['Ringkasan Eksekutif', 'Neraca & RKAS', 'Laporan Mutu'],
      },
    ],
  },
  schoolTemplates: EDIAJAR_TEMPLATES.map((tpl) => ({
    ...tpl,
    enabled: true,
    recommended: tpl.id === 'ramu' || tpl.id === 'terap' || tpl.id === 'penegak',
  })),
  articles: [
    {
      id: 'art-1',
      title: 'Cara Sekolah Mengaktifkan Website Resmi & Buku Tamu QR dalam 10 Menit',
      slug: 'aktifkan-website-resmi-buku-tamu-qr',
      category: 'e-Humas',
      status: 'Terbit',
      featured: true,
      excerpt: 'Panduan praktis mengubah mode Login Saja menjadi portal resmi sekolah yang tersinkron Data Induk.',
      content: 'Dengan Website Studio EDIAJAR, sekolah tidak perlu menyewa server terpisah. Cukup pilih salah satu dari 8 template khas EDIAJAR, isi identitas, lalu nyalakan Beranda Publik.',
      date: '2026-12-06',
    },
    {
      id: 'art-2',
      title: 'Integrasi Mesin RFID & Fingerprint ke WhatsApp Orang Tua Tanpa Ribet',
      slug: 'integrasi-rfid-fingerprint-whatsapp',
      category: 'Hardware IoT',
      status: 'Terbit',
      featured: false,
      excerpt: 'Begitu siswa melakukan tap kartu di gerbang, notifikasi kehadiran terkirim otomatis dalam hitungan detik.',
      content: 'EDIAJAR mendukung proxy IoT untuk mesin presensi populer sehingga data langsung masuk ke rekap kehadiran harian dan dikirim ke WhatsApp wali murid.',
      date: '2026-12-03',
    },
    {
      id: 'art-3',
      title: 'Mempercepat Penyusunan Modul Ajar Kurikulum Merdeka dengan AI',
      slug: 'modul-ajar-kurikulum-merdeka-ai',
      category: 'Akademik',
      status: 'Terbit',
      featured: false,
      excerpt: 'Guru dapat menghasilkan draf RPP, LKPD, dan kisi-kisi soal CBT 2.0 secara terstruktur.',
      content: 'Modul Ajar AI di EDIAJAR membantu guru menghemat waktu administrasi agar lebih fokus mendampingi siswa di kelas.',
      date: '2026-11-28',
    },
  ],
  videos: [
    {
      id: 'vid-1',
      title: 'Tur Lengkap Website Studio & 8 Template Khas EDIAJAR',
      playlist: 'Admin',
      youtubeId: 'dQw4w9WgXcQ',
      duration: '08:24',
      description: 'Langkah demi langkah mengatur tema Penggalang hingga Pandega dan mengaktifkan Beranda Publik.',
    },
    {
      id: 'vid-2',
      title: 'Cara Membuat Soal & Memantau Ujian di EDIAJAR CBT 2.0',
      playlist: 'Guru',
      youtubeId: 'dQw4w9WgXcQ',
      duration: '11:15',
      description: 'Panduan impor bank soal, kisi-kisi, hingga pemantauan pelanggaran ujian secara live.',
    },
    {
      id: 'vid-3',
      title: 'Setup Mesin Absensi RFID & Fingerprint ke Server EDIAJAR',
      playlist: 'Hardware IoT',
      youtubeId: 'dQw4w9WgXcQ',
      duration: '06:40',
      description: 'Konfigurasi endpoint IoT dan pengujian tap kartu siswa menuju notifikasi WA.',
    },
    {
      id: 'vid-4',
      title: 'Panduan Orang Tua: Cek Kehadiran & Rapor via WhatsApp MENU',
      playlist: 'Orang Tua',
      youtubeId: 'dQw4w9WgXcQ',
      duration: '04:12',
      description: 'Cara mudah orang tua memantau absensi dan tagihan SPP melalui bot WA 2 arah.',
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      category: 'Umum',
      question: 'Apakah EDIAJAR cocok untuk SD, SMP, SMA, SMK, Madrasah, hingga Pesantren?',
      answer: 'Ya. EDIAJAR menyesuaikan terminologi sekolah (Umum, Madrasah, SMK, PKBM, Pesantren) dan menyediakan 8 template website sekolah sesuai karakter masing-masing jenjang.',
    },
    {
      id: 'faq-2',
      category: 'Teknis',
      question: 'Apakah website sekolah langsung tayang sebelum data kami siap?',
      answer: 'Tidak. Mode bawaan adalah "Login Saja". Admin sekolah menyalakan Beranda Publik dari Website Studio kapan pun konten sudah siap.',
    },
    {
      id: 'faq-3',
      category: 'Harga',
      question: 'Apakah ada biaya tersembunyi untuk hosting website e-Humas?',
      answer: 'Tidak ada. Subdomain namasekolah.ediajar.id, SSL, 8 template, Buku Tamu QR, dan Mading TV sudah termasuk dalam paket.',
    },
    {
      id: 'faq-4',
      category: 'Keamanan',
      question: 'Bagaimana perlindungan data siswa dan guru di EDIAJAR?',
      answer: 'Seluruh koneksi dienkripsi HTTPS, mengikuti prinsip UU PDP, mendukung kontrol akses 6 peran (RBAC), sanitasi HTML di server, dan backup rutin.',
    },
  ],
  about: {
    companyName: 'PT. Hanjuang Cipta Gemilang',
    headline: 'Membangun Infrastruktur Digital Pendidikan Indonesia yang Utuh & Mudah Dipakai',
    description:
      'PT. Hanjuang Cipta Gemilang mengembangkan EDIAJAR sebagai ekosistem tunggal bagi sekolah Indonesia — menyatukan administrasi, pembelajaran, keterlibatan orang tua, dan layanan publik digital.',
    vision:
      'Menjadi mitra teknologi pendidikan terpercaya yang mempercepat transformasi digital sekolah secara inklusif, aman, dan berkelanjutan.',
    missions: [
      'Menyatukan seluruh operasional sekolah dalam satu platform yang ringan dan mudah digunakan.',
      'Menghadirkan transparansi informasi real-time bagi orang tua melalui WhatsApp 2 arah & Website e-Humas.',
      'Memberdayakan guru dengan perangkat AI dan CBT modern agar fokus pada kualitas pembelajaran.',
    ],
    legality: [
      'Badan Hukum Resmi: PT. Hanjuang Cipta Gemilang (Terdaftar Kemenkumham RI)',
      'Kepatuhan Perlindungan Data Pribadi (UU PDP) & Enkripsi HTTPS',
      'Dukungan Teknis Nasional & Pendampingan Implementasi Sekolah',
    ],
    roadmap: [
      { quarter: 'Q1 2026', title: 'Peluncuran EDIAJAR CBT 2.0 & Integrasi RFID/Fingerprint', status: 'Selesai' },
      { quarter: 'Q2 2026', title: 'Jurnal 7KAIH (Anak Sholeh) & Modul Ajar AI', status: 'Selesai' },
      { quarter: 'Q3 2026', title: 'EDIAJAR e-Humas Website Studio, 8 Template & Buku Tamu QR', status: 'Selesai' },
      { quarter: 'Q4 2026', title: 'Superadmin SaaS Control Center & RBAC 6 Peran Multi-Tenant', status: 'Aktif' },
    ],
  },
  global: {
    whatsappNumber: '6281234567890',
    defaultWaMessage: 'Halo tim EDIAJAR (PT. Hanjuang Cipta Gemilang), saya ingin konsultasi implementasi untuk sekolah kami.',
    email: 'halo@ediajar.id',
    address: 'Bandung, Jawa Barat — Indonesia',
    instagram: 'https://instagram.com/ediajar.id',
    youtube: 'https://youtube.com/@ediajar',
    linkedin: 'https://linkedin.com/company/hanjuang-cipta-gemilang',
    masukDomainSuffix: '.ediajar.id',
    masukGuideText: 'Masukkan nama subdomain sekolah Anda atau langsung masuk ke portal demo lokal untuk mencoba semua peran.',
    metaTitle: 'EDIAJAR — Satu Ekosistem, Semua Tuntas | PT. Hanjuang Cipta Gemilang',
    metaDescription: 'Platform manajemen sekolah terpadu: 17+ modul, absensi IoT RFID, CBT 2.0, WhatsApp 2 arah, dan Website Sekolah e-Humas dengan 8 template resmi.',
    ogImage: 'https://ediajar.id/og-cover.png',
    allowIndexing: true,
    generateSitemap: true,
  },
};
