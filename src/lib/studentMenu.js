import {
  MessageCircle, BookOpen, ClipboardList, Library, FileText, Users, GraduationCap,
  Globe, Bell, BarChart2, BookMarked, UserCheck, CreditCard, Zap, Trophy, ClipboardCheck,
  Wallet, Home, Gamepad2, Brain, Calculator, Map, HelpCircle, Sparkles, BadgeDollarSign,
  ScrollText, Shield, Building2, Calendar, Star, Flag, Video
} from 'lucide-react';

export const STUDENT_MENU = [
  {
    category: 'Komunikasi',
    emoji: '💬',
    items: [
      { name: 'School Chat', icon: MessageCircle, color: 'from-green-400 to-emerald-500', path: '/SchoolChatPublic' },
      { name: 'Pengaduan', icon: Flag, color: 'from-orange-400 to-red-500', path: '/StudentPengaduan' },
      { name: 'Pengumuman', icon: Bell, color: 'from-blue-400 to-blue-600', path: '/PublicAnnouncements' },
    ]
  },
  {
    category: 'Anak Sholeh · 7 KAIH',
    emoji: '🌱',
    items: [
      { name: 'Dashboard 7 KAIH', icon: Sparkles, color: 'from-emerald-500 to-teal-600', path: '/AnakSholeh' },
      { name: '7 Kebiasaan', icon: Star, color: 'from-teal-500 to-cyan-600', path: '/KAIHHabits' },
      { name: 'Buku Kendali', icon: ClipboardCheck, color: 'from-amber-500 to-orange-600', path: '/BukuKendali' },
      { name: 'LKS Digital', icon: BookOpen, color: 'from-purple-500 to-fuchsia-600', path: '/LKSDigital' },
      { name: 'Progress Karakter', icon: BarChart2, color: 'from-blue-500 to-indigo-600', path: '/AnakSholehLaporan' },
    ]
  },
  {
    category: 'Pembelajaran',
    emoji: '📚',
    items: [
      { name: 'Kahoot! Live', icon: Zap, color: 'from-yellow-400 to-orange-500', path: '/KahootPlay' },
      { name: 'Bagan Turnamen', icon: Trophy, color: 'from-amber-400 to-orange-500', path: '/PublicTournamentBracket' },
      { name: 'Turnamen Edukatif', icon: Users, color: 'from-indigo-400 to-purple-500', path: '/TournamentLivePlay' },
      { name: 'Materi Pelajaran', icon: BookOpen, color: 'from-purple-400 to-pink-500', path: '/PublicLearningMaterials' },
      { name: 'Tugas Online', icon: ClipboardList, color: 'from-orange-400 to-red-500', path: '/PublicOnlineAssignments' },
      { name: 'Kehadiran Online', icon: ClipboardCheck, color: 'from-green-500 to-teal-500', path: '/StudentOnlineAttendance' },
      { name: 'Kelas Online (Video)', icon: Video, color: 'from-rose-400 to-pink-600', path: '/StudentVideoConference' },
      { name: 'Progres Belajar', icon: BarChart2, color: 'from-teal-400 to-cyan-500', path: '/PublicLearningProgress' },
      { name: 'Forum Diskusi', icon: Users, color: 'from-pink-400 to-rose-500', path: '/PublicDiscussionForum' },
      { name: 'Pustaka Digital', icon: Library, color: 'from-indigo-400 to-blue-500', path: '/PublicDigitalLibrary' },
    ]
  },
  {
    category: 'Akademik',
    emoji: '🎓',
    items: [
      { name: 'Jadwal Pelajaran', icon: BookOpen, color: 'from-blue-400 to-blue-600', path: '/PublicSchedule' },
      { name: 'Jadwal Ujian', icon: ClipboardList, color: 'from-violet-400 to-purple-600', path: '/PublicExamSchedule' },
      { name: 'Perizinan', icon: UserCheck, color: 'from-cyan-400 to-teal-500', path: '/PublicStudentPermission' },
      { name: 'Ujian CBT', icon: ClipboardList, color: 'from-emerald-400 to-green-600', path: '/CBTTakeExamStandalone' },
      { name: 'Tes Psikologi', icon: Brain, color: 'from-purple-400 to-indigo-600', path: '/PsychologyTestTake' },
      { name: 'Tes IQ', icon: Brain, color: 'from-cyan-400 to-blue-600', path: '/IQTestTake' },
      { name: 'Leger Nilai', icon: BookMarked, color: 'from-yellow-400 to-amber-500', path: '/PublicGradeLedger' },
      { name: 'Rapor Digital', icon: FileText, color: 'from-red-400 to-rose-500', path: '/PublicDigitalReport' },
    ]
  },
  {
    category: 'Game Edukatif',
    emoji: '🎮',
    items: [
      { name: 'Matematika Cepat', icon: Calculator, color: 'from-red-400 to-rose-500', path: '/GameMathSpeed' },
      { name: 'Teka-teki Sains', icon: Brain, color: 'from-blue-400 to-cyan-500', path: '/GameSciencePuzzle' },
      { name: 'Kuis Sejarah', icon: BookOpen, color: 'from-amber-400 to-orange-500', path: '/GameHistoryTrivia' },
      { name: 'Spelling Inggris', icon: FileText, color: 'from-green-400 to-emerald-500', path: '/GameEnglishSpelling' },
      { name: 'Grammar Master', icon: BookOpen, color: 'from-teal-400 to-cyan-500', path: '/GameGrammarMaster' },
      { name: 'Geografi & Bendera', icon: Map, color: 'from-indigo-400 to-blue-500', path: '/GameGeography' },
      { name: 'Rantai Kata', icon: Sparkles, color: 'from-pink-400 to-rose-500', path: '/GameWordChain' },
      { name: 'Tebak Kata', icon: HelpCircle, color: 'from-violet-400 to-purple-500', path: '/GameGuessWord' },
      { name: 'Kuis Umum', icon: HelpCircle, color: 'from-orange-400 to-amber-500', path: '/GameGeneralKnowledge' },
      { name: 'Kuis Millionaire', icon: Trophy, color: 'from-yellow-400 to-orange-400', path: '/GameMillionaire' },
      { name: 'Ular Tangga', icon: Gamepad2, color: 'from-lime-400 to-green-500', path: '/GameUlarTangga' },
      { name: 'Petualangan', icon: Map, color: 'from-cyan-400 to-blue-500', path: '/GameKnowledgeAdventure' },
      { name: 'Taman Memori', icon: Brain, color: 'from-purple-400 to-pink-500', path: '/GameMemoryGarden' },
      { name: 'Susun Balok', icon: Gamepad2, color: 'from-rose-400 to-pink-500', path: '/GameSmartBlocks' },
      { name: 'Cocokkan Gambar', icon: Sparkles, color: 'from-fuchsia-400 to-purple-500', path: '/GameMatching' },
      { name: 'Cari Kata', icon: HelpCircle, color: 'from-sky-400 to-blue-500', path: '/GameWordSearch' },
      { name: 'Benar / Salah', icon: HelpCircle, color: 'from-emerald-400 to-green-600', path: '/GameTrueFalse' },
      { name: 'Susun Kalimat', icon: FileText, color: 'from-blue-500 to-indigo-600', path: '/GameSentenceScramble' },
      { name: 'Kuis Agama', icon: BookOpen, color: 'from-amber-500 to-yellow-600', path: '/GameReligionQuiz' },
      { name: "Kuis Al-Qur'an", icon: BookOpen, color: 'from-green-500 to-teal-600', path: '/GameQuranQuiz' },
    ]
  },
  {
    category: 'Perpustakaan',
    emoji: '📖',
    items: [
      { name: 'Pinjam Buku', icon: BookOpen, color: 'from-amber-400 to-orange-500', path: '/StudentBookRequest' },
      { name: 'Buku Digital', icon: FileText, color: 'from-blue-500 to-indigo-600', path: '/PublicDigitalBooks' },
    ]
  },
  {
    category: 'MPLS / MPLM',
    emoji: '🧭',
    items: [
      { name: 'Jadwal MPLS', icon: Calendar, color: 'from-cyan-400 to-teal-500', path: '/MPLSJadwal' },
      { name: 'Materi MPLS', icon: BookOpen, color: 'from-blue-400 to-indigo-500', path: '/MPLSMateri' },
      { name: 'Kehadiran MPLS', icon: ClipboardCheck, color: 'from-green-400 to-emerald-500', path: '/MPLSKehadiran' },
      { name: 'Evaluasi MPLS', icon: Star, color: 'from-amber-400 to-orange-500', path: '/MPLSEvaluasi' },
    ]
  },
  {
    category: 'Informasi',
    emoji: '📋',
    items: [
      { name: 'Dashboard Sekolah', icon: Home, color: 'from-gray-500 to-slate-600', path: '/StandaloneDashboard' },
      { name: 'PPDB', icon: Globe, color: 'from-slate-400 to-slate-600', path: '/PublicPPDB' },
      { name: 'Voting', icon: Users, color: 'from-violet-400 to-purple-600', path: '/VotingStandalone' },
      { name: 'Laporan Kemajuan', icon: FileText, color: 'from-lime-400 to-green-500', path: '/StudentReportStandalone' },
      { name: 'Pengumuman Kelulusan', icon: GraduationCap, color: 'from-rose-400 to-red-600', path: '/GraduationAnnouncementPublic' },
      { name: 'Info PIP', icon: BadgeDollarSign, color: 'from-orange-400 to-red-500', path: null, action: 'pip' },
      { name: 'Tata Tertib', icon: ScrollText, color: 'from-red-400 to-rose-600', path: '/PublicTataTertib' },
      { name: 'Struktur OSIS', icon: Shield, color: 'from-indigo-400 to-blue-600', path: '/PublicOSIS' },
      { name: 'Struktur Kelas', icon: Building2, color: 'from-teal-400 to-cyan-600', path: 'DYNAMIC_CLASS_ORG' },
      { name: 'Piket Siswa', icon: ClipboardCheck, color: 'from-amber-400 to-yellow-600', path: 'DYNAMIC_STUDENT_DUTY' },
    ]
  },
];

export const KEUANGAN_MENU = [
  { name: 'Pembayaran', icon: CreditCard, color: 'from-emerald-400 to-green-600', action: 'payment' },
  { name: 'Tabungan', icon: Wallet, color: 'from-blue-400 to-indigo-600', action: 'savings' },
  { name: 'E-Money', icon: CreditCard, color: 'from-purple-400 to-indigo-600', action: 'emoney' },
];

export function resolveMenuPath(item, studentData) {
  if (item.path === 'DYNAMIC_CLASS_ORG') {
    return `/PublicClassOrganization?kelas_id=${studentData?.kelas_id || ''}`;
  }
  if (item.path === 'DYNAMIC_STUDENT_DUTY') {
    return `/PublicStudentDuty?kelas_id=${studentData?.kelas_id || ''}`;
  }
  return item.path;
}