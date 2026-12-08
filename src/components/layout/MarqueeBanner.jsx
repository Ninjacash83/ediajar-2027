import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Megaphone, Info, AlertTriangle, Star, Bell, Zap, CheckCircle, XCircle, Heart, Flame } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const ICON_MAP = { Megaphone, Info, AlertTriangle, Star, Bell, Zap, CheckCircle, XCircle, Heart, Flame };

const HIDDEN_PATHS = [
  '/StudentDashboard',
  '/FakeLogin',
  '/',
  '/PublicCooperativeSales',
  '/StandaloneDashboard',
  '/VotingStandalone',
  '/StudentReportStandalone',
  '/GraduationAnnouncementPublic',
  '/KahootPlay',
  '/PublicOnlineAttendance',
  '/PublicAnnouncements',
  '/PublicLearningMaterials',
  '/PublicOnlineAssignments',
  '/PublicLearningProgress',
  '/PublicDiscussionForum',
  '/PublicDigitalLibrary',
  '/PublicStudentPermission',
  '/PublicPPDB',
  '/PublicDigitalReport',
  '/PublicGradeLedger',
  '/CBTTakeExamStandalone',
  '/SchoolChatPublic',
  '/TournamentLivePlay',
  '/PublicTournamentBracket',
  '/PublicSchedule',
  '/PublicExamSchedule',
  '/StudentExamCard',
  '/StudentVideoConference',
  '/StudentOnlineAttendance',
  '/FullscreenBanner',
  '/StandaloneBarcodeAttendance',
];

// Cek apakah login sebagai siswa
function isStudentLogin() {
  try {
    const s = localStorage.getItem('app_identity');
    const id = s ? JSON.parse(s) : null;
    return id?.type === 'Siswa';
  } catch { return false; }
}

export default function MarqueeBanner() {
  const location = useLocation();
  const path = location.pathname;
  const hidden = HIDDEN_PATHS.includes(path) || isStudentLogin();

  const { data } = useQuery({
    queryKey: ['marqueeSettings'],
    queryFn: async () => {
      const result = await base44.entities.MarqueeSettings.list();
      return result[0] || null;
    },
    staleTime: 30000,
    enabled: !hidden,
  });

  if (hidden || !data?.is_active || !data?.text) return null;

  const IconComp = (data.icon && data.icon !== 'none') ? ICON_MAP[data.icon] : null;
  const speedClass = data.speed === 'Lambat' ? 'animate-marquee-slow' : data.speed === 'Cepat' ? 'animate-marquee-fast' : 'animate-marquee';

  const textClass = `${data.text_color || 'text-white'} ${data.font_style || ''} ${data.font_size || 'text-sm'}`;
  const separator = <span className="mx-8">•</span>;

  return (
    <div className={`fixed top-16 lg:top-0 left-0 lg:left-72 right-0 ${data.bg_color || 'bg-blue-600'} py-1.5 overflow-hidden flex items-center w-auto z-40`}>
      {IconComp && <IconComp className={`w-4 h-4 flex-shrink-0 mx-3 ${data.text_color || 'text-white'}`} />}
      <div className="overflow-hidden flex-1 relative flex">
        <div className={`flex whitespace-nowrap ${textClass} ${speedClass}`}>
          <span>{data.text}</span>
          {separator}
          <span>{data.text}</span>
          {separator}
          <span>{data.text}</span>
          {separator}
          <span>{data.text}</span>
          {separator}
        </div>
      </div>
    </div>
  );
}