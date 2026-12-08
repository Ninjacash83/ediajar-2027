import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, Clock, CheckCircle, FileText, LogIn, BookOpen, QrCode, X, XCircle, ChevronLeft, ChevronRight, Grid3x3 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Html5Qrcode } from 'html5-qrcode';
import StudentBackButton from '@/components/student/StudentBackButton';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import MathHtml from '@/components/cbt2/MathHtml';
import ExamSecurityGuard from '@/components/cbt/ExamSecurityGuard';

const MAX_PELANGGARAN = 3;

export default function CBTTakeExamStandalone() {
  const queryClient = useQueryClient();
  const { isViewOnly } = usePageLock('cbt_take_exam_standalone');
  const { classWord, studentWord, schoolWord } = useSchoolTerminology();
  const [loggedInStudent, setLoggedInStudent] = useState(null);
  const [loginForm, setLoginForm] = useState({ nis: '', password: '' });
  const DEFAULT_SISWA_PASSWORD = 'EDIAJAR26';
  const [selectedExam, setSelectedExam] = useState('');
  const [examStarted, setExamStarted] = useState(false);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [currentResult, setCurrentResult] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [shuffledQuestions, setShuffledQuestions] = useState([]);
  const [shuffledOptions, setShuffledOptions] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showQuestionNav, setShowQuestionNav] = useState(false);
  const [showUnansweredAlert, setShowUnansweredAlert] = useState(false);
  const [violationCount, setViolationCount] = useState(0);
  const [violationLogs, setViolationLogs] = useState([]);
  const [questionTimers, setQuestionTimers] = useState({}); // sisa waktu per soal {questionId: seconds}
  const [expiredQuestions, setExpiredQuestions] = useState({}); // soal yang sudah habis waktu {questionId: true}
  const scannerRef = useRef(null);
  const liveResultIdRef = useRef(null);
  const APP_IDENTITY_KEY = 'app_identity';
  const violationCountRef = useRef(0);
  const violationLogsRef = useRef([]);
  const questionTimersRef = useRef({});
  const expiredQuestionsRef = useRef({});
  const questionTimerIntervalRef = useRef(null);

  const enterFullscreen = () => {
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen();
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else if (el.mozRequestFullScreen) el.mozRequestFullScreen();
  };

  const exitFullscreen = () => {
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    else if (document.mozCancelFullScreen) document.mozCancelFullScreen();
  };

  const shuffleArray = (arr) => [...arr].sort(() => Math.random() - 0.5);

  const { data: completedResults = [] } = useQuery({
    queryKey: ['completedResults', loggedInStudent?.id],
    queryFn: async () => {
      if (!loggedInStudent) return [];
      return await base44.entities.CBTResult.filter({ 
        siswa_id: loggedInStudent.id,
        status: 'Selesai'
      });
    },
    enabled: !!loggedInStudent
  });

  const { data: exams = [] } = useQuery({
    queryKey: ['activeExams', loggedInStudent?.kelas_id],
    queryFn: async () => {
      if (!loggedInStudent) return [];
      const allExams = await base44.entities.CBTExam.filter({ 
        status: 'Aktif',
        kelas_id: loggedInStudent.kelas_id 
      }, '-tanggal_mulai');
      const now = new Date();
      return allExams.filter(e => {
        const start = new Date(e.tanggal_mulai);
        const end = e.tanggal_selesai ? new Date(e.tanggal_selesai) : null;
        return start <= now && (!end || now <= end);
      });
    },
    enabled: !!loggedInStudent
  });

  const { data: questions = [] } = useQuery({
    queryKey: ['examQuestions', selectedExam],
    queryFn: () => selectedExam ? base44.entities.CBTQuestion.filter({ ujian_id: selectedExam }, 'nomor_soal') : [],
    enabled: !!selectedExam && (examStarted || showResult)
  });

  const { data: exam } = useQuery({
    queryKey: ['selectedExam', selectedExam],
    queryFn: () => base44.entities.CBTExam.list().then(exams => exams.find(e => e.id === selectedExam)),
    enabled: !!selectedExam
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const loginMutation = useMutation({
    mutationFn: async ({ nis, password }) => {
      const students = await base44.entities.Student.filter({ nis });
      if (students.length === 0) throw new Error('NIS tidak ditemukan');
      if (password !== DEFAULT_SISWA_PASSWORD) throw new Error('Password salah');
      const s = students[0];
      if (s.tanggal_keluar || s.alasan_keluar) throw new Error('Akun siswa ini sudah tidak aktif. Silakan hubungi pihak sekolah.');
      return s;
    },
    onSuccess: (student) => {
      setLoggedInStudent(student);
      toast.success(`Selamat datang, ${student.nama}!`);
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const submitMutation = useMutation({
    mutationFn: async (data) => {
      const payload = { ...data, siswa_id: loggedInStudent.id };
      // Jika record pemantauan live sudah dibuat saat mulai, perbarui (bukan buat baru)
      if (liveResultIdRef.current) {
        return base44.entities.CBTResult.update(liveResultIdRef.current, payload);
      }
      return base44.entities.CBTResult.create(payload);
    },
    onSuccess: (result) => {
      liveResultIdRef.current = null;
      setCurrentResult(result);
      setExamStarted(false);
      setTimeLeft(0);
      setShowResult(true);
      queryClient.invalidateQueries({ queryKey: ['cbtResults'] });
      queryClient.invalidateQueries({ queryKey: ['completedResults'] });
      toast.success('Ujian berhasil dikumpulkan!');
    }
  });

  useEffect(() => {
    if (examStarted && exam && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [examStarted, timeLeft, exam]);

  // Blokir copy-paste saat ujian berlangsung
  useEffect(() => {
    if (!examStarted) return;

    const blockCopyPaste = (e) => {
      e.preventDefault();
      toast.error('Copy/paste tidak diizinkan saat ujian!');
    };

    document.addEventListener('copy', blockCopyPaste);
    document.addEventListener('cut', blockCopyPaste);
    document.addEventListener('paste', blockCopyPaste);

    return () => {
      document.removeEventListener('copy', blockCopyPaste);
      document.removeEventListener('cut', blockCopyPaste);
      document.removeEventListener('paste', blockCopyPaste);
    };
  }, [examStarted]);

  // Kirim progres pengerjaan ke server agar guru dapat memantau ujian secara live
  useEffect(() => {
    if (!examStarted || !liveResultIdRef.current) return;
    const t = setTimeout(() => {
      base44.entities.CBTResult.update(liveResultIdRef.current, {
        soal_terjawab: Object.keys(answers).length,
        soal_ke: currentQuestionIndex + 1,
        jumlah_pelanggaran: violationCountRef.current,
        log_pelanggaran: JSON.stringify(violationLogsRef.current),
        last_activity: new Date().toISOString(),
      }).catch(() => {});
    }, 600);
    return () => clearTimeout(t);
  }, [examStarted, answers, currentQuestionIndex, violationCount]);

  // Heartbeat agar status peserta tetap terdeteksi aktif
  useEffect(() => {
    if (!examStarted) return;
    const interval = setInterval(() => {
      if (liveResultIdRef.current) {
        base44.entities.CBTResult.update(liveResultIdRef.current, {
          last_activity: new Date().toISOString(),
        }).catch(() => {});
      }
    }, 20000);
    return () => clearInterval(interval);
  }, [examStarted]);

  // Shuffle soal & jawaban setelah questions dimuat
  useEffect(() => {
    if (!examStarted || questions.length === 0 || !exam) return;
    const ordered = exam.acak_soal ? shuffleArray(questions) : [...questions];
    setShuffledQuestions(ordered);
    if (exam.acak_jawaban) {
      const opts = {};
      ordered.forEach(q => {
        const options = ['A', 'B', 'C', 'D', 'E'].filter(o => q[`pilihan_${o.toLowerCase()}`]);
        opts[q.id] = shuffleArray(options);
      });
      setShuffledOptions(opts);
    } else {
      setShuffledOptions({});
    }

    // Inisialisasi timer per soal berdasarkan setting tiap soal
    const timers = {};
    ordered.forEach(q => {
      if (q.gunakan_timer && q.durasi_timer > 0) {
        timers[q.id] = q.durasi_timer;
      }
    });
    setQuestionTimers(timers);
    questionTimersRef.current = timers;
    setExpiredQuestions({});
    expiredQuestionsRef.current = {};
  }, [questions, examStarted, exam]);

  // Timer per soal
  useEffect(() => {
    if (!examStarted) return;
    const displayQuestions = shuffledQuestions.length > 0 ? shuffledQuestions : questions;
    if (displayQuestions.length === 0) return;

    const currentQuestion = displayQuestions[currentQuestionIndex];
    if (!currentQuestion) return;

    // Hanya jalankan timer jika soal ini punya timer aktif
    if (!currentQuestion.gunakan_timer || !currentQuestion.durasi_timer) return;

    // Jika soal sudah expired, tidak perlu timer lagi
    if (expiredQuestionsRef.current[currentQuestion.id]) return;

    if (questionTimerIntervalRef.current) clearInterval(questionTimerIntervalRef.current);

    questionTimerIntervalRef.current = setInterval(() => {
      const currentTime = questionTimersRef.current[currentQuestion.id];
      if (currentTime === undefined) return;

      if (currentTime <= 1) {
        clearInterval(questionTimerIntervalRef.current);
        // Tandai soal sebagai expired
        expiredQuestionsRef.current = { ...expiredQuestionsRef.current, [currentQuestion.id]: true };
        setExpiredQuestions({ ...expiredQuestionsRef.current });
        questionTimersRef.current = { ...questionTimersRef.current, [currentQuestion.id]: 0 };
        setQuestionTimers({ ...questionTimersRef.current });
        toast.error('Waktu soal ini habis! Jawaban terkunci.');

        // Auto pindah ke soal berikutnya jika bukan soal terakhir
        setTimeout(() => {
          setCurrentQuestionIndex(prev => {
            if (prev < displayQuestions.length - 1) return prev + 1;
            return prev;
          });
        }, 1500);
      } else {
        questionTimersRef.current = { ...questionTimersRef.current, [currentQuestion.id]: currentTime - 1 };
        setQuestionTimers({ ...questionTimersRef.current });
      }
    }, 1000);

    return () => clearInterval(questionTimerIntervalRef.current);
  }, [examStarted, currentQuestionIndex, exam, shuffledQuestions, questions]);



  // Buat/segarkan record live agar ujian dapat dipantau real-time oleh guru
  const startLiveTracking = async () => {
    if (!loggedInStudent?.id || !selectedExam) return;
    try {
      const stale = await base44.entities.CBTResult.filter({
        siswa_id: loggedInStudent.id,
        ujian_id: selectedExam,
        status: 'Sedang Mengerjakan',
      });
      for (const r of stale) {
        await base44.entities.CBTResult.delete(r.id);
      }
      const nowIso = new Date().toISOString();
      const created = await base44.entities.CBTResult.create({
        ujian_id: selectedExam,
        siswa_id: loggedInStudent.id,
        waktu_mulai: nowIso,
        status: 'Sedang Mengerjakan',
        jawaban: '{}',
        soal_terjawab: 0,
        soal_ke: 1,
        jumlah_pelanggaran: 0,
        log_pelanggaran: '[]',
        last_activity: nowIso,
      });
      liveResultIdRef.current = created?.id || null;
    } catch {
      liveResultIdRef.current = null;
    }
  };

  const startExam = () => {
    if (!selectedExam) {
      toast.error('Pilih ujian terlebih dahulu');
      return;
    }
    enterFullscreen();
    setExamStarted(true);
    setTimeLeft(exam.durasi * 60);
    setAnswers({});
    setShuffledQuestions([]);
    setShuffledOptions({});
    setCurrentQuestionIndex(0);
    setViolationCount(0);
    setViolationLogs([]);
    setQuestionTimers({});
    setExpiredQuestions({});
    violationCountRef.current = 0;
    violationLogsRef.current = [];
    questionTimersRef.current = {};
    expiredQuestionsRef.current = {};
    liveResultIdRef.current = null;
    startLiveTracking();
  };

  const goToNextQuestion = () => {
    const displayQuestions = showResult ? questions : (shuffledQuestions.length > 0 ? shuffledQuestions : questions);
    if (currentQuestionIndex < displayQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const goToPreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const goToQuestion = (index) => {
    setCurrentQuestionIndex(index);
  };

  const handleAnswer = (questionId, answer) => {
    // Jangan izinkan mengubah jawaban jika soal sudah expired
    if (expiredQuestionsRef.current[questionId]) return;
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleSubmit = async () => {
    // Cek apakah ada soal yang belum dijawab (kecuali yang timernya sudah habis)
    const unansweredCount = questions.filter(q => !answers[q.id] && !expiredQuestionsRef.current[q.id]).length;
    if (unansweredCount > 0) {
      setShowUnansweredAlert(true);
      return;
    }

    await submitExam();
  };

  const submitExam = async () => {

    const waktuMulai = new Date(Date.now() - (exam.durasi * 60 - timeLeft) * 1000);
    const waktuSelesai = new Date();
    
    let jumlahBenar = 0;
    let jumlahSalah = 0;
    let jumlahKosong = 0;
    let totalBobotPG = 0;
    let bobotBenarPG = 0;
    let totalBobotEssay = 0;
    let hasEssay = false;

    questions.forEach(q => {
      const userAnswer = answers[q.id];
      const isWaktuHabis = userAnswer === '__WAKTU_HABIS__';

      if (q.tipe_soal === 'Essay') {
        hasEssay = true;
        totalBobotEssay += q.bobot || 1;
        if (!userAnswer || isWaktuHabis) jumlahKosong++;
      } else {
        totalBobotPG += q.bobot || 1;
        if (!userAnswer) {
          jumlahKosong++;
        } else if (isWaktuHabis) {
          jumlahSalah++;
        } else if (userAnswer === q.jawaban_benar) {
          jumlahBenar++;
          bobotBenarPG += q.bobot || 1;
        } else {
          jumlahSalah++;
        }
      }
    });

    const totalBobot = totalBobotPG + totalBobotEssay;
    const nilaiPG = totalBobot > 0 && totalBobotPG > 0 ? (bobotBenarPG / totalBobot) * 100 : 0;
    const nilaiAkhir = Math.round(nilaiPG);
    const durasiPengerjaan = Math.round((exam.durasi * 60 - timeLeft) / 60);

    await submitMutation.mutateAsync({
      ujian_id: selectedExam,
      waktu_mulai: waktuMulai.toISOString(),
      waktu_selesai: waktuSelesai.toISOString(),
      durasi_pengerjaan: durasiPengerjaan,
      jawaban: JSON.stringify(answers),
      jumlah_benar: jumlahBenar,
      jumlah_salah: jumlahSalah,
      jumlah_kosong: jumlahKosong,
      nilai_pilihan_ganda: Math.round(nilaiPG),
      nilai_essay: 0,
      nilai: nilaiAkhir,
      status_penilaian_essay: hasEssay ? 'Menunggu Penilaian' : 'Tidak Ada Essay',
      status: 'Selesai',
      jumlah_pelanggaran: violationCountRef.current,
      log_pelanggaran: JSON.stringify(violationLogsRef.current)
    });

    // setExamStarted & setTimeLeft setelah result dialog tampil (via onSuccess)
  };

  const handleViolation = (jenis) => {
    const newCount = violationCountRef.current + 1;
    violationCountRef.current = newCount;
    violationLogsRef.current = [
      ...violationLogsRef.current,
      { waktu: new Date().toISOString(), soal_ke: currentQuestionIndex + 1, jenis },
    ];
    setViolationCount(newCount);
    setViolationLogs([...violationLogsRef.current]);
    toast.error(`Pelanggaran ${newCount} dari ${MAX_PELANGGARAN}: ${jenis}`);
  };

  const forceFinishByViolation = async () => {
    if (!exam) return;
    toast.error('Batas pelanggaran tercapai. Ujian dikumpulkan otomatis.');
    await submitExam();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginForm.nis || !loginForm.password) {
      toast.error('NIS dan Password harus diisi');
      return;
    }
    loginMutation.mutate(loginForm);
  };

  const handleLogout = () => {
    setLoggedInStudent(null);
    setLoginForm({ nis: '', password: '' });
    setSelectedExam('');
    setExamStarted(false);
    setAnswers({});
  };

  const stopBarcodeScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
        scannerRef.current = null;
      } catch (err) {
        scannerRef.current = null;
      }
    }
    setShowBarcodeScanner(false);
  };

  const startBarcodeScanner = async () => {
    if (scannerRef.current) {
      await stopBarcodeScanner();
    }

    setShowBarcodeScanner(true);

    setTimeout(async () => {
      try {
        const html5QrCode = new Html5Qrcode("barcode-reader");
        scannerRef.current = html5QrCode;

        const config = {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
          disableFlip: false
        };

        await html5QrCode.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            onBarcodeScanSuccess(decodedText);
          },
          () => {}
        );

        toast.success(`Kamera aktif, arahkan ke kartu ${studentWord.toLowerCase()}`);
      } catch (err) {
        console.error("Error starting scanner:", err);
        scannerRef.current = null;
        setShowBarcodeScanner(false);
        if (err.toString().includes('NotAllowedError')) {
          toast.error('Akses kamera ditolak. Izinkan akses kamera di browser.');
        } else if (err.toString().includes('NotFoundError')) {
          toast.error('Kamera tidak ditemukan');
        } else {
          toast.error('Gagal memulai kamera.');
        }
      }
    }, 100);
  };

  const onBarcodeScanSuccess = async (decodedText) => {
    if (isProcessing) return;
    setIsProcessing(true);

    await stopBarcodeScanner();

    try {
      // Support format STUDENT:id:nis:nisn (kartu pelajar) or plain NIS
      let student = null;
      if (decodedText.startsWith('STUDENT:')) {
        const parts = decodedText.split(':');
        const studentId = parts[1];
        const allStudents = await base44.entities.Student.list();
        student = allStudents.find(s => s.id === studentId);
      } else {
        const students = await base44.entities.Student.filter({ nis: decodedText.trim() });
        student = students[0] || null;
      }

      if (!student) {
        toast.error('NIS tidak ditemukan');
        setIsProcessing(false);
        return;
      }
      setLoggedInStudent(student);
      toast.success(`Selamat datang, ${student.nama}!`);
    } catch (error) {
      toast.error('Gagal login dengan barcode');
    }
    setIsProcessing(false);
  };

  // Auto-login dari FakeLogin (app_identity)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('app_identity');
      if (saved) {
        const identity = JSON.parse(saved);
        if (identity && identity.type === 'Siswa' && identity.id) {
          base44.entities.Student.filter({ id: identity.id }).then(students => {
            if (students && students.length > 0) {
              setLoggedInStudent(students[0]);
            }
          }).catch(() => {});
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    return () => {
      stopBarcodeScanner();
    };
  }, []);

  const renderContent = () => {
    // Login Screen
    if (!loggedInStudent) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#111b21] p-4">
          <div className="w-full max-w-sm">
            <div className="text-center mb-8">
              {schoolProfile?.logo_url ? (
                <img src={schoolProfile.logo_url} alt="Logo" className="mx-auto w-16 h-16 object-contain mb-3" />
              ) : (
                <div className="mx-auto w-16 h-16 bg-[#25d366] rounded-full flex items-center justify-center mb-3">
                  <LogIn className="w-8 h-8 text-white" />
                </div>
              )}
              <h1 className="text-2xl font-bold text-white">{schoolProfile?.nama_sekolah || `Aplikasi ${schoolWord}`}</h1>
              <p className="text-[#8696a0] text-sm mt-1">Masukkan NIS dan Password {studentWord.toLowerCase()} untuk mengikuti ujian</p>
            </div>
            <div className="bg-[#1f2c34] rounded-2xl p-6 shadow-xl">
              <p className="text-white text-center font-bold text-lg mb-5">Login {studentWord} CBT</p>
              <form onSubmit={handleLogin} className="space-y-3">
                <div>
                  <Label className="text-[#8696a0] text-xs uppercase tracking-wide">NIS</Label>
                  <input
                    type="text"
                    placeholder="Masukkan NIS"
                    value={loginForm.nis}
                    onChange={(e) => setLoginForm({ ...loginForm, nis: e.target.value })}
                    autoComplete="off"
                    className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#25d366]"
                  />
                </div>
                <div>
                  <Label className="text-[#8696a0] text-xs uppercase tracking-wide">Password</Label>
                  <input
                    type="password"
                    placeholder="Masukkan Password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    autoComplete="off"
                    className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#25d366]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loginMutation.isPending}
                  className="w-full bg-[#25d366] hover:bg-[#1ebe5c] disabled:opacity-60 text-white font-bold py-2.5 rounded-xl mt-2 flex items-center justify-center gap-2 transition-colors"
                >
                  <LogIn className="w-4 h-4" /> {loginMutation.isPending ? 'Memproses...' : 'Login'}
                </button>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-[#2a3942]" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-[#1f2c34] px-2 text-[#8696a0]">Atau</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={startBarcodeScanner}
                  className="w-full border border-[#2a3942] text-[#8696a0] hover:text-white hover:border-[#25d366] font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <QrCode className="w-4 h-4" /> Login dengan Barcode
                </button>
              </form>
            </div>
          </div>
        </div>
      );
    }

    // Exam Selection Screen
    if (!examStarted) {
      return (
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 flex items-center justify-between bg-white rounded-lg shadow p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{loggedInStudent.nama}</h3>
                <p className="text-sm text-gray-500">NIS: {loggedInStudent.nis}</p>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout}>Logout</Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-6 h-6" />
                Daftar Ujian Aktif
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {exams.length === 0 ? (
                <div className="text-center py-8">
                  <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500">Tidak ada ujian tersedia</p>
                </div>
              ) : (
                <>
                  {/* Active Exams Dropdown */}
                  {exams.filter(e => !completedResults.some(r => r.ujian_id === e.id)).length > 0 && (
                    <div>
                      <Label>Ujian Aktif</Label>
                      <Select value={selectedExam} onValueChange={setSelectedExam}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Pilih ujian aktif" />
                        </SelectTrigger>
                        <SelectContent>
                          {exams.filter(e => !completedResults.some(r => r.ujian_id === e.id)).map(exam => {
                            const subject = subjects.find(s => s.id === exam.mata_pelajaran_id);
                            const kelas = classes.find(c => c.id === exam.kelas_id);
                            return (
                              <SelectItem key={exam.id} value={exam.id}>
                                {subject?.nama_mapel || 'Mata Pelajaran'} - {kelas?.nama_kelas || 'Kelas'}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Completed Exams Dropdown */}
                  {completedResults.length > 0 && (
                    <div>
                      <Label>Ujian yang Sudah Dikerjakan</Label>
                      <Select value={selectedExam} onValueChange={setSelectedExam}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Pilih ujian yang sudah dikerjakan" />
                        </SelectTrigger>
                        <SelectContent>
                          {exams.filter(e => completedResults.some(r => r.ujian_id === e.id)).map(exam => {
                            const subject = subjects.find(s => s.id === exam.mata_pelajaran_id);
                            const kelas = classes.find(c => c.id === exam.kelas_id);
                            return (
                              <SelectItem key={exam.id} value={exam.id}>
                                {subject?.nama_mapel || 'Mata Pelajaran'} - {kelas?.nama_kelas || 'Kelas'}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </>
              )}

              {selectedExam && exam && (() => {
              const myResult = completedResults.find(r => r.ujian_id === exam.id);
              return (
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Left: Exam Details */}
                      <div className="space-y-2">
                        <p><strong>Mata Pelajaran:</strong> {subjects.find(s => s.id === exam.mata_pelajaran_id)?.nama_mapel || 'Mata Pelajaran'}</p>
                        <p><strong>{classWord}:</strong> {classes.find(c => c.id === exam.kelas_id)?.nama_kelas || classWord}</p>
                        <p><strong>Durasi:</strong> {exam.durasi} menit</p>
                        <p><strong>Jumlah Soal:</strong> {exam.jumlah_soal}</p>
                        <p><strong>KKM:</strong> {exam.passing_grade}</p>
                        {exam.keterangan && (
                          <p><strong>Keterangan:</strong> {exam.keterangan}</p>
                        )}
                      </div>
                      
                      {/* Right: Score & Results */}
                      {myResult && (
                        <div className="flex flex-col items-center justify-center bg-white rounded-lg p-6 shadow-sm">
                          {myResult.status_penilaian_essay === 'Menunggu Penilaian' ? (
                            <>
                              <Clock className="w-12 h-12 text-yellow-500 mb-3" />
                              <p className="text-sm font-semibold text-yellow-600 mb-2">Menunggu Penilaian Essay</p>
                              <div className="text-center mb-3">
                                <p className="text-3xl font-bold text-blue-600 mb-1">{myResult.nilai_pilihan_ganda}</p>
                                <p className="text-xs text-gray-500">Nilai Sementara (PG/Benar-Salah)</p>
                              </div>
                              <div className="grid grid-cols-2 gap-4 w-full text-center">
                                <div>
                                  <p className="text-2xl font-bold text-green-600">{myResult.jumlah_benar}</p>
                                  <p className="text-xs text-gray-600">Benar</p>
                                </div>
                                <div>
                                  <p className="text-2xl font-bold text-red-600">{myResult.jumlah_salah}</p>
                                  <p className="text-xs text-gray-600">Salah</p>
                                </div>
                              </div>
                            </>
                          ) : exam.tampilkan_nilai && (
                            <>
                              <div className={`text-6xl font-bold mb-2 ${myResult.nilai >= exam.passing_grade ? 'text-green-600' : 'text-red-600'}`}>
                                {myResult.nilai}
                              </div>
                              <p className={`text-sm font-semibold mb-4 ${myResult.nilai >= exam.passing_grade ? 'text-green-600' : 'text-red-600'}`}>
                                {myResult.nilai >= exam.passing_grade ? 'TUNTAS' : 'TIDAK TUNTAS'}
                              </p>
                              <div className="grid grid-cols-2 gap-4 w-full text-center">
                                <div>
                                  <p className="text-2xl font-bold text-green-600">{myResult.jumlah_benar}</p>
                                  <p className="text-xs text-gray-600">Benar</p>
                                </div>
                                <div>
                                  <p className="text-2xl font-bold text-red-600">{myResult.jumlah_salah}</p>
                                  <p className="text-xs text-gray-600">Salah</p>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
              })()}

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-semibold mb-2">Perhatian:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Pastikan koneksi internet stabil</li>
                      <li>Kerjakan dengan jujur dan mandiri</li>
                      <li>Timer akan berjalan otomatis saat ujian dimulai</li>
                      <li>Ujian akan otomatis terkirim saat waktu habis</li>
                    </ul>
                  </div>
                </div>
              </div>

              {!completedResults.find(r => r.ujian_id === selectedExam) && (
                <Button 
                  onClick={startExam} 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={!selectedExam}
                >
                  Mulai Ujian
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      );
    }

    // Exam Taking Screen
    const displayQuestions = showResult ? questions : (shuffledQuestions.length > 0 ? shuffledQuestions : questions);
    const currentQuestion = displayQuestions[currentQuestionIndex];

    return (
      <div className="max-w-5xl mx-auto">
        {/* Timer Bar */}
        <Card className="mb-4 md:mb-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <CardContent className="py-3 md:py-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-0">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 md:w-5 md:h-5" />
                <span className="font-semibold text-sm md:text-base">Waktu Tersisa:</span>
                <span className="text-xl md:text-2xl font-bold">{formatTime(timeLeft)}</span>
              </div>
              <div className="flex items-center justify-between md:gap-4">
                <div className="text-xs md:text-sm flex items-center gap-3">
                  <span>Soal Terjawab: {Object.keys(answers).length} / {displayQuestions.length}</span>
                  {violationCount > 0 && (
                    <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                      ⚠️ {violationCount}/{MAX_PELANGGARAN} pelanggaran
                    </span>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowQuestionNav(true)}
                  className="bg-white/10 border-white/20 hover:bg-white/20 text-white text-xs md:text-sm"
                >
                  <Grid3x3 className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                  Nomor Soal
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Question Navigation Panel */}
        {showQuestionNav && (
          <Card className="mb-4 md:mb-6">
            <CardHeader className="flex flex-row items-center justify-between py-3 md:py-6">
              <CardTitle className="text-base md:text-lg">Navigasi Nomor Soal</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowQuestionNav(false)}
                className="h-7 w-7 md:h-8 md:w-8 p-0"
              >
                <X className="w-3 h-3 md:w-4 md:h-4" />
              </Button>
            </CardHeader>
            <CardContent className="pb-4 md:pb-6">
              <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
                {displayQuestions.map((q, idx) => {
                  const isAnswered = !!answers[q.id];
                  const isCurrent = idx === currentQuestionIndex;
                  return (
                    <Button
                      key={q.id}
                      onClick={() => goToQuestion(idx)}
                      variant={isCurrent ? "default" : "outline"}
                      className={`h-10 md:h-12 text-xs md:text-sm ${
                        isCurrent 
                          ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                          : isAnswered 
                            ? 'bg-green-500 border-green-600 text-white hover:bg-green-600' 
                            : 'bg-red-50 border-red-300 text-red-600 hover:bg-red-100'
                      }`}
                    >
                      {idx + 1}
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Current Question */}
        {currentQuestion && (
          <Card className={expiredQuestions[currentQuestion.id] ? 'border-red-300 bg-red-50' : ''}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Soal {currentQuestionIndex + 1} dari {displayQuestions.length}</CardTitle>
                {currentQuestion.gunakan_timer && currentQuestion.durasi_timer > 0 && (
                  expiredQuestions[currentQuestion.id] ? (
                    <span className="bg-red-100 text-red-700 text-xs font-bold px-3 py-1 rounded-full">
                      ⏰ Waktu Habis - Terkunci
                    </span>
                  ) : (
                    <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                      (questionTimers[currentQuestion.id] ?? currentQuestion.durasi_timer) <= 10
                        ? 'bg-red-100 text-red-700 animate-pulse'
                        : (questionTimers[currentQuestion.id] ?? currentQuestion.durasi_timer) <= 30
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-blue-100 text-blue-700'
                    }`}>
                      ⏱ {questionTimers[currentQuestion.id] ?? currentQuestion.durasi_timer}s
                    </span>
                  )
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="prose max-w-none">
                <MathHtml html={currentQuestion.pertanyaan} className="text-gray-800" />
                {currentQuestion.gambar_url && (
                  <img src={currentQuestion.gambar_url} alt="Soal" className="my-4 max-h-60 rounded" />
                )}
              </div>

              {currentQuestion.tipe_soal === 'Pilihan Ganda' && (() => {
                const optionKeys = shuffledOptions[currentQuestion.id] || ['A', 'B', 'C', 'D', 'E'].filter(o => currentQuestion[`pilihan_${o.toLowerCase()}`]);
                return (
                  <RadioGroup
                    key={currentQuestion.id}
                    value={answers[currentQuestion.id] || ''}
                    onValueChange={(val) => handleAnswer(currentQuestion.id, val)}
                  >
                    {optionKeys.map((option, optIdx) => {
                      const pilihan = currentQuestion[`pilihan_${option.toLowerCase()}`];
                      if (!pilihan) return null;
                      const label = String.fromCharCode(65 + optIdx);
                      return (
                        <div key={option} className="flex items-center space-x-2 p-3 rounded hover:bg-gray-50 border">
                          <RadioGroupItem value={option} id={`${currentQuestion.id}-${option}`} />
                          <Label htmlFor={`${currentQuestion.id}-${option}`} className="flex-1 cursor-pointer">
                            <span>{label}. </span>
                            <MathHtml as="span" html={pilihan} />
                          </Label>
                        </div>
                      );
                    })}
                  </RadioGroup>
                );
              })()}

              {currentQuestion.tipe_soal === 'Benar/Salah' && (
                <RadioGroup
                  key={currentQuestion.id}
                  value={answers[currentQuestion.id] || ''}
                  onValueChange={(val) => handleAnswer(currentQuestion.id, val)}
                >
                  <div className="flex items-center space-x-2 p-3 rounded hover:bg-gray-50 border">
                    <RadioGroupItem value="Benar" id={`${currentQuestion.id}-benar`} />
                    <Label htmlFor={`${currentQuestion.id}-benar`} className="cursor-pointer">Benar</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded hover:bg-gray-50 border">
                    <RadioGroupItem value="Salah" id={`${currentQuestion.id}-salah`} />
                    <Label htmlFor={`${currentQuestion.id}-salah`} className="cursor-pointer">Salah</Label>
                  </div>
                </RadioGroup>
              )}

              {currentQuestion.tipe_soal === 'Essay' && (
                <Textarea
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                  rows={5}
                  placeholder={expiredQuestions[currentQuestion.id] ? 'Waktu habis - jawaban terkunci' : 'Tulis jawaban Anda di sini...'}
                  disabled={!!expiredQuestions[currentQuestion.id]}
                />
              )}

              {expiredQuestions[currentQuestion.id] && (
                <div className="mt-3 p-3 bg-red-100 border border-red-300 rounded-lg text-red-700 text-sm font-medium text-center">
                  ⏰ Waktu soal ini telah habis. Jawaban tidak dapat diubah.
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Navigation Buttons */}
        <div className="mt-4 md:mt-6 flex items-center justify-between gap-2 md:gap-4">
          <Button
            onClick={goToPreviousQuestion}
            disabled={currentQuestionIndex === 0}
            variant="outline"
            size="lg"
            className="text-xs md:text-sm px-3 md:px-8"
          >
            <ChevronLeft className="w-4 h-4 md:w-5 md:h-5 mr-1 md:mr-2" />
            <span className="hidden sm:inline">Soal </span>Sebelumnya
          </Button>

          {currentQuestionIndex === displayQuestions.length - 1 ? (
            <Button 
              onClick={handleSubmit}
              disabled={submitMutation.isPending}
              className="bg-green-600 hover:bg-green-700 text-xs md:text-sm px-3 md:px-8"
              size="lg"
            >
              <CheckCircle className="w-4 h-4 md:w-5 md:h-5 mr-1 md:mr-2" />
              {submitMutation.isPending ? 'Mengirim...' : 'Selesai'}
            </Button>
          ) : (
            <Button
              onClick={goToNextQuestion}
              disabled={currentQuestionIndex === displayQuestions.length - 1}
              variant="outline"
              size="lg"
              className="text-xs md:text-sm px-3 md:px-8"
            >
              <span className="hidden sm:inline">Soal </span>Selanjutnya
              <ChevronRight className="w-4 h-4 md:w-5 md:h-5 ml-1 md:ml-2" />
            </Button>
          )}
        </div>

        {/* Penjaga keamanan ujian: layar penuh, deteksi pindah tab/aplikasi, batas pelanggaran */}
        <ExamSecurityGuard
          active={examStarted && !showResult}
          violationCount={violationCount}
          maxViolations={MAX_PELANGGARAN}
          onViolation={handleViolation}
          onForceFinish={forceFinishByViolation}
        />

        {/* Unanswered Questions Alert */}
        <AlertDialog open={showUnansweredAlert} onOpenChange={setShowUnansweredAlert}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Perhatian</AlertDialogTitle>
              <AlertDialogDescription>
                Masih ada {questions.filter(q => !answers[q.id] && !expiredQuestionsRef.current[q.id]).length} soal yang belum dijawab.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <Button onClick={() => setShowUnansweredAlert(false)} className="w-full">
                Kembali ke Soal
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Result Dialog */}
        <Dialog open={showResult} onOpenChange={setShowResult}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ujian Selesai!</DialogTitle>
            </DialogHeader>
            {currentResult && (
              <div className="space-y-4">
                {currentResult.status_penilaian_essay === 'Menunggu Penilaian' ? (
                  <div className="text-center py-6">
                    <Clock className="w-16 h-16 text-yellow-500 mx-auto mb-3" />
                    <p className="text-lg font-semibold text-gray-800">Ujian telah dikumpulkan!</p>
                    <p className="text-yellow-600 text-sm mt-2 font-medium">⏳ Menunggu penilaian essay dari guru</p>
                    <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-gray-700 mb-2">
                        <strong>Nilai Sementara (Pilihan Ganda):</strong> {currentResult.nilai_pilihan_ganda}
                      </p>
                      <p className="text-xs text-gray-500">
                        Nilai akhir akan ditambahkan dengan nilai essay setelah dinilai oleh guru
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-4 text-center bg-gray-50 rounded-lg p-4">
                      <div>
                        <p className="text-2xl font-bold text-green-600">{currentResult.jumlah_benar}</p>
                        <p className="text-sm text-gray-600">Benar</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-red-600">{currentResult.jumlah_salah}</p>
                        <p className="text-sm text-gray-600">Salah</p>
                      </div>
                    </div>
                  </div>
                ) : exam?.tampilkan_nilai ? (
                  <>
                    <div className="text-center py-4">
                      <div className={`text-7xl font-bold ${currentResult.nilai >= exam.passing_grade ? 'text-green-600' : 'text-red-600'}`}>
                        {currentResult.nilai}
                      </div>
                      <p className={`text-lg font-semibold mt-2 ${currentResult.nilai >= exam.passing_grade ? 'text-green-600' : 'text-red-600'}`}>
                        {currentResult.nilai >= exam.passing_grade ? '✅ TUNTAS' : '❌ TIDAK TUNTAS'}
                      </p>
                      <p className="text-gray-500 text-sm mt-1">KKM: {exam.passing_grade}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-center bg-gray-50 rounded-lg p-4">
                      <div>
                        <p className="text-2xl font-bold text-green-600">{currentResult.jumlah_benar}</p>
                        <p className="text-sm text-gray-600">Benar</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-red-600">{currentResult.jumlah_salah}</p>
                        <p className="text-sm text-gray-600">Salah</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-500">{currentResult.jumlah_kosong}</p>
                        <p className="text-sm text-gray-600">Kosong</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-3" />
                    <p className="text-lg font-semibold text-gray-800">Ujian telah dikumpulkan!</p>
                    <p className="text-gray-500 text-sm mt-1">Hasil nilai akan diumumkan oleh guru.</p>
                  </div>
                )}


                {exam?.tampilkan_pembahasan && (
                  <div className="space-y-3 max-h-64 overflow-y-auto border rounded-lg p-3">
                    <p className="font-semibold text-gray-700">Pembahasan:</p>
                    {displayQuestions.map((q, idx) => (
                      <div key={q.id} className="text-sm border-b pb-2">
                        <p className="font-medium">Soal {idx + 1}: Jawaban benar = <span className="text-green-600 font-bold">{q.jawaban_benar}</span></p>
                        {answers[q.id] && answers[q.id] !== q.jawaban_benar && (
                          <p className="text-red-500">Jawaban Anda: {answers[q.id]}</p>
                        )}
                        {q.pembahasan && <MathHtml html={q.pembahasan} className="text-gray-600 mt-1" />}
                      </div>
                    ))}
                  </div>
                )}

                <Button onClick={() => {
                  setShowResult(false);
                  setSelectedExam('');
                  setAnswers({});
                  setShuffledQuestions([]);
                  setShuffledOptions({});
                }} className="w-full bg-blue-600 hover:bg-blue-700">
                  Kembali
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  };

  return (
    <>
      <StudentBackButton />
      {renderContent()}

      {/* Barcode Scanner Dialog - selalu di level komponen agar tidak unmount saat login */}
      <Dialog open={showBarcodeScanner} onOpenChange={(open) => {
        if (!open) stopBarcodeScanner();
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Scan Barcode NIS</DialogTitle>
          </DialogHeader>
          <div className="w-full">
            <div className="relative">
              <div 
                id="barcode-reader" 
                className="rounded-lg overflow-hidden border-2 border-blue-500"
                style={{ width: '100%', maxHeight: '300px' }}
              />
              <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/50 to-transparent p-3">
                <p className="text-white text-center text-sm font-semibold">
                  Arahkan ke Barcode pada Kartu {studentWord}
                </p>
              </div>
            </div>
            <Button 
              onClick={stopBarcodeScanner} 
              variant="outline"
              className="w-full mt-4 border-red-200 text-red-600 hover:bg-red-50"
            >
              <XCircle className="w-4 h-4 mr-2" />
              Tutup
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}