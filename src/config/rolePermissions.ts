export type UserRole =
  | 'siswa'
  | 'orang_tua'
  | 'guru'
  | 'admin_sekolah'
  | 'yayasan_komite'
  | 'superadmin';

export interface RoleMeta {
  id: UserRole;
  label: string;
  shortLabel: string;
  description: string;
  homePath: string;
  badgeColor: string;
  canAccessSuperadmin: boolean;
  canImpersonate: boolean;
  allowedPrefixes: string[];
}

export interface RoleMenuItem {
  id: string;
  label: string;
  href: string;
  iconName:
    | 'layout'
    | 'building'
    | 'users'
    | 'file'
    | 'plug'
    | 'settings'
    | 'home'
    | 'book'
    | 'clipboard'
    | 'wallet'
    | 'globe';
  badge?: string;
}

export const ROLE_PERMISSIONS: Record<UserRole, RoleMeta> = {
  superadmin: {
    id: 'superadmin',
    label: 'Superadmin Platform',
    shortLabel: 'Superadmin',
    description: 'Platform Owner — PT. Hanjuang Cipta Gemilang (akses penuh lintas tenant)',
    homePath: '/superadmin',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    canAccessSuperadmin: true,
    canImpersonate: true,
    allowedPrefixes: ['/superadmin', '/dashboard', '/Dashboard', '/e-humas', '/demo-sekolah', '/'],
  },
  yayasan_komite: {
    id: 'yayasan_komite',
    label: 'Yayasan / Komite',
    shortLabel: 'Yayasan',
    description: 'Monitoring eksekutif keuangan, mutu, dan performa sekolah',
    homePath: '/Dashboard',
    badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40',
    canAccessSuperadmin: false,
    canImpersonate: false,
    allowedPrefixes: ['/Dashboard', '/Balance', '/RKAS', '/KomiteData', '/AdvancedAnalytics'],
  },
  admin_sekolah: {
    id: 'admin_sekolah',
    label: 'Admin Sekolah',
    shortLabel: 'Admin Sekolah',
    description: 'Pengelola operasional penuh dalam satu sekolah (tenant)',
    homePath: '/Dashboard',
    badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-400/40',
    canAccessSuperadmin: false,
    canImpersonate: false,
    allowedPrefixes: ['/Dashboard', '/dashboard', '/Students', '/Teachers', '/BackupData', '/Settings'],
  },
  guru: {
    id: 'guru',
    label: 'Guru / Pendidik',
    shortLabel: 'Guru',
    description: 'Pengajaran, absensi, nilai, CBT, dan jurnal KBM',
    homePath: '/Dashboard',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    canAccessSuperadmin: false,
    canImpersonate: false,
    allowedPrefixes: ['/Dashboard', '/StudentAttendance', '/StudentGrades', '/TeachingJournal', '/CBT2Dashboard'],
  },
  orang_tua: {
    id: 'orang_tua',
    label: 'Orang Tua / Wali',
    shortLabel: 'Orang Tua',
    description: 'Pantau kehadiran, nilai, tagihan SPP, dan aspirasi anak',
    homePath: '/StudentDashboard',
    badgeColor: 'bg-teal-500/20 text-teal-300 border-teal-400/40',
    canAccessSuperadmin: false,
    canImpersonate: false,
    allowedPrefixes: ['/StudentDashboard', '/PublicDigitalReport', '/aspirasi', '/demo-sekolah'],
  },
  siswa: {
    id: 'siswa',
    label: 'Siswa / Murid',
    shortLabel: 'Siswa',
    description: 'Akses LMS, tugas online, CBT, jadwal, dan rapor digital',
    homePath: '/StudentDashboard',
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
    canAccessSuperadmin: false,
    canImpersonate: false,
    allowedPrefixes: ['/StudentDashboard', '/PublicLearningMaterials', '/CBTTakeExamStandalone', '/PublicSchedule'],
  },
};

export const SUPERADMIN_MENU_ITEMS: RoleMenuItem[] = [
  { id: 'sa-overview', label: 'Dashboard Overview', href: '/superadmin', iconName: 'layout' },
  { id: 'sa-promo-cms', label: 'Website & Landing Promosi', href: '/superadmin/website-promosi', iconName: 'globe', badge: 'CMS' },
  { id: 'sa-tenants', label: 'Sekolah & Langganan', href: '/superadmin/langganan', iconName: 'building', badge: 'Tenant' },
  { id: 'sa-users', label: 'Pengguna Global', href: '/superadmin/pengguna', iconName: 'users' },
  { id: 'sa-cms', label: 'CMS Konten EDIAJAR', href: '/superadmin/konten', iconName: 'file' },
  { id: 'sa-api', label: 'API & Integrasi', href: '/superadmin/api', iconName: 'plug' },
  { id: 'sa-settings', label: 'Pengaturan Global', href: '/superadmin/pengaturan', iconName: 'settings' },
];

export const TENANT_ROLE_MENUS: Record<Exclude<UserRole, 'superadmin'>, RoleMenuItem[]> = {
  yayasan_komite: [
    { id: 'y-home', label: 'Dashboard Eksekutif', href: '/Dashboard', iconName: 'home' },
    { id: 'y-fin', label: 'Neraca & RKAS', href: '/Balance', iconName: 'wallet' },
    { id: 'y-komite', label: 'Data Komite', href: '/KomiteData', iconName: 'users' },
    { id: 'y-web', label: 'Website Sekolah', href: '/demo-sekolah', iconName: 'globe' },
  ],
  admin_sekolah: [
    { id: 'a-home', label: 'Beranda Sekolah', href: '/Dashboard', iconName: 'home' },
    { id: 'a-studio', label: 'Website Studio', href: '/dashboard/e-humas/studio', iconName: 'globe' },
    { id: 'a-students', label: 'Data Induk Siswa', href: '/Students', iconName: 'users' },
    { id: 'a-settings', label: 'Pengaturan Sekolah', href: '/Settings', iconName: 'settings' },
  ],
  guru: [
    { id: 'g-home', label: 'Beranda Guru', href: '/Dashboard', iconName: 'home' },
    { id: 'g-absen', label: 'Absensi Siswa', href: '/StudentAttendance', iconName: 'clipboard' },
    { id: 'g-jurnal', label: 'Jurnal Mengajar', href: '/TeachingJournal', iconName: 'book' },
    { id: 'g-nilai', label: 'Nilai & Rapor', href: '/StudentGrades', iconName: 'file' },
  ],
  orang_tua: [
    { id: 'o-home', label: 'Portal Orang Tua', href: '/StudentDashboard', iconName: 'home' },
    { id: 'o-rapor', label: 'Rapor Digital', href: '/PublicDigitalReport', iconName: 'file' },
    { id: 'o-aspirasi', label: 'Aspirasi Bertiket', href: '/aspirasi', iconName: 'clipboard' },
    { id: 'o-web', label: 'Website Sekolah', href: '/demo-sekolah', iconName: 'globe' },
  ],
  siswa: [
    { id: 's-home', label: 'Beranda Siswa', href: '/StudentDashboard', iconName: 'home' },
    { id: 's-lms', label: 'Materi Belajar', href: '/PublicLearningMaterials', iconName: 'book' },
    { id: 's-jadwal', label: 'Jadwal Pelajaran', href: '/PublicSchedule', iconName: 'clipboard' },
    { id: 's-cbt', label: 'Ujian CBT', href: '/CBTTakeExamStandalone', iconName: 'layout' },
  ],
};

export const ROLE_SIMULATION_KEY = 'ediajar_simulated_role';

export function resolveCurrentUserRole(): UserRole {
  if (typeof window === 'undefined') return 'guru';

  // 1. Check active dev/demo simulation override first
  const sim = window.localStorage.getItem(ROLE_SIMULATION_KEY) as UserRole | null;
  if (sim && sim in ROLE_PERMISSIONS) {
    return sim;
  }

  // 2. Fall back to actual login identity stored in app_identity
  try {
    const raw = window.localStorage.getItem('app_identity');
    if (!raw) return 'guru';
    const identity = JSON.parse(raw);
    if (identity?.isSuperAdmin === true || identity?.role === 'SUPERADMIN' || identity?.role === 'superadmin') {
      return 'superadmin';
    }
    if (identity?.role && identity.role in ROLE_PERMISSIONS) {
      return identity.role as UserRole;
    }
    if (identity?.isAdmin === true) return 'admin_sekolah';
    if (identity?.type === 'Siswa') return 'siswa';
    return 'guru';
  } catch {
    return 'guru';
  }
}

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (pathname.startsWith('/superadmin')) {
    return role === 'superadmin';
  }
  return true;
}
