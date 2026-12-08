import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from './utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import {
  GraduationCap,
  Menu,
  X,
  ChevronDown,
  QrCode,
  Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { clearChatSession } from '@/lib/chatSessionCleanup';
import { logActivity } from '@/lib/activityLogger';
import useRequireLogin from '@/hooks/useRequireLogin';
import useSchoolType from '@/hooks/useSchoolType';
import { QRCodeSVG } from 'qrcode.react';
import MarqueeBanner from '@/components/layout/MarqueeBanner';
import { buildSidebarModules, HOME_MENU_ITEM } from '@/lib/sidebarMenuConfig';
import RoleSimulationSwitcher from '@/components/rbac/RoleSimulationSwitcher';

  const pageKeyMap = {
    'AnakSholeh': 'anak_sholeh',
    'KAIHHabits': 'kaih_habits',
    'BukuKendali': 'buku_kendali',
    'LKSDigital': 'lks_digital',
    'AnakSholehLaporan': 'anak_sholeh_laporan',
    'KAIHMaster': 'kaih_master',
    'Dashboard': 'dashboard',
    'SchoolProfile': 'school_profile',
    'VisionMission': 'vision_mission',
    'SchoolOrganization': 'school_organization',
    'Teachers': 'teachers',
    'Classes': 'classes',
    'Students': 'students',
    'Subjects': 'subjects',
    'ExamSchedule': 'exam_schedule',
    'ExamNameManagement': 'exam_name_management',
    'ExamParticipants': 'exam_participants',
    'ExamCard': 'exam_card',
    'ExamMinutes': 'exam_minutes',
    'ExamAttendance': 'exam_attendance',
    'StudentExamParticipant': 'student_exam_participant',
    'Schedule': 'schedule',
    'StudentAttendance': 'student_attendance',
    'TeacherAttendance': 'teacher_attendance',
    'StudentGrades': 'student_grades',
    'AcademicCalendar': 'academic_calendar',
    'Extracurricular': 'extracurricular',
    'ExtracurricularAttendance': 'extracurricular_attendance',
    'Cocurricular': 'cocurricular',
    'CocurricularAttendance': 'cocurricular_attendance',
    'CBTExams': 'cbt_exams',
    'CBTQuestions': 'cbt_questions',
    'CBTResults': 'cbt_results',
    'CBTViolations': 'cbt_violations',
    'CBTTakeExam': 'cbt_take_exam',
    'CBTMonitor': 'cbt_monitor',
    'KisiKisiSoal': 'kisi_kisi_soal',
    'AnalisisButirSoal': 'analisis_butir_soal',
    'CBT2Dashboard': 'cbt2_dashboard',
    'BankSoal2': 'bank_soal_2',
    'SoalCreatorStudio': 'soal_creator_studio',
    'StudentRegistration': 'student_registration',
    'StudentPermission': 'student_permission',
    'Counseling': 'counseling',
    'TataTertib': 'tata_tertib',
    'Violations': 'violations',
    'StudentTransfer': 'student_transfer',
    'StudentGraduation': 'student_graduation',
    'StudentAchievement': 'student_achievement',
    'StudentCard': 'student_card',
    'Facilities': 'facilities',
    'Inventory': 'inventory',
    'FacilityBorrowing': 'facility_borrowing',
    'Books': 'books',
    'LibraryMembers': 'library_members',
    'Borrowings': 'borrowings',
    'Payments': 'payments',
    'Income': 'income',
    'Expenses': 'expenses',
    'Balance': 'balance',
    'TeacherHonorarium': 'teacher_honorarium',
    'PIP': 'pip',
    'BarcodeAttendance': 'barcode_attendance',
    'StandaloneBarcodeAttendance': 'standalone_barcode_attendance',
    'Mail': 'mail',
    'RPPGenerator': 'rpp_generator',
    'QuestionBank': 'question_bank',
    'InteractiveQuiz': 'interactive_quiz',
    'IceBreaking': 'ice_breaking',
    'TeacherArchive': 'teacher_archive',
    'TeacherCard': 'teacher_card',
    'OSIS': 'osis',
    'ClassOrganization': 'class_organization',
    'ExtracurricularOrganization': 'extracurricular_organization',
    'ElectionManagement': 'election_management',
    'Candidates': 'candidates',
    'Voting': 'voting',
    'VotingResults': 'voting_results',
    'MeetingSchedule': 'meeting_schedule',
    'MeetingMinutes': 'meeting_minutes',
    'MeetingAttendance': 'meeting_attendance',
    'MeetingFollowUp': 'meeting_follow_up',
    'Announcements': 'announcements',
    'TeacherDuty': 'teacher_duty',
    'StudentDuty': 'student_duty',
    'CooperativeStock': 'cooperative_stock',
    'CooperativeSales': 'cooperative_sales',
    'CooperativeEMoney': 'cooperative_emoney',
    'CooperativeFinancialReport': 'cooperative_financial_report',
    'CooperativeSimpanan': 'cooperative_simpanan',
    'CantinStock': 'cantin_stock',
    'CantinSales': 'cantin_sales',
    'CantinFinancialReport': 'cantin_financial_report',
    'PublicCooperativeSales': 'public_cooperative_sales',
    'HealthVisits': 'health_visits',
    'MedicalRecords': 'medical_records',
    'MedicineStock': 'medicine_stock',
    'SchoolLayoutMap': 'school_layout_map',
    'StudentSavings': 'student_savings',
    'LearningMaterials': 'learning_materials',
    'OnlineAssignments': 'online_assignments',
    'LearningProgress': 'learning_progress',
    'OnlineLearningAttendance': 'online_learning_attendance',
    'VideoConference': 'video_conference',
    'DiscussionForum': 'discussion_forum',
    'DigitalLibrary': 'digital_library',
    'Settings': 'settings',
    'DigitalReport': 'digital_report',
    'GradeLedger': 'grade_ledger',
    'AdvancedAnalytics': 'advanced_analytics',
    'TeacherAnalytics': 'teacher_analytics',
    'StudentBehavior': 'student_behavior',
    'LibraryDashboard': 'library_dashboard',
    'LibraryOrganization': 'library_organization',
    'BackupData': 'backup',
    'StandaloneDashboard': 'standalone_dashboard',
    'GameMillionaire': 'game_millionaire',
    'TournamentManager': 'tournament_manager',
    'PublicAnnouncements': 'public_announcements',
    'PublicLearningMaterials': 'public_learning_materials',
    'PublicOnlineAssignments': 'public_online_assignments',
    'PublicLearningProgress': 'public_learning_progress',
    'PublicDiscussionForum': 'public_discussion_forum',
    'PublicDigitalLibrary': 'public_digital_library',
    'PublicPPDB': 'public_ppdb',
    'PublicDigitalReport': 'public_digital_report',
    'PublicGradeLedger': 'public_grade_ledger',
    'PublicStudentPermission': 'public_student_permission',
    'CBTTakeExamStandalone': 'cbt_take_exam_standalone',
    'Candidates': 'candidates',
    'Voting': 'voting',
    'VotingStandalone': 'voting_standalone',
    'VotingResults': 'voting_results',
    'SpinWheel': 'spin_wheel',
    'DuckRace': 'duck_race',
    'StudentRandomizer': 'student_randomizer',
    'RandomPairing': 'random_pairing',
    'Calculator': 'calculator',
    'UnitConverter': 'unit_converter',
    'Whiteboard': 'whiteboard',
    'TimerStopwatch': 'timer_stopwatch',
    'PollingSystem': 'polling_system',
    'MindMapping': 'mind_mapping',
    'InteractiveMap': 'interactive_map',
    'VirtualLab': 'virtual_lab',
    'Flashcard': 'flashcard',
    'WordPuzzle': 'word_puzzle',
    'PomodoroTimer': 'pomodoro_timer',
    'Virtual3D': 'virtual_3d',
    'GameMatching': 'game_matching',
    'GameWordSearch': 'game_word_search',
    'GameTrueFalse': 'game_true_false',
    'GameSentenceScramble': 'game_sentence_scramble',
    'GraduationAnnouncementAdmin': 'graduation_announcement_admin',
    'StudentReport': 'student_report',
    'SchoolChat': 'school_chat',
    'StudentReportStandalone': 'student_report_standalone',
    'ViolationDashboard': 'violation_dashboard',
    'StudentPositivePoints': 'student_positive_points',
    'KahootAdmin': 'kahoot_admin',
    'KahootPlay': 'kahoot_play',
    'UKSOrganization': 'uks_organization',
    'TeacherSupervision': 'teacher_supervision',
    'LearningMonitoring': 'learning_monitoring',
    'TeacherPerformanceAssessment': 'teacher_performance_assessment',
    'TeacherEvaluation': 'teacher_evaluation',
    'RKAS': 'rkas',
    'SimKimiaVirtual': 'sim_kimia_virtual',
    'SimTataSurya': 'sim_tata_surya',
    'SimGerhana': 'sim_gerhana',
    'SimSejarahIndonesia': 'sim_sejarah_indonesia',
    'BukuLegerNilai': 'buku_leger_nilai',
    'BukuIndukSiswa': 'buku_induk_siswa',
    'BukuKlapper': 'buku_klapper',
    'BukuTamu': 'buku_tamu',
    'BukuKunjunganSiswa': 'buku_kunjungan_siswa',
    'ArsipIjazah': 'arsip_ijazah',
    'BukuAgendaSurat': 'buku_agenda_surat',
    'BukuNotulenRapat': 'buku_notulen_rapat',
    'BukuInventarisKelas': 'buku_inventaris_kelas',
    'BukuDaftarHadir': 'buku_daftar_hadir',
    'BukuCatatanBK': 'buku_catatan_bk',
    'BukuPiketGuru': 'buku_piket_guru',
    'BukuSupervisiKelas': 'buku_supervisi_kelas',
    'BukuMutasiGuru': 'buku_mutasi_guru',
    'BukuKasUmum': 'buku_kas_umum',
    'FinanceDocument': 'finance_document',
    'Tahfidz': 'tahfidz',
    'BukuDataAset': 'buku_data_aset',
    'BukuIndukGuru': 'buku_induk_guru',
    'DocumentManager': 'document_manager',
    'KartuInventarisBarang': 'kartu_inventaris_barang',
    'PhotoGallery': 'photo_gallery',
    'LJK': 'ljk',
    'BukuAlumni': 'buku_alumni',
    'LibraryLabelPrint': 'library_label_print',
    'KatrolNilai': 'katrol_nilai',
    'ArsipRapor': 'arsip_rapor',
    'StudentSpecialNotes': 'student_special_notes',
    'KenaikanKelas': 'kenaikan_kelas',
    'ProsesKelulusan': 'proses_kelulusan',
    'Scholarship': 'scholarship',
    'MarqueeSettingsPage': 'marquee_settings',
    'BelSekolah': 'bel_sekolah',
    'QueueDashboard': 'queue_dashboard',
    'TakeNumber': 'take_number',
    'ServiceManager': 'service_manager',
    'CounterManager': 'counter_manager',
    'OfficerPanel': 'officer_panel',
    'DisplayBoard': 'display_board',
    'SoundSettings': 'sound_settings',
    'AccreditationInstrument': 'accreditation_instrument',
    'AccreditationEvidence': 'accreditation_evidence',
    'AccreditationScore': 'accreditation_score',
    'AccreditationStatus': 'accreditation_status',
    'DataArchive': 'data_archive',
    'PKLPlacement': 'pkl_placement',
    'PKLJournal': 'pkl_journal',
    'PKLAssessment': 'pkl_assessment',
    'PKLReport': 'pkl_report',
    'BookRequestAdmin': 'book_request_admin',
    'LibraryVisitorBook': 'library_visitor_book',
    'DigitalBookLibrary': 'digital_book_library',
    'BOPAnalysis': 'bop_analysis',
    'PsychologyTestAdmin': 'psychology_test_admin',
    'IQTestAdmin': 'iq_test_admin',
    'KomiteData': 'komite_data',
    'KomiteStruktur': 'komite_struktur',
    'KomiteProgram': 'komite_program',
    'KomiteRapat': 'komite_rapat',
    'Pengaduan': 'pengaduan',
    'PrincipalAgenda': 'principal_agenda',
    'LogHistori': 'log_histori',
    'CetakAkunGuru': 'cetak_akun_guru',
    'RfidFingerprintAttendance': 'rfid_fingerprint_attendance',
    'CRUDSettings': 'crud_settings',
    'PageLockSettings': 'page_lock_settings',
    'PagePasswordProtection': 'page_password_protection',
    'PasswordSettings': 'password_settings',
    'AppNameSettings': 'app_name_settings',
    'ThemeSettings': 'theme_settings',
    'HalamanMasukBg': 'halaman_masuk_bg',
    'MarqueeSettingsPage': 'marquee_settings',
    'FullscreenBanner': 'fullscreen_banner',
    'LockSchoolType': 'lock_school_type',
    'TeacherMenuAccess': 'teacher_menu_access',
    'StudentMenuSettings': 'student_menu_settings',
    'LoginMenuSettings': 'login_menu_settings',
    'WhatsAppGatewaySettings': 'whatsapp_gateway_settings',
    'RfidMachineSettings': 'rfid_machine_settings',
    'JobPositionSettings': 'job_position_settings',
    'PurgeInactiveStudents': 'purge_inactive_students',
    'PurgeInactiveTeachers': 'purge_inactive_teachers',
    'BannerManager': 'banner_manager',
    'DDCClassification': 'ddc_classification',
    'Regions': 'regions',
    'TeachingJournal': 'teaching_journal',
    'SuratKeteranganAktif': 'surat_keterangan_aktif',
    'TournamentLiveHost': 'tournament_live_host',
    'TournamentLivePlay': 'tournament_live_play',
    'StudentExamCard': 'student_exam_card',
    'StudentBookRequest': 'student_book_request',
    'StudentPengaduan': 'student_pengaduan',
    'StudentOnlineAttendance': 'student_online_attendance',
    'StudentVideoConference': 'student_video_conference',
    'SchoolChatPublic': 'school_chat_public',
    'GraduationAnnouncementPublic': 'graduation_announcement_public',
    'MPLSJadwal': 'mpls_jadwal',
    'MPLSMateri': 'mpls_materi',
    'MPLSKehadiran': 'mpls_kehadiran',
    'MPLSEvaluasi': 'mpls_evaluasi',
    'PsychologyTestTake': 'psychology_test_take',
    'IQTestTake': 'iq_test_take',
    'SupervisiDashboard': 'supervisi_dashboard',
    'SupervisiGuru': 'supervisi_guru',
    'ObservasiSejawat': 'observasi_sejawat',
    'SupervisiJadwal': 'supervisi_jadwal',
    'SupervisiHasil': 'supervisi_hasil',
    'SupervisiTindakLanjut': 'supervisi_tindak_lanjut',
    'SupervisiLaporan': 'supervisi_laporan',
    'SupervisiPengaturan': 'supervisi_pengaturan',
  };

const STORAGE_KEY = 'app_identity';
const THEME_STORAGE_KEY = 'app_sidebar_theme';

const THEME_CSS = {
  blue: 'from-blue-900 via-blue-800 to-slate-900',
  emerald: 'from-emerald-900 via-emerald-800 to-teal-900',
  purple: 'from-purple-900 via-purple-800 to-indigo-900',
  rose: 'from-rose-900 via-rose-800 to-pink-900',
  amber: 'from-amber-900 via-amber-800 to-orange-900',
  cyan: 'from-cyan-900 via-cyan-800 to-sky-900',
  slate: 'from-slate-900 via-slate-800 to-gray-900',
  red: 'from-red-900 via-red-800 to-rose-900',
  teal: 'from-teal-900 via-teal-800 to-cyan-900',
  indigo: 'from-indigo-900 via-indigo-800 to-violet-900',
  orange: 'from-orange-900 via-orange-800 to-amber-900',
  lime: 'from-lime-900 via-lime-800 to-green-900',
};

// CSS variables per tema: [border hsl, ring hsl, accent hsl, accent-foreground hsl]
const THEME_VARS = {
  blue:    { border: '214 32% 82%', ring: '217 91% 60%', accent: '214 100% 93%', accentFg: '217 91% 30%' },
  emerald: { border: '152 40% 78%', ring: '160 84% 39%', accent: '152 76% 90%', accentFg: '160 84% 20%' },
  purple:  { border: '270 40% 80%', ring: '270 91% 65%', accent: '270 100% 93%', accentFg: '270 91% 30%' },
  rose:    { border: '340 40% 80%', ring: '340 82% 52%', accent: '340 100% 93%', accentFg: '340 82% 30%' },
  amber:   { border: '38 60% 78%',  ring: '38 92% 50%',  accent: '38 100% 91%',  accentFg: '38 92% 25%'  },
  cyan:    { border: '187 52% 78%', ring: '187 85% 43%', accent: '187 96% 88%',  accentFg: '187 85% 22%' },
  slate:   { border: '215 20% 78%', ring: '215 25% 45%', accent: '215 30% 90%',  accentFg: '215 25% 25%' },
  red:     { border: '0 50% 80%',   ring: '0 84% 60%',   accent: '0 100% 93%',   accentFg: '0 84% 30%'   },
  teal:    { border: '174 40% 78%', ring: '174 84% 32%', accent: '174 76% 88%',  accentFg: '174 84% 18%' },
  indigo:  { border: '243 40% 80%', ring: '243 75% 59%', accent: '243 100% 93%', accentFg: '243 75% 30%' },
  orange:  { border: '25 60% 78%',  ring: '25 95% 53%',  accent: '25 100% 91%',  accentFg: '25 95% 27%'  },
  lime:    { border: '84 50% 76%',  ring: '84 81% 44%',  accent: '84 90% 88%',   accentFg: '84 81% 22%'  },
};

const PAGE_CSS = {
  blue: 'from-blue-100 via-slate-100 to-blue-200',
  emerald: 'from-emerald-100 via-teal-100 to-green-200',
  purple: 'from-purple-100 via-indigo-100 to-violet-200',
  rose: 'from-rose-100 via-pink-100 to-red-200',
  amber: 'from-amber-100 via-orange-100 to-yellow-200',
  cyan: 'from-cyan-100 via-sky-100 to-blue-200',
  slate: 'from-slate-100 via-gray-100 to-zinc-200',
  red: 'from-red-100 via-rose-100 to-orange-200',
  teal: 'from-teal-100 via-cyan-100 to-emerald-200',
  indigo: 'from-indigo-100 via-violet-100 to-purple-200',
  orange: 'from-orange-100 via-amber-100 to-yellow-200',
  lime: 'from-lime-100 via-green-100 to-emerald-200',
};

const WARNA_KELAS = ['text-red-400','text-orange-400','text-yellow-300','text-green-400','text-cyan-400','text-blue-400','text-purple-400','text-pink-400'];

function AppNameDisplay({ settings }) {
  const name = settings?.app_name || 'E-DIAJAR 2026';
  const anim = settings?.app_name_animation || 'static';
  const letters = name.split('');

  const colorSpans = letters.map((h, i) => (
    <span key={i} className={WARNA_KELAS[i % WARNA_KELAS.length]}>{h}</span>
  ));

  if (anim === 'bounce') {
    return (
      <h1 className="font-bold text-lg leading-tight tracking-wide">
        {letters.map((h, i) => (
          <span
            key={i}
            className={WARNA_KELAS[i % WARNA_KELAS.length]}
            style={{ animation: `bounceAnim 0.6s ${i * 0.08}s infinite`, display: 'inline-block' }}
          >{h}</span>
        ))}
        <style>{`@keyframes bounceAnim{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}`}</style>
      </h1>
    );
  }

  if (anim === 'rainbow') {
    return (
      <h1 className="font-bold text-lg leading-tight tracking-wide"
        style={{
          animation: 'rainbowAnim 3s linear infinite',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundSize: '200% 100%',
          backgroundImage: 'linear-gradient(90deg, #f87171, #fb923c, #facc15, #4ade80, #22d3ee, #818cf8, #c084fc, #f87171)',
        }}
      >
        {name}
        <style>{`@keyframes rainbowAnim{0%{background-position:0% 50%}100%{background-position:200% 50%}}`}</style>
      </h1>
    );
  }

  if (anim === 'wave') {
    return (
      <h1 className="font-bold text-lg leading-tight tracking-wide">
        {letters.map((h, i) => (
          <span
            key={i}
            className={WARNA_KELAS[i % WARNA_KELAS.length]}
            style={{ animation: `waveAnim 1.2s ${i * 0.1}s ease-in-out infinite`, display: 'inline-block' }}
          >{h}</span>
        ))}
        <style>{`@keyframes waveAnim{0%,100%{transform:translateY(0) scale(1)}25%{transform:translateY(-12px) scale(1.1)}50%{transform:translateY(0) scale(.9)}75%{transform:translateY(6px) scale(1.05)}}`}</style>
      </h1>
    );
  }

  if (anim === 'glitch') {
    return (
      <h1 className="font-bold text-lg leading-tight tracking-wide"
        style={{ animation: 'glitchAnim 2s infinite' }}
      >
        {colorSpans}
        <style>{`@keyframes glitchAnim{0%,100%{transform:translate(0)}20%{transform:translate(-2px,1px)}40%{transform:translate(2px,-1px)}60%{transform:translate(-1px,1px)}80%{transform:translate(1px,-1px)}}`}</style>
      </h1>
    );
  }

  // static
  return (
    <h1 className="font-bold text-lg leading-tight tracking-wide">
      {colorSpans}
    </h1>
  );
}

export default function Layout({ children, currentPageName }) {
  const navigate = useNavigate();
  useRequireLogin(currentPageName);
  const { schoolWord, osisWord, rkasWord, uksWord, teacherWord, studentWord, classWord, kesiswaanWord } = useSchoolType();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openMenus, setOpenMenus] = useState({});
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [moduleSearch, setModuleSearch] = useState('');
  const searchInputRef = useRef(null);
  const [unlockedPage, setUnlockedPage] = useState(null);
  const [enteredPassword, setEnteredPassword] = useState('');
  const [showTeacherQR, setShowTeacherQR] = useState(false);
  const [sidebarTheme, setSidebarTheme] = useState(() => localStorage.getItem(THEME_STORAGE_KEY) || 'blue');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchInputRef.current) {
        setModuleSearch('');
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleThemeChange = () => setSidebarTheme(localStorage.getItem(THEME_STORAGE_KEY) || 'blue');
    window.addEventListener('themechange', handleThemeChange);
    return () => window.removeEventListener('themechange', handleThemeChange);
  }, []);

  // Terapkan CSS variables tema ke root element agar border/accent kartu ikut berubah
  useEffect(() => {
    const vars = THEME_VARS[sidebarTheme] || THEME_VARS.blue;
    const root = document.documentElement;
    root.style.setProperty('--border', vars.border);
    root.style.setProperty('--ring', vars.ring);
    root.style.setProperty('--accent', vars.accent);
    root.style.setProperty('--accent-foreground', vars.accentFg);
    root.style.setProperty('--input', vars.border);
  }, [sidebarTheme]);

  // Ambil identitas guru yang login
  const teacherIdentity = (() => {
    try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : null; } catch { return null; }
  })();
  const isTeacherLogin = teacherIdentity?.type === 'Guru';

  // Fetch data guru jika login sebagai guru
  const { data: teacherData } = useQuery({
    queryKey: ['teacherMenuAccess', teacherIdentity?.id],
    queryFn: () => base44.entities.Teacher.filter({ id: teacherIdentity.id }),
    enabled: !!teacherIdentity?.id && isTeacherLogin,
    staleTime: 30000,
  });

  // Parse allowed_menu_pages guru yang login
  const allowedPages = (() => {
    if (!isTeacherLogin) return null; // null = tidak difilter (admin)
    const t = teacherData?.[0];
    if (!t) return null;
    // Jika guru ini is_admin, tampilkan semua menu
    if (t.is_admin) return null;
    try {
      const arr = JSON.parse(t.allowed_menu_pages || '[]');
      return arr.length > 0 ? arr : null; // null = semua menu tampil
    } catch { return null; }
  })();

  // Filter menu berdasarkan allowedPages
  const filterMenuItems = (items) => {
    if (!allowedPages) return items;
    return items.reduce((acc, item) => {
      if (item.isParent) {
        // Pertahankan judul kelompok hanya jika ada menu yang lolos filter di bawahnya
        const filteredChildren = [];
        let pendingSections = [];
        (item.children || []).forEach(c => {
          if (c.section) { pendingSections.push(c); return; }
          if (allowedPages.includes(c.page)) {
            filteredChildren.push(...pendingSections, c);
            pendingSections = [];
          } else {
            pendingSections = [];
          }
        });
        if (filteredChildren.length > 0) acc.push({ ...item, children: filteredChildren });
      } else {
        if (allowedPages.includes(item.page)) acc.push(item);
      }
      return acc;
    }, []);
  };

  // Halaman yang boleh diakses siswa (via LayoutWrapper)
  const STUDENT_ALLOWED_PAGES = [
    'PublicDigitalReport', 'PublicGradeLedger', 'PublicAnnouncements',
    'PublicLearningMaterials', 'PublicOnlineAssignments', 'PublicLearningProgress',
    'PublicDiscussionForum', 'PublicDigitalLibrary', 'PublicStudentPermission',
    'PublicPPDB', 'CBTTakeExamStandalone', 'SchoolChatPublic',
    'PublicCooperativeSales', 'StandaloneDashboard', 'VotingStandalone',
    'PublicDigitalBooks', 'PublicTataTertib', 'PublicOSIS',
    'StudentReportStandalone', 'GraduationAnnouncementPublic', 'KahootPlay',
    'PublicOnlineAttendance', 'VideoConference', 'StudentVideoConference', 'StudentOnlineAttendance',
    // Game Edukatif
    'GameMathSpeed', 'GameSciencePuzzle', 'GameHistoryTrivia', 'GameEnglishSpelling',
    'GameGrammarMaster', 'GameGeography', 'GameWordChain', 'GameGuessWord',
    'GameGeneralKnowledge', 'GameMillionaire', 'GameUlarTangga', 'GameKnowledgeAdventure',
    'GameMemoryGarden', 'GameSmartBlocks', 'GameMatching', 'GameWordSearch',
    'GameTrueFalse', 'GameSentenceScramble', 'GameReligionQuiz', 'GameQuranQuiz',
    'GameWordKing', 'TournamentLivePlay', 'PublicTournamentBracket', 'PublicSchedule', 'PublicExamSchedule',
    'StudentBookRequest',
    // MPLS / MPLM
    'MPLSJadwal', 'MPLSMateri', 'MPLSKehadiran', 'MPLSEvaluasi',
    // Tes Psikologi
    'PsychologyTestTake',
    'IQTestTake',
    'StudentPengaduan',
    // ANAK SHOLEH – 7 KAIH & LKS Digital
    'AnakSholeh', 'KAIHHabits', 'BukuKendali', 'LKSDigital', 'AnakSholehLaporan',
  ];

  const { data: settings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
  });

  // Sinkronkan tema dari database (AppSettings) ke localStorage — agar tema ikut terrestore
  useEffect(() => {
    if (settings?.sidebar_theme) {
      const current = localStorage.getItem(THEME_STORAGE_KEY);
      if (current !== settings.sidebar_theme) {
        localStorage.setItem(THEME_STORAGE_KEY, settings.sidebar_theme);
        setSidebarTheme(settings.sidebar_theme);
      }
    }
  }, [settings?.sidebar_theme]);

  // Cek apakah pengguna adalah siswa — jika iya dan bukan halaman yang diizinkan, arahkan ke StudentDashboard
  // Juga blokir semua halaman siswa jika hide_student_menu_globally aktif
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const identity = saved ? JSON.parse(saved) : null;
      if (identity && identity.type === 'Siswa') {
        if (!STUDENT_ALLOWED_PAGES.includes(currentPageName)) {
          navigate('/StudentDashboard', { replace: true });
          return;
        }
        if (settings?.hide_student_menu_globally) {
          navigate('/StudentDashboard', { replace: true });
        }
      }
    } catch { /* abaikan */ }
  }, [currentPageName, settings?.hide_student_menu_globally]);

  // Jika "Sembunyikan semua menu login" aktif, keluarkan semua guru yang sedang login
  // (kecuali admin backdoor) dan kembalikan ke halaman FakeLogin
  useEffect(() => {
    if (!settings?.hide_all_login_menus) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const identity = saved ? JSON.parse(saved) : null;
      if (!identity) return;
      if (identity.isAdmin === true) return; // admin backdoor tetap boleh akses
      if (identity.type === 'Guru') {
        localStorage.removeItem(STORAGE_KEY);
        navigate('/FakeLogin', { replace: true });
      }
    } catch { /* abaikan */ }
  }, [currentPageName, settings?.hide_all_login_menus, navigate]);

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const isMadrasah = schoolProfile?.jenis_sekolah === 'Madrasah';
  const isSMK = schoolProfile?.jenjang === 'SMK';
  const isPKBM = schoolProfile?.jenis_sekolah === 'PKBM';
  const enableWilayah = isPKBM && schoolProfile?.enable_wilayah === true;

  // Cek apakah pengguna adalah superadmin (admin backdoor atau guru dengan is_admin)
  const isSuperAdmin = teacherIdentity?.isAdmin === true || teacherData?.[0]?.is_admin === true;

  const formatLabel = (text) =>
    text
      .replace(/Sekolah/g, schoolWord)
      .replace(/Kesiswaan/g, kesiswaanWord)
      .replace(/\bGuru\b/g, teacherWord)
      .replace(/\bSiswa\b/g, studentWord)
      .replace(/\bKelas\b/g, classWord)
      .replace(/\bOSIS\b/g, osisWord)
      .replace(/\bRKAS\b/g, rkasWord)
      .replace(/\bUKS\b/g, uksWord);

  const visibleModuleGroups = useMemo(() => {
    const sortByAlpha = (a, b) => formatLabel(a).localeCompare(formatLabel(b), 'id', { sensitivity: 'base' });
    const sortChildrenBySection = (children) => {
      const blocks = [];
      let currentBlock = { section: null, items: [] };
      for (const child of children) {
        if (child.section) {
          if (currentBlock.section || currentBlock.items.length > 0) blocks.push(currentBlock);
          currentBlock = { section: child, items: [] };
        } else {
          currentBlock.items.push(child);
        }
      }
      if (currentBlock.section || currentBlock.items.length > 0) blocks.push(currentBlock);

      const sorted = [];
      for (const block of blocks) {
        if (block.section) sorted.push(block.section);
        sorted.push(...[...block.items].sort((a, b) => sortByAlpha(a.name, b.name)));
      }
      return sorted;
    };

    const rawGroups = buildSidebarModules({ isMadrasah, isSMK, isPKBM });
    return rawGroups
      .map((group) => {
        const filteredBySchool = group.items
          .map((item) => {
            if (item.adminOnly && !isSuperAdmin) return null;
            if ((item.pkbmOnly && !isPKBM) || (item.requiresWilayah && !enableWilayah)) return null;
            if (item.isParent && item.children) {
              const kids = item.children.filter(
                (c) =>
                  c.section ||
                  ((!c.pkbmOnly || isPKBM) &&
                    (!c.requiresWilayah || enableWilayah) &&
                    (!c.adminOnly || isSuperAdmin))
              );
              // Hapus section kosong yang tidak punya item di bawahnya
              const cleanedKids = [];
              let pendingSec = null;
              for (const k of kids) {
                if (k.section) {
                  pendingSec = k;
                } else {
                  if (pendingSec) {
                    cleanedKids.push(pendingSec);
                    pendingSec = null;
                  }
                  cleanedKids.push(k);
                }
              }
              return cleanedKids.length > 0 ? { ...item, children: cleanedKids } : null;
            }
            return item;
          })
          .filter(Boolean);

        const items = filterMenuItems(filteredBySchool)
          .map((item) =>
            item.isParent && item.children
              ? { ...item, children: sortChildrenBySection(item.children) }
              : item
          )
          .sort((a, b) => sortByAlpha(a.name, b.name));

        return items.length > 0 ? { ...group, items } : null;
      })
      .filter(Boolean)
      .sort((a, b) => sortByAlpha(a.label, b.label));
  }, [isMadrasah, isSMK, isPKBM, enableWilayah, isSuperAdmin, allowedPages, schoolWord, kesiswaanWord, teacherWord, studentWord, classWord, osisWord, rkasWord, uksWord]);

  const showHomeButton = !allowedPages || allowedPages.includes(HOME_MENU_ITEM.page);

  // Auto-buka sub-menu yang berisi halaman aktif saat berpindah halaman
  useEffect(() => {
    for (const group of visibleModuleGroups) {
      for (const item of group.items) {
        if (item.isParent && item.children?.some((c) => c.page === currentPageName)) {
          setOpenMenus((prev) => (prev[item.name] ? prev : { ...prev, [item.name]: true }));
          setCollapsedGroups((prev) => (prev[group.id] ? { ...prev, [group.id]: false } : prev));
          return;
        }
      }
    }
  }, [currentPageName, visibleModuleGroups]);

  // Hasil pencarian cepat "Lompat Modul..."
  const searchResults = useMemo(() => {
    const q = moduleSearch.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    const seen = new Set();

    if (showHomeButton) {
      const homeLabel = formatLabel(HOME_MENU_ITEM.name);
      if (homeLabel.toLowerCase().includes(q) || 'dashboard'.includes(q) || 'beranda'.includes(q)) {
        results.push({
          key: `home-${HOME_MENU_ITEM.page}`,
          name: homeLabel,
          page: HOME_MENU_ITEM.page,
          icon: HOME_MENU_ITEM.icon,
          groupLabel: 'UTAMA',
          parentName: null,
        });
        seen.add(HOME_MENU_ITEM.page);
      }
    }

    for (const group of visibleModuleGroups) {
      const groupName = formatLabel(group.label);
      for (const item of group.items) {
        const itemLabel = formatLabel(item.name);
        if (item.isParent && item.children) {
          for (const child of item.children) {
            if (child.section) continue;
            const childLabel = formatLabel(child.name);
            const hay = `${childLabel} ${itemLabel} ${groupName} ${child.page}`.toLowerCase();
            if (hay.includes(q) && !seen.has(child.page)) {
              results.push({
                key: `${group.id}-${item.name}-${child.page}`,
                name: childLabel,
                page: child.page,
                icon: child.icon,
                groupLabel: groupName,
                parentName: itemLabel,
              });
              seen.add(child.page);
            }
          }
        } else if (item.page) {
          const hay = `${itemLabel} ${groupName} ${item.page}`.toLowerCase();
          if (hay.includes(q) && !seen.has(item.page)) {
            results.push({
              key: `${group.id}-${item.page}`,
              name: itemLabel,
              page: item.page,
              icon: item.icon,
              groupLabel: groupName,
              parentName: null,
            });
            seen.add(item.page);
          }
        }
      }
    }
    return results.slice(0, 30);
  }, [moduleSearch, visibleModuleGroups, showHomeButton, schoolWord, kesiswaanWord, teacherWord, studentWord, classWord, osisWord, rkasWord, uksWord]);

  const primaryLogoUrl = schoolProfile?.logo_utama === 'kanan' ? schoolProfile?.logo_kanan_url : schoolProfile?.logo_url;

  const toggleGroup = (groupId) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const toggleMenu = (menuName) => {
    setOpenMenus((prev) => ({
      ...prev,
      [menuName]: !prev[menuName],
    }));
  };

  const publicPages = ['PublicAnnouncements', 'PublicLearningMaterials', 'PublicOnlineAssignments', 
                       'PublicLearningProgress', 'PublicDiscussionForum', 'PublicDigitalLibrary', 
                       'StandaloneBarcodeAttendance', 'PublicPPDB', 'PublicStudentPermission', 'CBTTakeExamStandalone',
                       'GraduationAnnouncementPublic', 'KahootPlay'];
  
  // Halaman standalone tanpa sidebar tapi tetap kena proteksi password
  const noSidebarPages = ['StudentReportStandalone'];
  
  // Halaman dengan proteksi internal sendiri (jangan proteksi di Layout)
  const selfProtectedPages = ['LJK'];
  
  const isPublicPage = publicPages.includes(currentPageName) || 
                       currentPageName === 'PublicGradeLedger' ||
                       currentPageName === 'PublicDigitalReport';

  const isStandalonePage = currentPageName === 'PublicCooperativeSales' || 
                           currentPageName === 'StandaloneDashboard' || 
                           currentPageName === 'VotingStandalone';

  const isNoSidebarPage = noSidebarPages.includes(currentPageName);

  const currentPageKey = pageKeyMap[currentPageName];
  const isCurrentPageProtected = !selfProtectedPages.includes(currentPageName) && settings?.page_settings?.[currentPageKey]?.password_protected;

  useEffect(() => {
    setUnlockedPage(null);
    setEnteredPassword('');
  }, [currentPageName, isCurrentPageProtected]);

  const handlePasswordSubmit = () => {
    const pagePassword = settings?.page_passwords?.[currentPageKey];
    // Gunakan password individual hanya jika ada, jika tidak fallback ke password global
    const correctPassword = pagePassword || settings?.password;

    // Cek apakah yang login adalah admin backdoor
    let isAdminBackdoor = false;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const identity = saved ? JSON.parse(saved) : null;
      isAdminBackdoor = identity?.isAdmin === true;
    } catch { /* abaikan */ }

    const adminBackdoorPassword = settings?.admin_backdoor_password || 'BISMILLAH83';
    const isAdminOverride = isAdminBackdoor && enteredPassword === adminBackdoorPassword;

    if (enteredPassword === correctPassword || isAdminOverride) {
      setUnlockedPage(currentPageName);
      setEnteredPassword('');
    } else {
      setEnteredPassword('');
      toast.error('Password salah');
    }
  };

  // Cek apakah yang login adalah siswa
  const isStudentLogin = (() => {
    try { const s = localStorage.getItem(STORAGE_KEY); const id = s ? JSON.parse(s) : null; return id?.type === 'Siswa'; } catch { return false; }
  })();

  const showPasswordPrompt = isCurrentPageProtected && unlockedPage !== currentPageName;
  const isHideSidebar = isPublicPage || isStandalonePage || isNoSidebarPage || isStudentLogin;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Teacher QR Modal - rendered at page level */}
      {showTeacherQR && (() => {
        let id = null;
        try { const s = localStorage.getItem('app_identity'); id = s ? JSON.parse(s) : null; } catch {}
        if (!id || id.type !== 'Guru') return null;
        const qrValue = `GURU-${id.id}`;
        return (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4" onClick={() => setShowTeacherQR(false)}>
            <div className="bg-[#1f2c34] rounded-3xl p-6 w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-white font-bold text-base">{id.name}</p>
                  <p className="text-blue-300 text-sm">{teacherWord}</p>
                </div>
                <button onClick={() => setShowTeacherQR(false)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-white rounded-2xl p-5 flex items-center justify-center mb-4">
                <QRCodeSVG value={qrValue} size={260} level="H" includeMargin={false} />
              </div>
              <p className="text-center text-white/50 text-xs mt-2">Tunjukkan QR ini saat absensi</p>
            </div>
          </div>
        );
      })()}
      {/* Mobile Header */}
      {!isHideSidebar && (
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-blue-900 text-white px-4 py-3 flex items-center justify-between shadow-lg">
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center overflow-hidden bg-white/20">
            {primaryLogoUrl ? (
              <img src={primaryLogoUrl} alt="Logo Sekolah" className="w-full h-full object-contain" />
            ) : (
              <GraduationCap className="w-5 h-5" />
            )}
          </div>
          <span className="font-bold text-sm">{schoolProfile?.nama_sekolah || 'E-DIAJAR 2026'}</span>
        </div>
      </div>
      )}

      {/* Overlay */}
      {!isHideSidebar && sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      {!isHideSidebar && (
      <aside className={cn(
        `fixed top-0 left-0 h-full w-72 bg-gradient-to-br ${THEME_CSS[sidebarTheme] || THEME_CSS.blue} text-white z-50 transform transition-transform duration-300 ease-in-out shadow-2xl flex flex-col`,
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Logo */}
        <div className="p-6 border-b border-white/10 bg-white/5 backdrop-blur-sm flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center backdrop-blur-sm shadow-lg overflow-hidden bg-white/20">
              {primaryLogoUrl ? (
                <img src={primaryLogoUrl} alt="Logo Sekolah" className="w-full h-full object-contain" />
              ) : (
                <GraduationCap className="w-7 h-7" />
              )}
            </div>
            <div>
              <AppNameDisplay settings={settings} />
              <p className="text-blue-100 text-sm font-bold">{schoolProfile?.nama_sekolah || 'E-DIAJAR 2026'}</p>
            </div>
          </div>
        </div>

        {/* Search & Quick Jump (Ctrl K) */}
        <div className="px-3.5 pt-3.5 pb-2 flex-shrink-0 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={moduleSearch}
              onChange={(e) => setModuleSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchResults.length > 0) {
                  navigate(createPageUrl(searchResults[0].page));
                  setModuleSearch('');
                  setSidebarOpen(false);
                }
              }}
              placeholder="Lompat Modul..."
              className="w-full pl-9 pr-14 py-2 text-xs font-medium rounded-xl bg-black/25 border border-white/10 text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-blue-400/60 focus:border-blue-400/50 transition-all"
            />
            {moduleSearch ? (
              <button
                type="button"
                onClick={() => setModuleSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white p-0.5"
                title="Bersihkan pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-semibold text-white/55 bg-white/10 border border-white/10 rounded-md pointer-events-none">
                Ctrl K
              </span>
            )}
          </div>

          {/* Primary Top Button: Beranda Peran */}
          {showHomeButton && !moduleSearch.trim() && (
            <Link
              to={createPageUrl(HOME_MENU_ITEM.page)}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 group",
                currentPageName === HOME_MENU_ITEM.page
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-950/40 font-semibold"
                  : "bg-white/10 text-blue-50 hover:bg-blue-600/80 hover:text-white font-semibold"
              )}
            >
              <HOME_MENU_ITEM.icon className="w-[18px] h-[18px] flex-shrink-0" />
              <span className="text-sm">{formatLabel(HOME_MENU_ITEM.name)}</span>
            </Link>
          )}
        </div>

        {/* Navigation */}
        <nav className="px-3.5 pb-4 pt-1 overflow-y-auto flex-1 min-h-0">
          {moduleSearch.trim() ? (
            <div className="space-y-1">
              <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white/45">
                Hasil Pencarian ({searchResults.length})
              </p>
              {searchResults.length === 0 ? (
                <p className="px-3 py-6 text-center text-xs text-white/50">
                  Modul atau menu tidak ditemukan.
                </p>
              ) : (
                searchResults.map((res) => {
                  const isActive = currentPageName === res.page;
                  return (
                    <Link
                      key={res.key}
                      to={createPageUrl(res.page)}
                      onClick={() => {
                        setModuleSearch('');
                        setSidebarOpen(false);
                      }}
                      className={cn(
                        "flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all",
                        isActive
                          ? "bg-white text-blue-900 shadow-md font-semibold"
                          : "text-blue-100 hover:bg-white/10"
                      )}
                    >
                      <res.icon className={cn("w-4 h-4 flex-shrink-0", isActive ? "text-blue-600" : "text-white/70")} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate">{res.name}</p>
                        <p className={cn("text-[10px] truncate", isActive ? "text-blue-700/75" : "text-white/45")}>
                          {res.parentName ? `${res.groupLabel} · ${res.parentName}` : res.groupLabel}
                        </p>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {visibleModuleGroups.map((group) => {
                const isCollapsed = !!collapsedGroups[group.id];
                return (
                  <div key={group.id} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className="flex items-center justify-between w-full px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white/50 hover:text-white/85 transition-colors"
                    >
                      <span className="truncate">{formatLabel(group.label)}</span>
                      <ChevronDown
                        className={cn(
                          "w-3.5 h-3.5 flex-shrink-0 transition-transform duration-200",
                          isCollapsed && "-rotate-90"
                        )}
                      />
                    </button>

                    {!isCollapsed && (
                      <ul className="space-y-0.5">
                        {group.items.map((item) => {
                          if (item.isParent) {
                            const isOpen = !!openMenus[item.name];
                            const hasActiveChild = item.children?.some((child) => child.page === currentPageName);

                            return (
                              <li key={`${group.id}-${item.name}`}>
                                <button
                                  type="button"
                                  onClick={() => toggleMenu(item.name)}
                                  className={cn(
                                    "flex items-center justify-between w-full px-3 py-2.5 rounded-xl transition-all duration-200 group",
                                    hasActiveChild
                                      ? "bg-white/15 text-white font-semibold"
                                      : isOpen
                                        ? "bg-white/10 text-white font-medium"
                                        : "text-blue-100/90 hover:bg-white/10 hover:text-white"
                                  )}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <item.icon className="w-[18px] h-[18px] flex-shrink-0 text-white/75 group-hover:text-white" />
                                    <span className="text-[13px] font-semibold truncate">{formatLabel(item.name)}</span>
                                  </div>
                                  <ChevronDown
                                    className={cn(
                                      "w-3.5 h-3.5 flex-shrink-0 text-white/50 transition-transform duration-200",
                                      isOpen && "rotate-180 text-white/90"
                                    )}
                                  />
                                </button>

                                {isOpen && (
                                  <ul className="mt-1 ml-3.5 pl-2.5 border-l border-white/15 space-y-0.5">
                                    {item.children.map((child) => {
                                      if (child.section) {
                                        return (
                                          <li
                                            key={`sec-${item.name}-${child.section}`}
                                            className="px-2.5 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-white/45"
                                          >
                                            {formatLabel(child.section)}
                                          </li>
                                        );
                                      }
                                      const isActive = currentPageName === child.page;
                                      return (
                                        <li key={`${item.name}-${child.page}`}>
                                          <Link
                                            to={createPageUrl(child.page)}
                                            onClick={() => setSidebarOpen(false)}
                                            className={cn(
                                              "flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition-all duration-150 group",
                                              isActive
                                                ? "bg-white text-blue-900 shadow-md font-semibold"
                                                : "text-blue-100/85 hover:bg-white/10 hover:text-white"
                                            )}
                                          >
                                            <child.icon
                                              className={cn(
                                                "w-4 h-4 flex-shrink-0 transition-transform group-hover:scale-105",
                                                isActive ? "text-blue-600" : "text-white/65"
                                              )}
                                            />
                                            <span className="text-xs font-medium truncate">{formatLabel(child.name)}</span>
                                          </Link>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}
                              </li>
                            );
                          }

                          const isActive = currentPageName === item.page;
                          return (
                            <li key={`${group.id}-${item.page}`}>
                              <Link
                                to={createPageUrl(item.page)}
                                onClick={() => setSidebarOpen(false)}
                                className={cn(
                                  "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
                                  isActive
                                    ? "bg-white text-blue-900 shadow-md font-semibold"
                                    : "text-blue-100/90 hover:bg-white/10 hover:text-white"
                                )}
                              >
                                <item.icon
                                  className={cn(
                                    "w-[18px] h-[18px] flex-shrink-0 transition-transform group-hover:scale-105",
                                    isActive ? "text-blue-600" : "text-white/75 group-hover:text-white"
                                  )}
                                />
                                <span className="text-[13px] font-semibold truncate">{formatLabel(item.name)}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </nav>

        {/* Sidebar Footer - User Profile */}
        {(() => {
          let identity = null;
          try {
            const saved = localStorage.getItem('app_identity');
            identity = saved ? JSON.parse(saved) : null;
          } catch {}
          if (!identity) return null;
          const colors = ['bg-green-600', 'bg-blue-600', 'bg-purple-600', 'bg-pink-600', 'bg-orange-500', 'bg-teal-600'];
          const avatarColor = colors[identity.name ? identity.name.charCodeAt(0) % colors.length : 0];
          return (
            <div className="p-4 border-t border-white/10 bg-white/5 backdrop-blur-sm flex-shrink-0 mt-auto">

              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full ${avatarColor} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
                  {identity.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-semibold truncate">{identity.name}</p>
                  <p className="text-blue-300 text-xs truncate">{identity.type === 'Guru' ? teacherWord : identity.type}</p>
                </div>
                {identity.type === 'Guru' && (
                  <button
                    onClick={() => setShowTeacherQR(true)}
                    title="QR Absensi Guru"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-blue-200 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={async () => {
                    try {
                      const saved = localStorage.getItem('app_identity');
                      const id = saved ? JSON.parse(saved) : null;
                      if (id?.id) await clearChatSession(id.id);
                      logActivity({ activity_type: 'logout', module: 'Logout', description: `Logout: ${id?.name || 'Unknown'}` });
                    } catch {}
                    localStorage.removeItem('app_identity');
                    window.location.href = '/FakeLogin';
                  }}
                  title="Keluar"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-blue-200 hover:text-red-400 hover:bg-white/10 transition-colors flex-shrink-0"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                </button>
              </div>
            </div>
          );
        })()}
        </aside>
      )}

        {/* Main Content */}
        <main className={cn(
          `min-h-screen bg-gradient-to-br ${PAGE_CSS[sidebarTheme] || PAGE_CSS.blue}`,
          isHideSidebar ? "pt-0" : "lg:ml-72 pt-16 lg:pt-0"
        )}>
        <MarqueeBanner />
        <div className="p-4 lg:p-8 pt-12 lg:pt-12">
          {showPasswordPrompt ? (
            <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
              <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
                    <svg className="w-8 h-8 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Halaman Terlindungi</h2>
                  <p className="text-gray-600 mt-2">Masukkan password untuk mengakses halaman ini</p>
                </div>
                <div className="space-y-4">
                  <input
                    type="password"
                    value={enteredPassword}
                    onChange={(e) => setEnteredPassword(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handlePasswordSubmit()}
                    placeholder="Masukkan password..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    autoFocus
                  />
                  <button
                    onClick={handlePasswordSubmit}
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
                  >
                    Buka Halaman
                  </button>
                </div>
              </div>
            </div>
          ) : (
            children
          )}
        </div>
        </main>
        <RoleSimulationSwitcher />
    </div>
  );
}