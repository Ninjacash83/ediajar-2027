import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Html5Qrcode } from 'html5-qrcode';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Camera, CheckCircle2, XCircle, Scan, QrCode, Download, Copy, Check, ExternalLink, Cpu, Wifi } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import QRCode from 'qrcode.react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function BarcodeAttendance() {
  const { t, classWord, studentWord, teacherWord } = useSchoolTerminology();
  const [selectedClass, setSelectedClass] = useState('all');
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanned, setLastScanned] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanType, setScanType] = useState('masuk'); // 'masuk' or 'pulang'
  const [attendanceType, setAttendanceType] = useState('siswa'); // 'siswa' or 'guru'
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);
  const qrRef = useRef();
  const lastScanRef = useRef({ content: null, time: 0 });
  const SCAN_COOLDOWN_MS = 3000;
  
  const queryClient = useQueryClient();
  const today = format(new Date(), 'yyyy-MM-dd');
  const { isViewOnly } = usePageLock('barcode_attendance');

  // Function to play beep sound
  const playBeep = () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800; // Frequency in Hz
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1);
  };

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const { data: appSettings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
    staleTime: 30000,
  });

  const { data: attendances = [] } = useQuery({
    queryKey: ['studentAttendances', today],
    queryFn: () => base44.entities.StudentAttendance.filter({ tanggal: today }),
    staleTime: 10000,
  });

  const { data: teacherAttendances = [] } = useQuery({
    queryKey: ['teacherAttendances', today],
    queryFn: () => base44.entities.TeacherAttendance.filter({ tanggal: today }),
    staleTime: 10000,
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.StudentAttendance.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentAttendances'] })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.StudentAttendance.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentAttendances'] })
  });

  const createTeacherMutation = useMutation({
    mutationFn: (data) => base44.entities.TeacherAttendance.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teacherAttendances'] })
  });

  const updateTeacherMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TeacherAttendance.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teacherAttendances'] })
  });

  // Kirim notifikasi WhatsApp presensi (fire-and-forget, tidak memblokir UI)
  const notifyAttendance = (payload) => {
    base44.functions.invoke('sendAttendanceNotification', payload).catch(err =>
      console.error('WhatsApp notification failed:', err)
    );
  };

  const startScanning = async () => {
    if (html5QrCodeRef.current) {
      await stopScanning();
    }

    setIsScanning(true);

    // Wait for DOM to render the qr-reader element
    setTimeout(async () => {
      try {
        const html5QrCode = new Html5Qrcode("qr-reader");
        html5QrCodeRef.current = html5QrCode;

        const config = {
          fps: 20,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
          disableFlip: false,
          experimentalFeatures: { useBarCodeDetectorIfSupported: true }
        };

        // Request camera permission and start
        await html5QrCode.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            onScanSuccess(decodedText);
          },
          () => {
            // Ignore scan errors
          }
        );

        toast.success('Kamera aktif, arahkan ke QR code');
      } catch (err) {
        console.error("Error starting scanner:", err);
        html5QrCodeRef.current = null;
        setIsScanning(false);
        
        if (err.toString().includes('NotAllowedError')) {
          toast.error('Akses kamera ditolak. Izinkan akses kamera di browser.');
        } else if (err.toString().includes('NotFoundError')) {
          toast.error('Kamera tidak ditemukan');
        } else {
          toast.error('Gagal memulai kamera. Pastikan browser mendukung kamera.');
        }
      }
    }, 100);
  };

  const stopScanning = async () => {
    if (html5QrCodeRef.current) {
      try {
        if (isScanning) {
          await html5QrCodeRef.current.stop();
        }
        html5QrCodeRef.current.clear();
        html5QrCodeRef.current = null;
        setIsScanning(false);
      } catch (err) {
        console.error("Error stopping scanner:", err);
        setIsScanning(false);
      }
    }
  };

  const onScanSuccess = async (decodedText) => {
    // Debounce: ignore identical scans within cooldown period
    const now = Date.now();
    if (
      lastScanRef.current.content === decodedText &&
      (now - lastScanRef.current.time) < SCAN_COOLDOWN_MS
    ) {
      return;
    }
    // Prevent duplicate scans while processing
    if (isProcessing) {
      return;
    }

    lastScanRef.current = { content: decodedText, time: now };
    setIsProcessing(true);

    try {
      // Check if it's a teacher or student scan
      const isTeacherScan = decodedText.startsWith('GURU-');
      
      if (attendanceType === 'guru' || isTeacherScan) {
        await processTeacherScan(decodedText);
      } else {
        await processStudentScan(decodedText);
      }
    } catch (error) {
      console.error('Error processing scan:', error);
      toast.error('Terjadi kesalahan saat memproses scan');
    } finally {
      setIsProcessing(false);
    }
  };

  const processStudentScan = async (decodedText) => {
    // Parse QR code from student card format: STUDENT:id:nis:nisn
    let student = null;
    
    if (decodedText.startsWith('STUDENT:')) {
      const parts = decodedText.split(':');
      const studentId = parts[1];
      student = students.find(s => s.id === studentId);
    } else {
      // Fallback: check if it's NIS or NISN directly
      student = students.find(s => 
        s.nis === decodedText || 
        s.nisn === decodedText
      );
    }

    if (!student) {
      toast.error(`${t('Siswa')} dengan kode ${decodedText} tidak ditemukan`);
      setLastScanned({
        student: { nama: 'Tidak Dikenal' },
        time: new Date(),
        status: 'error',
        type: 'siswa'
      });
      return;
    }

      // Auto-detect class from student data
      const studentClass = classes.find(c => c.id === student.kelas_id);
      const className = studentClass?.nama_kelas || `${classWord} tidak ditemukan`;

      // Use cached attendance data first (fast path), fallback to DB only if needed
      const cachedAttendances = queryClient.getQueryData(['studentAttendances', today]) || [];
      let freshAttendances = cachedAttendances.filter(
        a => a.siswa_id === student.id && a.kelas_id === student.kelas_id && a.tanggal === today
      );
      
      // If not in cache, fetch from DB
      if (freshAttendances.length === 0) {
        freshAttendances = await base44.entities.StudentAttendance.filter({ 
          tanggal: today,
          siswa_id: student.id,
          kelas_id: student.kelas_id
        });
      }
      
      const currentTime = format(new Date(), 'HH:mm');
      
      // Check if already recorded today
      if (freshAttendances.length > 0) {
        // Delete any duplicate records (keep only the first one)
        if (freshAttendances.length > 1) {
          for (let i = 1; i < freshAttendances.length; i++) {
            await base44.entities.StudentAttendance.delete(freshAttendances[i].id);
          }
        }
        
        const existingRecord = freshAttendances[0];
        
        // Update based on scan type
        if (scanType === 'masuk') {
          if (existingRecord.jam_masuk) {
            playBeep();
            toast.info(`ℹ ${student.nama} (${className}) — ANDA SUDAH MELAKUKAN PRESENSI MASUK (${existingRecord.jam_masuk})`, {
              duration: 3000,
            });
          } else {
            await updateMutation.mutateAsync({
              id: existingRecord.id,
              data: { ...existingRecord, jam_masuk: currentTime }
            });
            notifyAttendance({ type: 'siswa', personId: student.id, scanType, time: currentTime, kelas_id: student.kelas_id, className });
            playBeep();
            toast.success(`✓ ${student.nama} (${className}) — PRESENSI MASUK BERHASIL ${currentTime}`, {
              duration: 3000,
            });
          }
        } else {
          if (existingRecord.jam_pulang) {
            playBeep();
            toast.info(`ℹ ${student.nama} (${className}) — ANDA SUDAH MELAKUKAN PRESENSI PULANG (${existingRecord.jam_pulang})`, {
              duration: 3000,
            });
          } else {
            await updateMutation.mutateAsync({
              id: existingRecord.id,
              data: { ...existingRecord, jam_pulang: currentTime }
            });
            notifyAttendance({ type: 'siswa', personId: student.id, scanType, time: currentTime, kelas_id: student.kelas_id, className });
            playBeep();
            toast.success(`✓ ${student.nama} (${className}) — PRESENSI PULANG BERHASIL ${currentTime}`, {
              duration: 3000,
            });
          }
        }
        
        setLastScanned({
          student: { ...student, className },
          time: new Date(),
          status: 'success',
          scanType,
          type: 'siswa',
          foto_url: student.foto_url || null
        });
        } else {
        // Create new attendance record
        const data = {
          siswa_id: student.id,
          kelas_id: student.kelas_id,
          tanggal: today,
          status: 'Hadir',
          ...(scanType === 'masuk' ? { jam_masuk: currentTime } : { jam_pulang: currentTime })
        };

        await createMutation.mutateAsync(data);
        queryClient.invalidateQueries({ queryKey: ['studentAttendances'] });
        notifyAttendance({ type: 'siswa', personId: student.id, scanType, time: currentTime, kelas_id: student.kelas_id, className });

        playBeep();
        toast.success(`✓ ${student.nama} (${className}) — PRESENSI ${scanType.toUpperCase()} BERHASIL ${currentTime}`, {
          duration: 3000,
        });

        setLastScanned({
          student: { ...student, className },
          time: new Date(),
          status: 'success',
          scanType,
          type: 'siswa',
          foto_url: student.foto_url || null
        });
        }
        };

        const processTeacherScan = async (decodedText) => {
        // Format: GURU-{id}-{nip}
        let teacherId = null;

        if (decodedText.startsWith('GURU-')) {
        const parts = decodedText.split('-');
        teacherId = parts[1];
        } else {
        teacherId = decodedText;
        }

        // Use cached teacher data (already loaded)
        let teacher = teachers.find(t => t.id === teacherId);
        if (!teacher) {
          teacher = teachers.find(t => t.nip === teacherId || t.nik === teacherId);
        }

        // Use cached attendance, fallback to DB
        const cachedTeacherAtt = queryClient.getQueryData(['teacherAttendances', today]) || [];
        let freshAttendances = cachedTeacherAtt.filter(
          a => a.guru_id === (teacher?.id || teacherId) && a.tanggal === today
        );
        if (freshAttendances.length === 0 && teacher) {
          freshAttendances = await base44.entities.TeacherAttendance.filter({ 
            tanggal: today,
            guru_id: teacher.id
          });
        }

        if (!teacher) {
        toast.error(`❌ ${t('Guru')} tidak ditemukan`);
        setLastScanned({
          student: { nama: 'Tidak Dikenal' },
          time: new Date(),
          status: 'error',
          type: 'guru'
        });
        return;
        }

        const currentTime = format(new Date(), 'HH:mm');

        if (freshAttendances.length > 0) {
        if (freshAttendances.length > 1) {
          for (let i = 1; i < freshAttendances.length; i++) {
            await base44.entities.TeacherAttendance.delete(freshAttendances[i].id);
          }
        }

        const existingRecord = freshAttendances[0];

        if (scanType === 'masuk') {
          if (existingRecord.jam_masuk) {
            playBeep();
            toast.info(`ℹ ${teacher.nama} — ANDA SUDAH MELAKUKAN PRESENSI MASUK (${existingRecord.jam_masuk})`, { duration: 3000 });
          } else {
            await updateTeacherMutation.mutateAsync({
              id: existingRecord.id,
              data: { ...existingRecord, jam_masuk: currentTime }
            });
            notifyAttendance({ type: 'guru', personId: teacher.id, scanType, time: currentTime });
            playBeep();
            toast.success(`✓ ${teacher.nama} — PRESENSI MASUK BERHASIL ${currentTime}`, { duration: 3000 });
          }
        } else {
          if (existingRecord.jam_pulang) {
            playBeep();
            toast.info(`ℹ ${teacher.nama} — ANDA SUDAH MELAKUKAN PRESENSI PULANG (${existingRecord.jam_pulang})`, { duration: 3000 });
          } else {
            await updateTeacherMutation.mutateAsync({
              id: existingRecord.id,
              data: { ...existingRecord, jam_pulang: currentTime }
            });
            notifyAttendance({ type: 'guru', personId: teacher.id, scanType, time: currentTime });
            playBeep();
            toast.success(`✓ ${teacher.nama} — PRESENSI PULANG BERHASIL ${currentTime}`, { duration: 3000 });
          }
        }

        setLastScanned({
          student: { nama: teacher.nama, jabatan: teacher.jabatan },
          time: new Date(),
          status: 'success',
          scanType,
          type: 'guru',
          foto_url: teacher.foto_url || null
        });
        } else {
        const data = {
          guru_id: teacher.id,
          tanggal: today,
          status: 'Hadir',
          ...(scanType === 'masuk' ? { jam_masuk: currentTime } : { jam_pulang: currentTime })
        };

        await createTeacherMutation.mutateAsync(data);
        await queryClient.invalidateQueries({ queryKey: ['teacherAttendances'] });
        notifyAttendance({ type: 'guru', personId: teacher.id, scanType, time: currentTime });

        playBeep();
        toast.success(`✓ ${teacher.nama} — PRESENSI ${scanType.toUpperCase()} BERHASIL ${currentTime}`, { duration: 3000 });

        setLastScanned({
          student: { nama: teacher.nama, jabatan: teacher.jabatan },
          time: new Date(),
          status: 'success',
          scanType,
          type: 'guru',
          foto_url: teacher.foto_url || null
        });
        }
        };

  const onScanError = (err) => {
    // Ignore scanning errors (normal when no QR code in view)
  };

  const standaloneUrl = `${window.location.origin}${createPageUrl('StandaloneBarcodeAttendance')}`;

  const downloadQRCode = () => {
    const canvas = document.getElementById('qr-code-canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'qr-code-absensi-barcode.png';
      link.href = url;
      link.click();
      toast.success('QR Code berhasil didownload');
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(standaloneUrl);
    setCopied(true);
    toast.success('Link berhasil disalin');
    setTimeout(() => setCopied(false), 2000);
  };

  const openStandalonePage = () => {
    window.open(standaloneUrl, '_blank');
  };

  useEffect(() => {
    // Subscribe to real-time attendance updates
    const unsubscribeStudent = base44.entities.StudentAttendance.subscribe((event) => {
      queryClient.invalidateQueries({ queryKey: ['studentAttendances'] });
    });

    const unsubscribeTeacher = base44.entities.TeacherAttendance.subscribe((event) => {
      queryClient.invalidateQueries({ queryKey: ['teacherAttendances'] });
    });

    return () => {
      stopScanning();
      unsubscribeStudent();
      unsubscribeTeacher();
    };
  }, []);

  // Filter unique students only (prevent duplicate counting)
  const todayAttendance = attendances
    .filter(a => a.tanggal === today && (selectedClass === 'all' || a.kelas_id === selectedClass))
    .reduce((unique, attendance) => {
      // Keep only first occurrence of each student
      if (!unique.find(a => a.siswa_id === attendance.siswa_id)) {
        unique.push(attendance);
      }
      return unique;
    }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader 
        title="📷 Absensi Barcode"
        description={`Scan barcode/QR code untuk mencatat kehadiran ${studentWord.toLowerCase()}`}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        {appSettings?.rfid_ip_address ? (
          <div className="flex items-center gap-2 px-3 py-2 bg-cyan-50 border border-cyan-200 rounded-lg">
            <Cpu className="w-4 h-4 text-cyan-600 flex-shrink-0" />
            <div className="text-sm">
              <span className="text-gray-600">Mesin RFID: </span>
              <span className="font-semibold text-cyan-700">{appSettings.rfid_machine_name || 'RFID'}</span>
              <span className="text-gray-400 mx-1">•</span>
              <Wifi className="w-3 h-3 text-cyan-600 inline mb-0.5" />
              <span className="font-mono text-cyan-700 ml-1">{appSettings.rfid_ip_address}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
            <Cpu className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span className="text-sm text-gray-500">Belum ada IP mesin RFID — atur di Pengaturan</span>
          </div>
        )}
        <Button
          onClick={() => setShowQR(true)}
          variant="outline"
        >
          <QrCode className="w-4 h-4 mr-2" />
          QR Code
        </Button>
      </div>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <Label>Jenis Absensi</Label>
              <Select value={attendanceType} onValueChange={setAttendanceType} disabled={isScanning}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="siswa">👨‍🎓 {t('Siswa')}</SelectItem>
                  <SelectItem value="guru">👨‍🏫 {t('Guru')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>{`Filter ${classWord} (Khusus ${t('Siswa')})`}</Label>
              <Select 
                value={selectedClass} 
                onValueChange={setSelectedClass} 
                disabled={isScanning || attendanceType === 'guru'}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={`Semua ${classWord}`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{`📚 Semua ${classWord}`}</SelectItem>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Tipe Absensi</Label>
              <Select value={scanType} onValueChange={setScanType} disabled={isScanning}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="masuk">🟢 Absen Masuk</SelectItem>
                  <SelectItem value="pulang">🔴 Absen Pulang</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Kehadiran Hari Ini {selectedClass !== 'all' && `(${classes.find(c => c.id === selectedClass)?.nama_kelas})`}
              </p>
              <p className="text-2xl font-bold text-emerald-600">{todayAttendance.length} {studentWord}</p>
            </div>
            <Badge className="bg-blue-50 text-blue-700 text-sm px-3 py-2">
              {format(new Date(), 'EEEE, dd MMMM yyyy', { locale: id })}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Kolom Kiri: Kamera Scanner */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-lg mb-4 text-center">Scanner Kehadiran</h3>
            <div className="flex flex-col items-center">
              {!isScanning ? (
                <div className="text-center py-8">
                  <div className="mb-4 inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-50">
                    <Camera className="w-10 h-10 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Siap untuk Scan</h3>
                  <p className="text-gray-500 text-sm mb-4">
                    Arahkan kamera ke QR Code atau Barcode {attendanceType === 'siswa' ? studentWord.toLowerCase() : teacherWord.toLowerCase()}
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center mb-4">
                    <Badge className={cn(
                      "text-sm px-3 py-1",
                      attendanceType === 'siswa' ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
                    )}>
                      {attendanceType === 'siswa' ? `👨‍🎓 Mode ${studentWord}` : `👨‍🏫 Mode ${teacherWord}`}
                    </Badge>
                    <Badge className={cn(
                      "text-sm px-3 py-1",
                      scanType === 'masuk' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    )}>
                      {scanType === 'masuk' ? '🟢 Absen Masuk' : '🔴 Absen Pulang'}
                    </Badge>
                  </div>
                  <Button 
                    onClick={startScanning} 
                    size="lg"
                    className="bg-blue-600 hover:bg-blue-700"
                    disabled={isViewOnly}
                  >
                    <Scan className="w-5 h-5 mr-2" />
                    {isViewOnly ? 'Mode Hanya Lihat' : 'Mulai Scan'}
                  </Button>
                  {isViewOnly && (
                    <p className="text-xs text-amber-600 mt-3">
                      Mode hanya lihat aktif
                    </p>
                  )}
                </div>
              ) : (
                <div className="w-full">
                  <div className="relative">
                    <div 
                      id="qr-reader" 
                      className="rounded-lg overflow-hidden border-4 border-blue-500 shadow-lg"
                      style={{ width: '100%', maxHeight: '400px' }}
                    />
                    <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/50 to-transparent p-3">
                      <p className="text-white text-center text-sm font-semibold">
                        Posisikan QR Code dalam frame
                      </p>
                    </div>
                  </div>
                  <Button 
                    onClick={stopScanning} 
                    variant="outline"
                    size="sm"
                    className="w-full mt-4 border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Hentikan Scan
                  </Button>
                </div>
              )}
            </div>

            {lastScanned && (
              <div className={`mt-4 p-3 rounded-lg border-2 ${
                lastScanned.status === 'success' 
                  ? 'bg-emerald-50 border-emerald-200' 
                  : lastScanned.status === 'duplicate'
                  ? 'bg-blue-50 border-blue-200'
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center gap-3">
                  {lastScanned.status === 'success' || lastScanned.status === 'duplicate' ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600" />
                  )}
                  <div className="flex-1">
                    <p className={`font-semibold text-sm ${
                      lastScanned.status === 'success' || lastScanned.status === 'duplicate' ? 'text-emerald-800' : 'text-red-800'
                    }`}>
                      {lastScanned.student.nama}
                    </p>
                    <p className="text-xs text-gray-600">
                      {lastScanned.type === 'guru' && lastScanned.student.jabatan && (
                        <span>{lastScanned.student.jabatan} • </span>
                      )}
                      {lastScanned.status === 'success' || lastScanned.status === 'duplicate' ? 
                        `Absen ${lastScanned.scanType} tercatat` : 'Gagal menyimpan'} • {format(lastScanned.time, 'HH:mm:ss')}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Kolom Kanan: Status Kehadiran */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-lg mb-4 text-center">Status Kehadiran</h3>
            
            {lastScanned && lastScanned.status === 'success' ? (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-2xl p-6 shadow-xl">
                  <div className="flex items-center justify-center mb-4">
                    {lastScanned.foto_url ? (
                      <img
                        src={lastScanned.foto_url}
                        alt={lastScanned.student.nama}
                        loading="lazy"
                        className="w-24 h-24 rounded-full object-cover border-4 border-white/40 shadow-lg"
                      />
                    ) : (
                      <div className="bg-white/20 rounded-full p-3">
                        <CheckCircle2 className="w-12 h-12" />
                      </div>
                    )}
                  </div>
                  
                  <div className="text-center mb-4">
                    <p className="text-xs opacity-90 mb-1">
                      {lastScanned.type === 'siswa' ? studentWord : teacherWord}
                    </p>
                    <h2 className="text-2xl font-bold mb-1">{lastScanned.student.nama}</h2>
                    {lastScanned.type === 'siswa' && lastScanned.student.className && (
                      <p className="text-base opacity-95">{lastScanned.student.className}</p>
                    )}
                    {lastScanned.type === 'guru' && lastScanned.student.jabatan && (
                      <p className="text-base opacity-95">{lastScanned.student.jabatan}</p>
                    )}
                  </div>

                  <div className="bg-white/20 rounded-xl p-3 backdrop-blur-sm mb-3">
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div>
                        <p className="text-xs opacity-80 mb-1">Jam Masuk</p>
                        <p className="text-xl font-bold">
                          {(() => {
                            if (lastScanned.type === 'siswa') {
                              const att = todayAttendance.find(a => a.siswa_id === students.find(s => s.nama === lastScanned.student.nama)?.id);
                              return att?.jam_masuk || '-';
                            } else {
                              const att = teacherAttendances.find(a => 
                                a.tanggal === today && 
                                teachers.find(t => t.id === a.guru_id)?.nama === lastScanned.student.nama
                              );
                              return att?.jam_masuk || '-';
                            }
                          })()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs opacity-80 mb-1">Jam Pulang</p>
                        <p className="text-xl font-bold">
                          {(() => {
                            if (lastScanned.type === 'siswa') {
                              const att = todayAttendance.find(a => a.siswa_id === students.find(s => s.nama === lastScanned.student.nama)?.id);
                              return att?.jam_pulang || '-';
                            } else {
                              const att = teacherAttendances.find(a => 
                                a.tanggal === today && 
                                teachers.find(t => t.id === a.guru_id)?.nama === lastScanned.student.nama
                              );
                              return att?.jam_pulang || '-';
                            }
                          })()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-2 pt-2">
                    <Badge className="bg-white text-emerald-700 text-base px-3 py-1">
                      ✓ HADIR
                    </Badge>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-sm text-gray-600">
                    Total Kehadiran Hari Ini: <span className="font-bold text-emerald-600">{todayAttendance.length}</span>
                    {attendanceType === 'siswa' && ` ${selectedClass !== 'all' ? `dari kelas ${classes.find(c => c.id === selectedClass)?.nama_kelas}` : 'siswa'}`}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                  <Scan className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500 text-base mb-1">Belum ada scan</p>
                <p className="text-sm text-gray-400 mb-4">
                  Scan QR Code/Barcode untuk melihat status kehadiran
                </p>
                <div className="bg-blue-50 rounded-lg p-3 text-center w-full">
                  <p className="text-sm text-gray-600">
                    Total Kehadiran Hari Ini: <span className="font-bold text-blue-600">{todayAttendance.length}</span>
                    {attendanceType === 'siswa' && ` ${selectedClass !== 'all' ? `dari kelas ${classes.find(c => c.id === selectedClass)?.nama_kelas}` : 'siswa'}`}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* QR Code Dialog */}
      <Dialog open={showQR} onOpenChange={setShowQR}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code Halaman Absensi Barcode</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-white p-6 rounded-lg flex justify-center border-2 border-gray-200">
              <QRCode id="qr-code-canvas" value={standaloneUrl} size={256} level="H" />
            </div>
            
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                Scan QR Code atau akses link untuk membuka halaman absensi standalone
              </p>
              
              {/* Link with Copy Button */}
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <Input
                  value={standaloneUrl}
                  readOnly
                  className="bg-white text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={copyLink}
                  className="flex-shrink-0"
                >
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={downloadQRCode}
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download QR
                </Button>
                <Button
                  type="button"
                  onClick={openStandalonePage}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Buka Halaman
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}