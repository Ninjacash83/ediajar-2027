import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import FakeLogin from './pages/FakeLogin';
import StudentDashboard from './pages/StudentDashboard';
import PublicSchedule from './pages/PublicSchedule';
import GraduationAnnouncementAdmin from './pages/GraduationAnnouncementAdmin';
import OnlineLearningAttendance from './pages/OnlineLearningAttendance';
import PublicOnlineAttendance from './pages/PublicOnlineAttendance';
import VideoConference from './pages/VideoConference';
import StudentVideoConference from './pages/StudentVideoConference';
import StudentOnlineAttendance from './pages/StudentOnlineAttendance';
import SchoolChat from './pages/SchoolChat';
import SchoolChatPublic from './pages/SchoolChatPublic';
import TournamentManager from './pages/TournamentManager';
import TournamentLiveHost from './pages/TournamentLiveHost';
import TournamentLivePlay from './pages/TournamentLivePlay';
import PublicTournamentBracket from './pages/PublicTournamentBracket';
import GraduationAnnouncementPublic from './pages/GraduationAnnouncementPublic';
import ViolationDashboard from './pages/ViolationDashboard';
import TeachingJournal from './pages/TeachingJournal';
import StudentBehavior from './pages/StudentBehavior';
import StudentPositivePoints from './pages/StudentPositivePoints';
import BannerManager from './pages/BannerManager';
import FullscreenBanner from './pages/FullscreenBanner';
import PublicExamSchedule from './pages/PublicExamSchedule';
import TeacherSupervision from './pages/TeacherSupervision';
import LearningMonitoring from './pages/LearningMonitoring';
import TeacherPerformanceAssessment from './pages/TeacherPerformanceAssessment';
import TeacherEvaluation from './pages/TeacherEvaluation';
import UKSOrganization from './pages/UKSOrganization';
import SimKimiaVirtual from './pages/SimKimiaVirtual';
import SimTataSurya from './pages/SimTataSurya';
import SimGerhana from './pages/SimGerhana';
import ExamParticipants from './pages/ExamParticipants';
import StudentExamParticipant from './pages/StudentExamParticipant';
import SimSejarahIndonesia from './pages/SimSejarahIndonesia';
import ExamNameManagement from './pages/ExamNameManagement';
import ExamCard from './pages/ExamCard';
import RKAS from './pages/RKAS';
import StudentExamCard from './pages/StudentExamCard';
import ExamMinutes from './pages/ExamMinutes';
import ExamAttendance from './pages/ExamAttendance';
import BukuIndukSiswa from './pages/BukuIndukSiswa';
import BukuLegerNilai from './pages/BukuLegerNilai';
import BukuKlapper from './pages/BukuKlapper';
import BukuTamu from './pages/BukuTamu';
import BukuKunjunganSiswa from './pages/BukuKunjunganSiswa';
import ArsipIjazah from './pages/ArsipIjazah';
import PhotoGallery from './pages/PhotoGallery';
import LJK from './pages/LJK';
import BukuAlumni from './pages/BukuAlumni';
import LibraryLabelPrint from './pages/LibraryLabelPrint';
import DDCClassification from './pages/DDCClassification';
import KatrolNilai from './pages/KatrolNilai';
import ArsipRapor from './pages/ArsipRapor';
import TeacherMenuAccess from './pages/TeacherMenuAccess';
import StudentSpecialNotes from './pages/StudentSpecialNotes';
import KenaikanKelas from './pages/KenaikanKelas';
import ProsesKelulusan from './pages/ProsesKelulusan';
import MarqueeSettingsPage from './pages/MarqueeSettingsPage';
import StudentMenuSettings from './pages/StudentMenuSettings';
import HalamanMasukBg from './pages/HalamanMasukBg';
import StudentBookRequest from './pages/StudentBookRequest';
import BookRequestAdmin from './pages/BookRequestAdmin';
import LibraryOrganization from './pages/LibraryOrganization';
import DocumentManager from './pages/DocumentManager';
import KartuInventarisBarang from './pages/KartuInventarisBarang';
import PurgeInactiveStudents from './pages/PurgeInactiveStudents';
import PurgeInactiveTeachers from './pages/PurgeInactiveTeachers';
import DataArchive from './pages/DataArchive';
import TataTertib from './pages/TataTertib';
import OSIS from './pages/OSIS';
import ClassOrganization from './pages/ClassOrganization';
import ExtracurricularOrganization from './pages/ExtracurricularOrganization';
import StudentDuty from './pages/StudentDuty';
import PublicTataTertib from './pages/PublicTataTertib';
import PublicOSIS from './pages/PublicOSIS';
import PublicClassOrganization from './pages/PublicClassOrganization';
import PublicStudentDuty from './pages/PublicStudentDuty';
import BelSekolah from './pages/BelSekolah';
import LibraryVisitorBook from './pages/LibraryVisitorBook';
import DigitalBookLibrary from './pages/DigitalBookLibrary';
import ThemeSettings from './pages/ThemeSettings';
import PublicDigitalBooks from './pages/PublicDigitalBooks';
import CooperativeSimpanan from './pages/CooperativeSimpanan';
import PublicCantinSales from './pages/PublicCantinSales';
import JobPositionSettings from './pages/JobPositionSettings';
import CantinStock from './pages/CantinStock';
import CantinSales from './pages/CantinSales';
import CantinFinancialReport from './pages/CantinFinancialReport';
import PublicVotingResults from './pages/PublicVotingResults';
import QueueDashboard from './pages/queue/QueueDashboard';
import TakeNumber from './pages/queue/TakeNumber';
import ServiceManager from './pages/queue/ServiceManager';
import CounterManager from './pages/queue/CounterManager';
import OfficerPanel from './pages/queue/OfficerPanel';
import DisplayBoard from './pages/queue/DisplayBoard';
import PublicTakeNumber from './pages/queue/PublicTakeNumber';
import PublicOfficerPanel from './pages/queue/PublicOfficerPanel';
import PublicDisplayBoard from './pages/queue/PublicDisplayBoard';
import SoundSettings from './pages/queue/SoundSettings';
import AccreditationInstrument from './pages/AccreditationInstrument';
import AccreditationEvidence from './pages/AccreditationEvidence';
import AccreditationScore from './pages/AccreditationScore';
import AccreditationStatus from './pages/AccreditationStatus';
import PKLPlacement from './pages/PKLPlacement';
import PKLJournal from './pages/PKLJournal';
import PKLAssessment from './pages/PKLAssessment';
import PKLReport from './pages/PKLReport';
import Scholarship from './pages/Scholarship';
import FinanceDocument from './pages/FinanceDocument';
import Tahfidz from './pages/Tahfidz';
import AppNameSettings from './pages/AppNameSettings';
import EHumasProductPage from './app/e-humas/page';
import DemoSekolahPage from './app/demo-sekolah/page';
import WebsiteStudioPage from './app/dashboard/e-humas/studio/page';
import BukuTamuQRPage from './app/buku-tamu/page';
import AspirasiBertiketPage from './app/aspirasi/page';
import MadingDigitalTVPage from './app/mading/page';
import SuperadminOverviewPage from './app/superadmin/page';
import SuperadminLanggananPage from './app/superadmin/langganan/page';
import SuperadminPenggunaPage from './app/superadmin/pengguna/page';
import SuperadminKontenPage from './app/superadmin/konten/page';
import SuperadminApiPage from './app/superadmin/api/page';
import SuperadminPengaturanPage from './app/superadmin/pengaturan/page';
import SuperadminWebsitePromosiPage from './app/superadmin/website-promosi/page';
import HomePromoPage from './app/promo/HomePromoPage';
import HargaPage from './app/harga/page';
import AplikasiHpPage from './app/aplikasi-hp/page';
import ArtikelPage from './app/artikel/page';
import VideoPage from './app/video/page';
import TentangPage from './app/tentang/page';
import MasukPortalPage from './app/masuk/page';
import LoginMenuSettings from './pages/LoginMenuSettings';
import Regions from './pages/Regions';
import MPLSJadwal from './pages/MPLSJadwal';
import MPLSMateri from './pages/MPLSMateri';
import MPLSKehadiran from './pages/MPLSKehadiran';
import MPLSEvaluasi from './pages/MPLSEvaluasi';
import BOPAnalysis from './pages/BOPAnalysis';
import LockSchoolType from './pages/LockSchoolType';
import PsychologyTestAdmin from './pages/PsychologyTestAdmin';
import PsychologyTestTake from './pages/PsychologyTestTake';
import IQTestAdmin from './pages/IQTestAdmin';
import IQTestTake from './pages/IQTestTake';
import KomiteData from './pages/KomiteData';
import KomiteStruktur from './pages/KomiteStruktur';
import KomiteProgram from './pages/KomiteProgram';
import KomiteRapat from './pages/KomiteRapat';
import Pengaduan from './pages/Pengaduan';
import StudentPengaduan from './pages/StudentPengaduan';
import PrincipalAgenda from './pages/PrincipalAgenda';
import LogHistori from './pages/LogHistori';
import CetakAkunGuru from './pages/CetakAkunGuru';
import RfidMachineSettings from './pages/RfidMachineSettings';
import RfidFingerprintAttendance from './pages/RfidFingerprintAttendance';
import WhatsAppGatewaySettings from './pages/WhatsAppGatewaySettings';
import CBTMonitor from './pages/CBTMonitor';
import KisiKisiSoal from './pages/KisiKisiSoal';
import AnalisisButirSoal from './pages/AnalisisButirSoal';
import CBT2Dashboard from './pages/CBT2Dashboard';
import BankSoal2 from './pages/BankSoal2';
import SoalCreatorStudio from './pages/SoalCreatorStudio';
import SupervisiDashboard from './pages/SupervisiDashboard';
import SupervisiGuru from './pages/SupervisiGuru';
import ObservasiSejawat from './pages/ObservasiSejawat';
import SupervisiJadwal from './pages/SupervisiJadwal';
import SupervisiHasil from './pages/SupervisiHasil';
import SupervisiTindakLanjut from './pages/SupervisiTindakLanjut';
import SupervisiLaporan from './pages/SupervisiLaporan';
import SupervisiPengaturan from './pages/SupervisiPengaturan';
import SuratKeteranganAktif from './pages/SuratKeteranganAktif';
import ExamScheduleDetail from './pages/ExamScheduleDetail';
import OAuthConsent from './pages/OAuthConsent';
import AnakSholeh from './pages/AnakSholeh';
import KAIHHabits from './pages/KAIHHabits';
import BukuKendali from './pages/BukuKendali';
import LKSDigital from './pages/LKSDigital';
import AnakSholehLaporan from './pages/AnakSholehLaporan';
import KAIHMaster from './pages/KAIHMaster';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import StudentBackButton from '@/components/student/StudentBackButton';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <>
    <StudentBackButton global />
    <Routes>
      <Route path="/" element={<HomePromoPage />} />
      <Route path="/harga" element={<HargaPage />} />
      <Route path="/aplikasi-hp" element={<AplikasiHpPage />} />
      <Route path="/artikel" element={<ArtikelPage />} />
      <Route path="/video" element={<VideoPage />} />
      <Route path="/tentang" element={<TentangPage />} />
      <Route path="/masuk" element={<MasukPortalPage />} />
      <Route path="/FakeLogin" element={<FakeLogin />} />
      <Route path="/StudentDashboard" element={<StudentDashboard />} />
      <Route path="/AppDashboard" element={
        <LayoutWrapper currentPageName={mainPageKey}>
          <MainPage />
        </LayoutWrapper>
      } />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <LayoutWrapper currentPageName={path}>
              <Page />
            </LayoutWrapper>
          }
        />
      ))}
      <Route path="/GraduationAnnouncementAdmin" element={
        <LayoutWrapper currentPageName="GraduationAnnouncementAdmin">
          <GraduationAnnouncementAdmin />
        </LayoutWrapper>
      } />
      <Route path="/GraduationAnnouncementPublic" element={<GraduationAnnouncementPublic />} />
      <Route path="/OnlineLearningAttendance" element={
        <LayoutWrapper currentPageName="OnlineLearningAttendance">
          <OnlineLearningAttendance />
        </LayoutWrapper>
      } />
      <Route path="/PublicOnlineAttendance" element={<PublicOnlineAttendance />} />
      <Route path="/VideoConference" element={
        <LayoutWrapper currentPageName="VideoConference">
          <VideoConference />
        </LayoutWrapper>
      } />
      <Route path="/StudentVideoConference" element={<StudentVideoConference />} />
      <Route path="/StudentOnlineAttendance" element={<StudentOnlineAttendance />} />
      <Route path="/ViolationDashboard" element={
        <LayoutWrapper currentPageName="ViolationDashboard">
          <ViolationDashboard />
        </LayoutWrapper>
      } />
      <Route path="/StudentPositivePoints" element={
        <LayoutWrapper currentPageName="StudentPositivePoints">
          <StudentPositivePoints />
        </LayoutWrapper>
      } />
      <Route path="/SchoolChat" element={
        <LayoutWrapper currentPageName="SchoolChat">
          <SchoolChat />
        </LayoutWrapper>
      } />
      <Route path="/SchoolChatPublic" element={<SchoolChatPublic />} />
      <Route path="/StudentBehavior" element={
        <LayoutWrapper currentPageName="StudentBehavior">
          <StudentBehavior />
        </LayoutWrapper>
      } />
      <Route path="/TeachingJournal" element={
        <LayoutWrapper currentPageName="TeachingJournal">
          <TeachingJournal />
        </LayoutWrapper>
      } />
      <Route path="/PublicSchedule" element={<PublicSchedule />} />
      <Route path="/TournamentManager" element={
        <LayoutWrapper currentPageName="TournamentManager">
          <TournamentManager />
        </LayoutWrapper>
      } />
      <Route path="/TournamentLiveHost" element={
        <LayoutWrapper currentPageName="TournamentLiveHost">
          <TournamentLiveHost />
        </LayoutWrapper>
      } />
      <Route path="/TournamentLivePlay" element={<TournamentLivePlay />} />
      <Route path="/PublicTournamentBracket" element={<PublicTournamentBracket />} />
      <Route path="/BannerManager" element={
        <LayoutWrapper currentPageName="BannerManager">
          <BannerManager />
        </LayoutWrapper>
      } />
      <Route path="/FullscreenBanner" element={<FullscreenBanner />} />
      <Route path="/PublicExamSchedule" element={<PublicExamSchedule />} />
      <Route path="/TeacherSupervision" element={<LayoutWrapper currentPageName="TeacherSupervision"><TeacherSupervision /></LayoutWrapper>} />
      <Route path="/LearningMonitoring" element={<LayoutWrapper currentPageName="LearningMonitoring"><LearningMonitoring /></LayoutWrapper>} />
      <Route path="/TeacherPerformanceAssessment" element={<LayoutWrapper currentPageName="TeacherPerformanceAssessment"><TeacherPerformanceAssessment /></LayoutWrapper>} />
      <Route path="/TeacherEvaluation" element={<LayoutWrapper currentPageName="TeacherEvaluation"><TeacherEvaluation /></LayoutWrapper>} />
      <Route path="/UKSOrganization" element={<LayoutWrapper currentPageName="UKSOrganization"><UKSOrganization /></LayoutWrapper>} />
      <Route path="/SimKimiaVirtual" element={<LayoutWrapper currentPageName="SimKimiaVirtual"><SimKimiaVirtual /></LayoutWrapper>} />
      <Route path="/SimTataSurya" element={<LayoutWrapper currentPageName="SimTataSurya"><SimTataSurya /></LayoutWrapper>} />
      <Route path="/SimGerhana" element={<LayoutWrapper currentPageName="SimGerhana"><SimGerhana /></LayoutWrapper>} />
      <Route path="/ExamParticipants" element={<LayoutWrapper currentPageName="ExamParticipants"><ExamParticipants /></LayoutWrapper>} />
      <Route path="/StudentExamParticipant" element={<LayoutWrapper currentPageName="StudentExamParticipant"><StudentExamParticipant /></LayoutWrapper>} />
      <Route path="/SimSejarahIndonesia" element={<LayoutWrapper currentPageName="SimSejarahIndonesia"><SimSejarahIndonesia /></LayoutWrapper>} />
      <Route path="/ExamNameManagement" element={<LayoutWrapper currentPageName="ExamNameManagement"><ExamNameManagement /></LayoutWrapper>} />
      <Route path="/ExamCard" element={<LayoutWrapper currentPageName="ExamCard"><ExamCard /></LayoutWrapper>} />
      <Route path="/RKAS" element={<LayoutWrapper currentPageName="RKAS"><RKAS /></LayoutWrapper>} />

      <Route path="/StudentExamCard" element={<StudentExamCard />} />
      <Route path="/ExamMinutes" element={<LayoutWrapper currentPageName="ExamMinutes"><ExamMinutes /></LayoutWrapper>} />
      <Route path="/ExamAttendance" element={<LayoutWrapper currentPageName="ExamAttendance"><ExamAttendance /></LayoutWrapper>} />
      <Route path="/BukuIndukSiswa" element={<LayoutWrapper currentPageName="BukuIndukSiswa"><BukuIndukSiswa /></LayoutWrapper>} />
      <Route path="/BukuLegerNilai" element={<LayoutWrapper currentPageName="BukuLegerNilai"><BukuLegerNilai /></LayoutWrapper>} />
      <Route path="/BukuKlapper" element={<LayoutWrapper currentPageName="BukuKlapper"><BukuKlapper /></LayoutWrapper>} />
      <Route path="/BukuTamu" element={<LayoutWrapper currentPageName="BukuTamu"><BukuTamu /></LayoutWrapper>} />
      <Route path="/BukuKunjunganSiswa" element={<LayoutWrapper currentPageName="BukuKunjunganSiswa"><BukuKunjunganSiswa /></LayoutWrapper>} />
      <Route path="/ArsipIjazah" element={<LayoutWrapper currentPageName="ArsipIjazah"><ArsipIjazah /></LayoutWrapper>} />
      <Route path="/PhotoGallery" element={<LayoutWrapper currentPageName="PhotoGallery"><PhotoGallery /></LayoutWrapper>} />
      <Route path="/LJK" element={<LayoutWrapper currentPageName="LJK"><LJK /></LayoutWrapper>} />
      <Route path="/BukuAlumni" element={<LayoutWrapper currentPageName="BukuAlumni"><BukuAlumni /></LayoutWrapper>} />
      <Route path="/LibraryLabelPrint" element={<LayoutWrapper currentPageName="LibraryLabelPrint"><LibraryLabelPrint /></LayoutWrapper>} />
      <Route path="/DDCClassification" element={<LayoutWrapper currentPageName="DDCClassification"><DDCClassification /></LayoutWrapper>} />
      <Route path="/KatrolNilai" element={<LayoutWrapper currentPageName="KatrolNilai"><KatrolNilai /></LayoutWrapper>} />
      <Route path="/ArsipRapor" element={<LayoutWrapper currentPageName="ArsipRapor"><ArsipRapor /></LayoutWrapper>} />
      <Route path="/TeacherMenuAccess" element={<LayoutWrapper currentPageName="TeacherMenuAccess"><TeacherMenuAccess /></LayoutWrapper>} />
      <Route path="/StudentSpecialNotes" element={<LayoutWrapper currentPageName="StudentSpecialNotes"><StudentSpecialNotes /></LayoutWrapper>} />
      <Route path="/KenaikanKelas" element={<LayoutWrapper currentPageName="KenaikanKelas"><KenaikanKelas /></LayoutWrapper>} />
      <Route path="/ProsesKelulusan" element={<LayoutWrapper currentPageName="ProsesKelulusan"><ProsesKelulusan /></LayoutWrapper>} />
      <Route path="/MarqueeSettingsPage" element={<LayoutWrapper currentPageName="MarqueeSettingsPage"><MarqueeSettingsPage /></LayoutWrapper>} />
      <Route path="/StudentMenuSettings" element={<LayoutWrapper currentPageName="StudentMenuSettings"><StudentMenuSettings /></LayoutWrapper>} />
      <Route path="/HalamanMasukBg" element={<LayoutWrapper currentPageName="HalamanMasukBg"><HalamanMasukBg /></LayoutWrapper>} />
      <Route path="/StudentBookRequest" element={<StudentBookRequest />} />
      <Route path="/BookRequestAdmin" element={<LayoutWrapper currentPageName="BookRequestAdmin"><BookRequestAdmin /></LayoutWrapper>} />
      <Route path="/LibraryOrganization" element={<LayoutWrapper currentPageName="LibraryOrganization"><LibraryOrganization /></LayoutWrapper>} />
      <Route path="/DocumentManager" element={<LayoutWrapper currentPageName="DocumentManager"><DocumentManager /></LayoutWrapper>} />
      <Route path="/KartuInventarisBarang" element={<LayoutWrapper currentPageName="KartuInventarisBarang"><KartuInventarisBarang /></LayoutWrapper>} />
      <Route path="/PurgeInactiveStudents" element={<LayoutWrapper currentPageName="PurgeInactiveStudents"><PurgeInactiveStudents /></LayoutWrapper>} />
      <Route path="/PurgeInactiveTeachers" element={<LayoutWrapper currentPageName="PurgeInactiveTeachers"><PurgeInactiveTeachers /></LayoutWrapper>} />
      <Route path="/DataArchive" element={<LayoutWrapper currentPageName="DataArchive"><DataArchive /></LayoutWrapper>} />
      <Route path="/TataTertib" element={<LayoutWrapper currentPageName="TataTertib"><TataTertib /></LayoutWrapper>} />
      <Route path="/OSIS" element={<LayoutWrapper currentPageName="OSIS"><OSIS /></LayoutWrapper>} />
      <Route path="/ClassOrganization" element={<LayoutWrapper currentPageName="ClassOrganization"><ClassOrganization /></LayoutWrapper>} />
      <Route path="/ExtracurricularOrganization" element={<LayoutWrapper currentPageName="ExtracurricularOrganization"><ExtracurricularOrganization /></LayoutWrapper>} />
      <Route path="/StudentDuty" element={<LayoutWrapper currentPageName="StudentDuty"><StudentDuty /></LayoutWrapper>} />
      <Route path="/PublicTataTertib" element={<PublicTataTertib />} />
      <Route path="/PublicOSIS" element={<PublicOSIS />} />
      <Route path="/PublicClassOrganization" element={<PublicClassOrganization />} />
      <Route path="/PublicStudentDuty" element={<PublicStudentDuty />} />
      <Route path="/BelSekolah" element={<LayoutWrapper currentPageName="BelSekolah"><BelSekolah /></LayoutWrapper>} />
      <Route path="/LibraryVisitorBook" element={<LayoutWrapper currentPageName="LibraryVisitorBook"><LibraryVisitorBook /></LayoutWrapper>} />
      <Route path="/DigitalBookLibrary" element={<LayoutWrapper currentPageName="DigitalBookLibrary"><DigitalBookLibrary /></LayoutWrapper>} />
      <Route path="/PublicDigitalBooks" element={<PublicDigitalBooks />} />
      <Route path="/ThemeSettings" element={<LayoutWrapper currentPageName="ThemeSettings"><ThemeSettings /></LayoutWrapper>} />
      <Route path="/CooperativeSimpanan" element={<LayoutWrapper currentPageName="CooperativeSimpanan"><CooperativeSimpanan /></LayoutWrapper>} />
      <Route path="/PublicCantinSales" element={<PublicCantinSales />} />
      <Route path="/CantinStock" element={<LayoutWrapper currentPageName="CantinStock"><CantinStock /></LayoutWrapper>} />
      <Route path="/CantinSales" element={<LayoutWrapper currentPageName="CantinSales"><CantinSales /></LayoutWrapper>} />
      <Route path="/CantinFinancialReport" element={<LayoutWrapper currentPageName="CantinFinancialReport"><CantinFinancialReport /></LayoutWrapper>} />
      <Route path="/JobPositionSettings" element={<LayoutWrapper currentPageName="JobPositionSettings"><JobPositionSettings /></LayoutWrapper>} />
      <Route path="/PublicVotingResults" element={<PublicVotingResults />} />
      <Route path="/QueueDashboard" element={<LayoutWrapper currentPageName="QueueDashboard"><QueueDashboard /></LayoutWrapper>} />
      <Route path="/TakeNumber" element={<LayoutWrapper currentPageName="TakeNumber"><TakeNumber /></LayoutWrapper>} />
      <Route path="/ServiceManager" element={<LayoutWrapper currentPageName="ServiceManager"><ServiceManager /></LayoutWrapper>} />
      <Route path="/CounterManager" element={<LayoutWrapper currentPageName="CounterManager"><CounterManager /></LayoutWrapper>} />
      <Route path="/OfficerPanel" element={<LayoutWrapper currentPageName="OfficerPanel"><OfficerPanel /></LayoutWrapper>} />
      <Route path="/DisplayBoard" element={<LayoutWrapper currentPageName="DisplayBoard"><DisplayBoard /></LayoutWrapper>} />
      <Route path="/PublicTakeNumber" element={<PublicTakeNumber />} />
      <Route path="/PublicOfficerPanel" element={<PublicOfficerPanel />} />
      <Route path="/PublicDisplayBoard" element={<PublicDisplayBoard />} />
      <Route path="/SoundSettings" element={<LayoutWrapper currentPageName="SoundSettings"><SoundSettings /></LayoutWrapper>} />
      <Route path="/AccreditationInstrument" element={<LayoutWrapper currentPageName="AccreditationInstrument"><AccreditationInstrument /></LayoutWrapper>} />
      <Route path="/AccreditationEvidence" element={<LayoutWrapper currentPageName="AccreditationEvidence"><AccreditationEvidence /></LayoutWrapper>} />
      <Route path="/AccreditationScore" element={<LayoutWrapper currentPageName="AccreditationScore"><AccreditationScore /></LayoutWrapper>} />
      <Route path="/AccreditationStatus" element={<LayoutWrapper currentPageName="AccreditationStatus"><AccreditationStatus /></LayoutWrapper>} />
      <Route path="/PKLPlacement" element={<LayoutWrapper currentPageName="PKLPlacement"><PKLPlacement /></LayoutWrapper>} />
      <Route path="/PKLJournal" element={<LayoutWrapper currentPageName="PKLJournal"><PKLJournal /></LayoutWrapper>} />
      <Route path="/PKLAssessment" element={<LayoutWrapper currentPageName="PKLAssessment"><PKLAssessment /></LayoutWrapper>} />
      <Route path="/PKLReport" element={<LayoutWrapper currentPageName="PKLReport"><PKLReport /></LayoutWrapper>} />
      <Route path="/Scholarship" element={<LayoutWrapper currentPageName="Scholarship"><Scholarship /></LayoutWrapper>} />
      <Route path="/FinanceDocument" element={<LayoutWrapper currentPageName="FinanceDocument"><FinanceDocument /></LayoutWrapper>} />
      <Route path="/Tahfidz" element={<LayoutWrapper currentPageName="Tahfidz"><Tahfidz /></LayoutWrapper>} />
      <Route path="/AppNameSettings" element={<LayoutWrapper currentPageName="AppNameSettings"><AppNameSettings /></LayoutWrapper>} />
      <Route path="/LoginMenuSettings" element={<LayoutWrapper currentPageName="LoginMenuSettings"><LoginMenuSettings /></LayoutWrapper>} />
      <Route path="/Regions" element={<LayoutWrapper currentPageName="Regions"><Regions /></LayoutWrapper>} />
      <Route path="/MPLSJadwal" element={<LayoutWrapper currentPageName="MPLSJadwal"><MPLSJadwal /></LayoutWrapper>} />
      <Route path="/MPLSMateri" element={<LayoutWrapper currentPageName="MPLSMateri"><MPLSMateri /></LayoutWrapper>} />
      <Route path="/MPLSKehadiran" element={<LayoutWrapper currentPageName="MPLSKehadiran"><MPLSKehadiran /></LayoutWrapper>} />
      <Route path="/MPLSEvaluasi" element={<LayoutWrapper currentPageName="MPLSEvaluasi"><MPLSEvaluasi /></LayoutWrapper>} />
      <Route path="/BOPAnalysis" element={<LayoutWrapper currentPageName="BOPAnalysis"><BOPAnalysis /></LayoutWrapper>} />
      <Route path="/LockSchoolType" element={<LayoutWrapper currentPageName="LockSchoolType"><LockSchoolType /></LayoutWrapper>} />
      <Route path="/PsychologyTestAdmin" element={<LayoutWrapper currentPageName="PsychologyTestAdmin"><PsychologyTestAdmin /></LayoutWrapper>} />
      <Route path="/PsychologyTestTake" element={<PsychologyTestTake />} />
      <Route path="/IQTestAdmin" element={<LayoutWrapper currentPageName="IQTestAdmin"><IQTestAdmin /></LayoutWrapper>} />
      <Route path="/IQTestTake" element={<IQTestTake />} />
      <Route path="/KomiteData" element={<LayoutWrapper currentPageName="KomiteData"><KomiteData /></LayoutWrapper>} />
      <Route path="/KomiteStruktur" element={<LayoutWrapper currentPageName="KomiteStruktur"><KomiteStruktur /></LayoutWrapper>} />
      <Route path="/KomiteProgram" element={<LayoutWrapper currentPageName="KomiteProgram"><KomiteProgram /></LayoutWrapper>} />
      <Route path="/KomiteRapat" element={<LayoutWrapper currentPageName="KomiteRapat"><KomiteRapat /></LayoutWrapper>} />
      <Route path="/Pengaduan" element={<LayoutWrapper currentPageName="Pengaduan"><Pengaduan /></LayoutWrapper>} />
      <Route path="/StudentPengaduan" element={<StudentPengaduan />} />
      <Route path="/PrincipalAgenda" element={<LayoutWrapper currentPageName="PrincipalAgenda"><PrincipalAgenda /></LayoutWrapper>} />
      <Route path="/LogHistori" element={<LayoutWrapper currentPageName="LogHistori"><LogHistori /></LayoutWrapper>} />
      <Route path="/CetakAkunGuru" element={<LayoutWrapper currentPageName="CetakAkunGuru"><CetakAkunGuru /></LayoutWrapper>} />
      <Route path="/RfidMachineSettings" element={<LayoutWrapper currentPageName="RfidMachineSettings"><RfidMachineSettings /></LayoutWrapper>} />
      <Route path="/RfidFingerprintAttendance" element={<LayoutWrapper currentPageName="RfidFingerprintAttendance"><RfidFingerprintAttendance /></LayoutWrapper>} />
      <Route path="/WhatsAppGatewaySettings" element={<LayoutWrapper currentPageName="WhatsAppGatewaySettings"><WhatsAppGatewaySettings /></LayoutWrapper>} />
      <Route path="/CBTMonitor" element={<LayoutWrapper currentPageName="CBTMonitor"><CBTMonitor /></LayoutWrapper>} />
      <Route path="/KisiKisiSoal" element={<LayoutWrapper currentPageName="KisiKisiSoal"><KisiKisiSoal /></LayoutWrapper>} />
      <Route path="/AnalisisButirSoal" element={<LayoutWrapper currentPageName="AnalisisButirSoal"><AnalisisButirSoal /></LayoutWrapper>} />
      <Route path="/CBT2Dashboard" element={<LayoutWrapper currentPageName="CBT2Dashboard"><CBT2Dashboard /></LayoutWrapper>} />
      <Route path="/BankSoal2" element={<LayoutWrapper currentPageName="BankSoal2"><BankSoal2 /></LayoutWrapper>} />
      <Route path="/SoalCreatorStudio" element={<LayoutWrapper currentPageName="SoalCreatorStudio"><SoalCreatorStudio /></LayoutWrapper>} />
      <Route path="/SupervisiDashboard" element={<LayoutWrapper currentPageName="SupervisiDashboard"><SupervisiDashboard /></LayoutWrapper>} />
      <Route path="/SupervisiGuru" element={<LayoutWrapper currentPageName="SupervisiGuru"><SupervisiGuru /></LayoutWrapper>} />
      <Route path="/ObservasiSejawat" element={<LayoutWrapper currentPageName="ObservasiSejawat"><ObservasiSejawat /></LayoutWrapper>} />
      <Route path="/SupervisiJadwal" element={<LayoutWrapper currentPageName="SupervisiJadwal"><SupervisiJadwal /></LayoutWrapper>} />
      <Route path="/SupervisiHasil" element={<LayoutWrapper currentPageName="SupervisiHasil"><SupervisiHasil /></LayoutWrapper>} />
      <Route path="/SupervisiTindakLanjut" element={<LayoutWrapper currentPageName="SupervisiTindakLanjut"><SupervisiTindakLanjut /></LayoutWrapper>} />
      <Route path="/SupervisiLaporan" element={<LayoutWrapper currentPageName="SupervisiLaporan"><SupervisiLaporan /></LayoutWrapper>} />
      <Route path="/SupervisiPengaturan" element={<LayoutWrapper currentPageName="SupervisiPengaturan"><SupervisiPengaturan /></LayoutWrapper>} />
      <Route path="/SuratKeteranganAktif" element={<LayoutWrapper currentPageName="SuratKeteranganAktif"><SuratKeteranganAktif /></LayoutWrapper>} />
      <Route path="/ExamSchedule/Detail" element={<LayoutWrapper currentPageName="ExamSchedule"><ExamScheduleDetail /></LayoutWrapper>} />
      <Route path="/AnakSholeh" element={<LayoutWrapper currentPageName="AnakSholeh"><AnakSholeh /></LayoutWrapper>} />
      <Route path="/KAIHHabits" element={<LayoutWrapper currentPageName="KAIHHabits"><KAIHHabits /></LayoutWrapper>} />
      <Route path="/BukuKendali" element={<LayoutWrapper currentPageName="BukuKendali"><BukuKendali /></LayoutWrapper>} />
      <Route path="/LKSDigital" element={<LayoutWrapper currentPageName="LKSDigital"><LKSDigital /></LayoutWrapper>} />
      <Route path="/AnakSholehLaporan" element={<LayoutWrapper currentPageName="AnakSholehLaporan"><AnakSholehLaporan /></LayoutWrapper>} />
      <Route path="/KAIHMaster" element={<LayoutWrapper currentPageName="KAIHMaster"><KAIHMaster /></LayoutWrapper>} />
      <Route path="/OAuthConsent" element={<OAuthConsent />} />
      <Route path="/e-humas" element={<EHumasProductPage />} />
      <Route path="/EHumas" element={<EHumasProductPage />} />
      <Route path="/demo-sekolah" element={<DemoSekolahPage />} />
      <Route path="/dashboard/e-humas/studio" element={<LayoutWrapper currentPageName="WebsiteStudio"><WebsiteStudioPage /></LayoutWrapper>} />
      <Route path="/WebsiteStudio" element={<LayoutWrapper currentPageName="WebsiteStudio"><WebsiteStudioPage /></LayoutWrapper>} />
      <Route path="/buku-tamu" element={<BukuTamuQRPage />} />
      <Route path="/aspirasi" element={<AspirasiBertiketPage />} />
      <Route path="/mading" element={<MadingDigitalTVPage />} />
      <Route path="/superadmin" element={<SuperadminOverviewPage />} />
      <Route path="/superadmin/langganan" element={<SuperadminLanggananPage />} />
      <Route path="/superadmin/pengguna" element={<SuperadminPenggunaPage />} />
      <Route path="/superadmin/konten" element={<SuperadminKontenPage />} />
      <Route path="/superadmin/api" element={<SuperadminApiPage />} />
      <Route path="/superadmin/pengaturan" element={<SuperadminPengaturanPage />} />
      <Route path="/superadmin/website-promosi" element={<SuperadminWebsitePromosiPage />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <NavigationTracker />
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <SonnerToaster position="top-right" richColors closeButton />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App