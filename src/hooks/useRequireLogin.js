import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const STORAGE_KEY = 'app_identity';
const TIMESTAMP_KEY = 'app_identity_timestamp';
const MAX_INACTIVE_MS = 3 * 24 * 60 * 60 * 1000; // 3 hari

// Halaman yang boleh diakses tanpa login
const PUBLIC_PAGES = [
  'FakeLogin',
  'PublicAnnouncements', 'PublicLearningMaterials', 'PublicOnlineAssignments',
  'PublicLearningProgress', 'PublicDiscussionForum', 'PublicDigitalLibrary',
  'PublicStudentPermission', 'PublicPPDB', 'CBTTakeExamStandalone',
  'PublicGradeLedger', 'PublicDigitalReport', 'PublicCooperativeSales',
  'StandaloneDashboard', 'VotingStandalone', 'StudentReportStandalone',
  'GraduationAnnouncementPublic', 'KahootPlay', 'PublicExamSchedule',
  'PublicSchedule', 'PublicTournamentBracket', 'SchoolChatPublic',
  'PublicOnlineAttendance', 'StandaloneBarcodeAttendance', 'FullscreenBanner',
  'StudentExamCard', 'StudentVideoConference', 'StudentOnlineAttendance',
];

export default function useRequireLogin(currentPageName) {
  const navigate = useNavigate();

  useEffect(() => {
    if (PUBLIC_PAGES.includes(currentPageName)) return;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const identity = saved ? JSON.parse(saved) : null;
      if (!identity || !identity.type) {
        navigate('/FakeLogin', { replace: true });
        return;
      }
      // Cek apakah sesi sudah lebih dari 3 hari tidak diakses
      const lastActive = localStorage.getItem(TIMESTAMP_KEY);
      if (!lastActive || Date.now() - parseInt(lastActive, 10) > MAX_INACTIVE_MS) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(TIMESTAMP_KEY);
        navigate('/FakeLogin', { replace: true });
        return;
      }
      // Perbarui timestamp setiap kali halaman diakses
      localStorage.setItem(TIMESTAMP_KEY, Date.now().toString());
    } catch {
      navigate('/FakeLogin', { replace: true });
    }
  }, [currentPageName]);
}