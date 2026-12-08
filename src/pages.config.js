/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AcademicCalendar from './pages/AcademicCalendar';
import AdvancedAnalytics from './pages/AdvancedAnalytics';
import Announcements from './pages/Announcements';
import BackupData from './pages/BackupData';
import Balance from './pages/Balance';
import BarcodeAttendance from './pages/BarcodeAttendance';
import Books from './pages/Books';
import Borrowings from './pages/Borrowings';
import CBTExams from './pages/CBTExams';
import CBTQuestions from './pages/CBTQuestions';
import CBTResults from './pages/CBTResults';
import CBTTakeExam from './pages/CBTTakeExam';
import CBTTakeExamStandalone from './pages/CBTTakeExamStandalone';
import CBTViolations from './pages/CBTViolations';
import CRUDSettings from './pages/CRUDSettings';
import Calculator from './pages/Calculator';
import Candidates from './pages/Candidates';
import ClassOrganization from './pages/ClassOrganization';
import Classes from './pages/Classes';
import Cocurricular from './pages/Cocurricular';
import CocurricularAttendance from './pages/CocurricularAttendance';
import CooperativeEMoney from './pages/CooperativeEMoney';
import CooperativeFinancialReport from './pages/CooperativeFinancialReport';
import CooperativeSales from './pages/CooperativeSales';
import CooperativeStock from './pages/CooperativeStock';
import Counseling from './pages/Counseling';
import Dashboard from './pages/Dashboard';
import DigitalLibrary from './pages/DigitalLibrary';
import DigitalReport from './pages/DigitalReport';
import DiscussionForum from './pages/DiscussionForum';
import DuckRace from './pages/DuckRace';
import ElectionManagement from './pages/ElectionManagement';
import Expenses from './pages/Expenses';
import Extracurricular from './pages/Extracurricular';
import ExtracurricularAttendance from './pages/ExtracurricularAttendance';
import Facilities from './pages/Facilities';
import FacilityBorrowing from './pages/FacilityBorrowing';
import Flashcard from './pages/Flashcard';
import GameEnglishSpelling from './pages/GameEnglishSpelling';
import GameGeneralKnowledge from './pages/GameGeneralKnowledge';
import GameGeography from './pages/GameGeography';
import GameGrammarMaster from './pages/GameGrammarMaster';
import GameGuessWord from './pages/GameGuessWord';
import GameHistoryTrivia from './pages/GameHistoryTrivia';
import GameKnowledgeAdventure from './pages/GameKnowledgeAdventure';
import GameMatching from './pages/GameMatching';
import GameMathSpeed from './pages/GameMathSpeed';
import GameMemoryGarden from './pages/GameMemoryGarden';
import GameMillionaire from './pages/GameMillionaire';
import GameQuranQuiz from './pages/GameQuranQuiz';
import GameReligionQuiz from './pages/GameReligionQuiz';
import GameSciencePuzzle from './pages/GameSciencePuzzle';
import GameSentenceScramble from './pages/GameSentenceScramble';
import GameSmartBlocks from './pages/GameSmartBlocks';
import GameTrueFalse from './pages/GameTrueFalse';
import GameUlarTangga from './pages/GameUlarTangga';
import GameWordChain from './pages/GameWordChain';
import GameWordKing from './pages/GameWordKing';
import GameWordSearch from './pages/GameWordSearch';
import GradeLedger from './pages/GradeLedger';
import GraduationAnnouncementAdmin from './pages/GraduationAnnouncementAdmin';
import GraduationAnnouncementPublic from './pages/GraduationAnnouncementPublic';
import HealthVisits from './pages/HealthVisits';
import IceBreaking from './pages/IceBreaking';
import Income from './pages/Income';
import InteractiveMap from './pages/InteractiveMap';
import InteractiveQuiz from './pages/InteractiveQuiz';
import Inventory from './pages/Inventory';
import LearningMaterials from './pages/LearningMaterials';
import LearningProgress from './pages/LearningProgress';
import LibraryDashboard from './pages/LibraryDashboard';
import LibraryMembers from './pages/LibraryMembers';
import Mail from './pages/Mail';
import MedicalRecords from './pages/MedicalRecords';
import MedicineStock from './pages/MedicineStock';
import MeetingAttendance from './pages/MeetingAttendance';
import MeetingFollowUp from './pages/MeetingFollowUp';
import MeetingMinutes from './pages/MeetingMinutes';
import MeetingSchedule from './pages/MeetingSchedule';
import MindMapping from './pages/MindMapping';
import OSIS from './pages/OSIS';
import OnlineAssignments from './pages/OnlineAssignments';
import PIP from './pages/PIP';
import PageLockSettings from './pages/PageLockSettings';
import PagePasswordProtection from './pages/PagePasswordProtection';
import PasswordSettings from './pages/PasswordSettings';
import Payments from './pages/Payments';
import PlayQuiz from './pages/PlayQuiz';
import PollingSystem from './pages/PollingSystem';
import PomodoroTimer from './pages/PomodoroTimer';
import PublicAnnouncements from './pages/PublicAnnouncements';
import PublicCooperativeSales from './pages/PublicCooperativeSales';
import PublicDigitalLibrary from './pages/PublicDigitalLibrary';
import PublicDigitalReport from './pages/PublicDigitalReport';
import PublicDiscussionForum from './pages/PublicDiscussionForum';
import PublicGradeLedger from './pages/PublicGradeLedger';
import PublicLearningMaterials from './pages/PublicLearningMaterials';
import PublicLearningProgress from './pages/PublicLearningProgress';
import PublicOnlineAssignments from './pages/PublicOnlineAssignments';
import PublicPPDB from './pages/PublicPPDB';
import PublicStudentPermission from './pages/PublicStudentPermission';
import QuestionBank from './pages/QuestionBank';
import RPPGenerator from './pages/RPPGenerator';
import RandomPairing from './pages/RandomPairing';
import Schedule from './pages/Schedule';
import SchoolLayoutMap from './pages/SchoolLayoutMap';
import SchoolOrganization from './pages/SchoolOrganization';
import SchoolProfile from './pages/SchoolProfile';
import Settings from './pages/Settings';
import SpinWheel from './pages/SpinWheel';
import StandaloneBarcodeAttendance from './pages/StandaloneBarcodeAttendance';
import StandaloneDashboard from './pages/StandaloneDashboard';
import StudentAchievement from './pages/StudentAchievement';
import StudentAttendance from './pages/StudentAttendance';
import StudentCard from './pages/StudentCard';
import StudentDuty from './pages/StudentDuty';
import StudentGrades from './pages/StudentGrades';
import Students from './pages/Students';
import StudentGraduation from './pages/StudentGraduation';
import StudentPermission from './pages/StudentPermission';
import StudentPositivePoints from './pages/StudentPositivePoints';
import StudentRandomizer from './pages/StudentRandomizer';
import StudentRegistration from './pages/StudentRegistration';
import StudentReport from './pages/StudentReport';
import StudentReportStandalone from './pages/StudentReportStandalone';
import StudentSavings from './pages/StudentSavings';
import StudentTransfer from './pages/StudentTransfer';
import Subjects from './pages/Subjects';
import TataTertib from './pages/TataTertib';
import TeacherAnalytics from './pages/TeacherAnalytics';
import TeacherArchive from './pages/TeacherArchive';
import TeacherAttendance from './pages/TeacherAttendance';
import TeacherCard from './pages/TeacherCard';
import TeacherDuty from './pages/TeacherDuty';
import TeacherHonorarium from './pages/TeacherHonorarium';
import Teachers from './pages/Teachers';
import TimerStopwatch from './pages/TimerStopwatch';
import TournamentManager from './pages/TournamentManager';
import UnitConverter from './pages/UnitConverter';
import ViolationDashboard from './pages/ViolationDashboard';
import Violations from './pages/Violations';
import Virtual3D from './pages/Virtual3D';
import VirtualLab from './pages/VirtualLab';
import VisionMission from './pages/VisionMission';
import Voting from './pages/Voting';
import VotingResults from './pages/VotingResults';
import VotingStandalone from './pages/VotingStandalone';
import Whiteboard from './pages/Whiteboard';
import WordPuzzle from './pages/WordPuzzle';
import KahootAdmin from './pages/KahootAdmin';
import KahootPlay from './pages/KahootPlay';
import ExamSchedule from './pages/ExamSchedule';
import ExamParticipants from './pages/ExamParticipants';
import StudentExamParticipant from './pages/StudentExamParticipant';
import SimKimiaVirtual from './pages/SimKimiaVirtual';
import SimTataSurya from './pages/SimTataSurya';
import SimGerhana from './pages/SimGerhana';
import SimSejarahIndonesia from './pages/SimSejarahIndonesia';
import ExamNameManagement from './pages/ExamNameManagement';
import BukuAgendaSurat from './pages/BukuAgendaSurat';
import BukuNotulenRapat from './pages/BukuNotulenRapat';
import BukuInventarisKelas from './pages/BukuInventarisKelas';
import BukuDaftarHadir from './pages/BukuDaftarHadir';
import BukuCatatanBK from './pages/BukuCatatanBK';
import BukuPiketGuru from './pages/BukuPiketGuru';
import BukuSupervisiKelas from './pages/BukuSupervisiKelas';
import BukuMutasiGuru from './pages/BukuMutasiGuru';
import BukuKasUmum from './pages/BukuKasUmum';
import BukuDataAset from './pages/BukuDataAset';
import BukuIndukGuru from './pages/BukuIndukGuru';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AcademicCalendar": AcademicCalendar,
    "AdvancedAnalytics": AdvancedAnalytics,
    "Announcements": Announcements,
    "BackupData": BackupData,
    "Balance": Balance,
    "BarcodeAttendance": BarcodeAttendance,
    "Books": Books,
    "Borrowings": Borrowings,
    "CBTExams": CBTExams,
    "CBTQuestions": CBTQuestions,
    "CBTResults": CBTResults,
    "CBTTakeExam": CBTTakeExam,
    "CBTTakeExamStandalone": CBTTakeExamStandalone,
    "CBTViolations": CBTViolations,
    "CRUDSettings": CRUDSettings,
    "Calculator": Calculator,
    "Candidates": Candidates,
    "ClassOrganization": ClassOrganization,
    "Classes": Classes,
    "Cocurricular": Cocurricular,
    "CocurricularAttendance": CocurricularAttendance,
    "CooperativeEMoney": CooperativeEMoney,
    "CooperativeFinancialReport": CooperativeFinancialReport,
    "CooperativeSales": CooperativeSales,
    "CooperativeStock": CooperativeStock,
    "Counseling": Counseling,
    "Dashboard": Dashboard,
    "DigitalLibrary": DigitalLibrary,
    "DigitalReport": DigitalReport,
    "DiscussionForum": DiscussionForum,
    "DuckRace": DuckRace,
    "ElectionManagement": ElectionManagement,
    "Expenses": Expenses,
    "Extracurricular": Extracurricular,
    "ExtracurricularAttendance": ExtracurricularAttendance,
    "Facilities": Facilities,
    "FacilityBorrowing": FacilityBorrowing,
    "Flashcard": Flashcard,
    "GameEnglishSpelling": GameEnglishSpelling,
    "GameGeneralKnowledge": GameGeneralKnowledge,
    "GameGeography": GameGeography,
    "GameGrammarMaster": GameGrammarMaster,
    "GameGuessWord": GameGuessWord,
    "GameHistoryTrivia": GameHistoryTrivia,
    "GameKnowledgeAdventure": GameKnowledgeAdventure,
    "GameMatching": GameMatching,
    "GameMathSpeed": GameMathSpeed,
    "GameMemoryGarden": GameMemoryGarden,
    "GameMillionaire": GameMillionaire,
    "GameQuranQuiz": GameQuranQuiz,
    "GameReligionQuiz": GameReligionQuiz,
    "GameSciencePuzzle": GameSciencePuzzle,
    "GameSentenceScramble": GameSentenceScramble,
    "GameSmartBlocks": GameSmartBlocks,
    "GameTrueFalse": GameTrueFalse,
    "GameUlarTangga": GameUlarTangga,
    "GameWordChain": GameWordChain,
    "GameWordKing": GameWordKing,
    "GameWordSearch": GameWordSearch,
    "GradeLedger": GradeLedger,
    "GraduationAnnouncementAdmin": GraduationAnnouncementAdmin,
    "GraduationAnnouncementPublic": GraduationAnnouncementPublic,
    "HealthVisits": HealthVisits,
    "IceBreaking": IceBreaking,
    "Income": Income,
    "InteractiveMap": InteractiveMap,
    "InteractiveQuiz": InteractiveQuiz,
    "Inventory": Inventory,
    "LearningMaterials": LearningMaterials,
    "LearningProgress": LearningProgress,
    "LibraryDashboard": LibraryDashboard,
    "LibraryMembers": LibraryMembers,
    "Mail": Mail,
    "MedicalRecords": MedicalRecords,
    "MedicineStock": MedicineStock,
    "MeetingAttendance": MeetingAttendance,
    "MeetingFollowUp": MeetingFollowUp,
    "MeetingMinutes": MeetingMinutes,
    "MeetingSchedule": MeetingSchedule,
    "MindMapping": MindMapping,
    "OSIS": OSIS,
    "OnlineAssignments": OnlineAssignments,
    "PIP": PIP,
    "PageLockSettings": PageLockSettings,
    "PagePasswordProtection": PagePasswordProtection,
    "PasswordSettings": PasswordSettings,
    "Payments": Payments,
    "PlayQuiz": PlayQuiz,
    "PollingSystem": PollingSystem,
    "PomodoroTimer": PomodoroTimer,
    "PublicAnnouncements": PublicAnnouncements,
    "PublicCooperativeSales": PublicCooperativeSales,
    "PublicDigitalLibrary": PublicDigitalLibrary,
    "PublicDigitalReport": PublicDigitalReport,
    "PublicDiscussionForum": PublicDiscussionForum,
    "PublicGradeLedger": PublicGradeLedger,
    "PublicLearningMaterials": PublicLearningMaterials,
    "PublicLearningProgress": PublicLearningProgress,
    "PublicOnlineAssignments": PublicOnlineAssignments,
    "PublicPPDB": PublicPPDB,
    "PublicStudentPermission": PublicStudentPermission,
    "QuestionBank": QuestionBank,
    "RPPGenerator": RPPGenerator,
    "RandomPairing": RandomPairing,
    "ExamSchedule": ExamSchedule,
    "ExamNameManagement": ExamNameManagement,
    "ExamParticipants": ExamParticipants,
    "StudentExamParticipant": StudentExamParticipant,
    "Schedule": Schedule,
    "SchoolLayoutMap": SchoolLayoutMap,
    "SchoolOrganization": SchoolOrganization,
    "SchoolProfile": SchoolProfile,
    "Settings": Settings,
    "SpinWheel": SpinWheel,
    "StandaloneBarcodeAttendance": StandaloneBarcodeAttendance,
    "StandaloneDashboard": StandaloneDashboard,
    "StudentAchievement": StudentAchievement,
    "StudentAttendance": StudentAttendance,
    "StudentCard": StudentCard,
    "StudentDuty": StudentDuty,
    "StudentGrades": StudentGrades,
    "Students": Students,
    "StudentGraduation": StudentGraduation,
    "StudentPermission": StudentPermission,
    "StudentPositivePoints": StudentPositivePoints,
    "StudentRandomizer": StudentRandomizer,
    "StudentRegistration": StudentRegistration,
    "StudentReport": StudentReport,
    "StudentReportStandalone": StudentReportStandalone,
    "StudentSavings": StudentSavings,
    "StudentTransfer": StudentTransfer,
    "Subjects": Subjects,
    "TataTertib": TataTertib,
    "TeacherAnalytics": TeacherAnalytics,
    "TeacherArchive": TeacherArchive,
    "TeacherAttendance": TeacherAttendance,
    "TeacherCard": TeacherCard,
    "TeacherDuty": TeacherDuty,
    "TeacherHonorarium": TeacherHonorarium,
    "Teachers": Teachers,
    "TimerStopwatch": TimerStopwatch,
    "TournamentManager": TournamentManager,
    "UnitConverter": UnitConverter,
    "ViolationDashboard": ViolationDashboard,
    "Violations": Violations,
    "Virtual3D": Virtual3D,
    "VirtualLab": VirtualLab,
    "VisionMission": VisionMission,
    "Voting": Voting,
    "VotingResults": VotingResults,
    "VotingStandalone": VotingStandalone,
    "Whiteboard": Whiteboard,
    "WordPuzzle": WordPuzzle,
    "KahootAdmin": KahootAdmin,
    "KahootPlay": KahootPlay,
    "SimKimiaVirtual": SimKimiaVirtual,
    "SimTataSurya": SimTataSurya,
    "SimGerhana": SimGerhana,
    "SimSejarahIndonesia": SimSejarahIndonesia,
    "BukuAgendaSurat": BukuAgendaSurat,
    "BukuNotulenRapat": BukuNotulenRapat,
    "BukuInventarisKelas": BukuInventarisKelas,
    "BukuDaftarHadir": BukuDaftarHadir,
    "BukuCatatanBK": BukuCatatanBK,
    "BukuPiketGuru": BukuPiketGuru,
    "BukuSupervisiKelas": BukuSupervisiKelas,
    "BukuMutasiGuru": BukuMutasiGuru,
    "BukuKasUmum": BukuKasUmum,
    "BukuDataAset": BukuDataAset,
    "BukuIndukGuru": BukuIndukGuru,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};