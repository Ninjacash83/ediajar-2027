import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Html5Qrcode } from 'html5-qrcode';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Camera, CheckCircle2, XCircle, Scan } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function StandaloneBarcodeAttendance() {
  const { t, classWord, studentWord, teacherWord } = useSchoolTerminology();
  const [selectedClass, setSelectedClass] = useState('all');
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanned, setLastScanned] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanType, setScanType] = useState('masuk');
  const [attendanceType, setAttendanceType] = useState('siswa');
  const html5QrCodeRef = useRef(null);
  const lastScanRef = useRef({ content: null, time: 0 });
  const SCAN_COOLDOWN_MS = 3000;

  const { isViewOnly } = usePageLock('standalone_barcode_attendance');
  const queryClient = useQueryClient();
  const today = format(new Date(), 'yyyy-MM-dd');

  // Function to play beep sound
  const playBeep = () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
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

  const startScanning = async () => {
    if (html5QrCodeRef.current) {
      await stopScanning();
    }

    setIsScanning(true);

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

        await html5QrCode.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            onScanSuccess(decodedText);
          },
          () => {}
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
    const now = Date.now();
    if (
      lastScanRef.current.content === decodedText &&
      (now - lastScanRef.current.time) < SCAN_COOLDOWN_MS
    ) {
      return;
    }
    if (isProcessing) {
      return;
    }

    lastScanRef.current = { content: decodedText, time: now };
    setIsProcessing(true);

    try {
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
    let student = null;

    if (decodedText.startsWith('STUDENT:')) {
      const parts = decodedText.split(':');
      const studentId = parts[1];
      student = students.find(s => s.id === studentId);
    } else {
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

    const studentClass = classes.find(c => c.id === student.kelas_id);
    const className = studentClass?.nama_kelas || `${classWord} tidak ditemukan`;

    // Use cached attendance data first (fast path), fallback to DB only if needed
    const cachedAttendances = queryClient.getQueryData(['studentAttendances', today]) || [];
    let freshAttendances = cachedAttendances.filter(
      a => a.siswa_id === student.id && a.kelas_id === student.kelas_id && a.tanggal === today
    );

    if (freshAttendances.length === 0) {
      freshAttendances = await base44.entities.StudentAttendance.filter({
        tanggal: today,
        siswa_id: student.id,
        kelas_id: student.kelas_id
      });
    }

    const currentTime = format(new Date(), 'HH:mm');

    if (freshAttendances.length > 0) {
      if (freshAttendances.length > 1) {
        for (let i = 1; i < freshAttendances.length; i++) {
          await base44.entities.StudentAttendance.delete(freshAttendances[i].id);
        }
      }

      const existingRecord = freshAttendances[0];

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
      const data = {
        siswa_id: student.id,
        kelas_id: student.kelas_id,
        tanggal: today,
        status: 'Hadir',
        ...(scanType === 'masuk' ? { jam_masuk: currentTime } : { jam_pulang: currentTime })
      };

      await createMutation.mutateAsync(data);
      queryClient.invalidateQueries({ queryKey: ['studentAttendances'] });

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

  useEffect(() => {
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

  const todayAttendance = attendances
    .filter(a => a.tanggal === today && (selectedClass === 'all' || a.kelas_id === selectedClass))
    .reduce((unique, attendance) => {
      if (!unique.find(a => a.siswa_id === attendance.siswa_id)) {
        unique.push(attendance);
      }
      return unique;
    }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">📷 Absensi Barcode</h1>
            <p className="text-sm text-gray-500">Scan QR Code untuk mencatat kehadiran</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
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
          <Card>
            <CardContent className="p-6">
            <div className="flex flex-col items-center">
              {!isScanning ? (
                <div className="text-center py-12">
                  <div className="mb-6 inline-flex items-center justify-center w-24 h-24 rounded-full bg-blue-50">
                    <Camera className="w-12 h-12 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Siap untuk Scan</h3>
                  <p className="text-gray-500 mb-2">
                    Arahkan kamera ke QR Code atau Barcode {attendanceType === 'siswa' ? studentWord.toLowerCase() : teacherWord.toLowerCase()}
                  </p>
                  <div className="flex gap-2 mb-6 flex-wrap justify-center">
                    <Badge className={cn(
                      "text-lg px-4 py-2",
                      attendanceType === 'siswa' ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
                    )}>
                      {attendanceType === 'siswa' ? `👨‍🎓 Mode ${studentWord}` : `👨‍🏫 Mode ${teacherWord}`}
                    </Badge>
                    <Badge className={cn(
                      "text-lg px-4 py-2",
                      scanType === 'masuk' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    )}>
                      {scanType === 'masuk' ? '🟢 Absen Masuk' : '🔴 Absen Pulang'}
                    </Badge>
                  </div>
                  <Button
                    onClick={startScanning}
                    size="lg"
                    disabled={isViewOnly}
                    className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-6 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Scan className="w-6 h-6 mr-2" />
                    Mulai Scan Kehadiran
                  </Button>
                  {isViewOnly && (
                    <p className="text-sm text-amber-600 mt-4 text-center font-medium">ℹ️ Halaman dalam mode hanya lihat</p>
                  )}
                </div>
              ) : (
                <div className="w-full">
                  <div className="relative max-w-sm lg:max-w-md mx-auto">
                    <div
                      id="qr-reader"
                      className="w-full rounded-lg overflow-hidden border-4 border-blue-500 shadow-2xl"
                    />
                    <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/50 to-transparent p-4">
                      <p className="text-white text-center font-semibold">
                        Posisikan QR Code/Barcode dalam frame
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={stopScanning}
                    variant="outline"
                    size="lg"
                    className="w-full mt-4 border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <XCircle className="w-5 h-5 mr-2" />
                    Hentikan Scan
                  </Button>
                </div>
              )}
            </div>

            {lastScanned && (
              <div className={`mt-6 p-4 rounded-lg border-2 ${
                lastScanned.status === 'success'
                  ? 'bg-emerald-50 border-emerald-200'
                  : lastScanned.status === 'duplicate'
                  ? 'bg-blue-50 border-blue-200'
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center gap-3">
                  {lastScanned.status === 'success' || lastScanned.status === 'duplicate' ? (
                    <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                  ) : (
                    <XCircle className="w-8 h-8 text-red-600" />
                  )}
                  <div className="flex-1">
                    <p className={`font-semibold ${
                      lastScanned.status === 'success' || lastScanned.status === 'duplicate' ? 'text-emerald-800' : 'text-red-800'
                    }`}>
                      {lastScanned.student.nama}
                    </p>
                    <p className="text-sm text-gray-600">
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

          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg mb-4 text-center">Status Kehadiran</h3>

              {lastScanned && lastScanned.status === 'success' ? (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-2xl p-8 shadow-xl">
                    <div className="flex items-center justify-center mb-6">
                      {lastScanned.foto_url ? (
                        <img
                          src={lastScanned.foto_url}
                          alt={lastScanned.student.nama}
                          loading="lazy"
                          className="w-28 h-28 rounded-full object-cover border-4 border-white/40 shadow-lg"
                        />
                      ) : (
                        <div className="bg-white/20 rounded-full p-4">
                          <CheckCircle2 className="w-16 h-16" />
                        </div>
                      )}
                    </div>

                    <div className="text-center mb-6">
                      <p className="text-sm opacity-90 mb-2">
                        {lastScanned.type === 'siswa' ? studentWord : teacherWord}
                      </p>
                      <h2 className="text-3xl font-bold mb-2">{lastScanned.student.nama}</h2>
                      {lastScanned.type === 'siswa' && lastScanned.student.className && (
                        <p className="text-lg opacity-95">{lastScanned.student.className}</p>
                      )}
                      {lastScanned.type === 'guru' && lastScanned.student.jabatan && (
                        <p className="text-lg opacity-95">{lastScanned.student.jabatan}</p>
                      )}
                    </div>

                    <div className="bg-white/20 rounded-xl p-4 backdrop-blur-sm mb-4">
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                          <p className="text-xs opacity-80 mb-1">Jam Masuk</p>
                          <p className="text-2xl font-bold">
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
                          <p className="text-2xl font-bold">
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

                    <div className="flex items-center justify-center gap-2 pt-4">
                      <Badge className="bg-white text-emerald-700 text-lg px-4 py-2">
                        ✓ HADIR
                      </Badge>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <p className="text-sm text-gray-600">
                      Total Kehadiran Hari Ini: <span className="font-bold text-emerald-600">{todayAttendance.length}</span>
                      {attendanceType === 'siswa' && ` ${selectedClass !== 'all' ? `dari kelas ${classes.find(c => c.id === selectedClass)?.nama_kelas}` : studentWord.toLowerCase()}`}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Scan className="w-10 h-10 text-gray-400" />
                  </div>
                  <p className="text-gray-500 text-lg mb-2">Belum ada scan</p>
                  <p className="text-sm text-gray-400">
                    Scan QR Code/Barcode untuk melihat status kehadiran
                  </p>
                  <div className="mt-6 bg-blue-50 rounded-lg p-4 text-center">
                    <p className="text-sm text-gray-600">
                      Total Kehadiran Hari Ini: <span className="font-bold text-blue-600">{todayAttendance.length}</span>
                      {attendanceType === 'siswa' && ` ${selectedClass !== 'all' ? `dari kelas ${classes.find(c => c.id === selectedClass)?.nama_kelas}` : studentWord.toLowerCase()}`}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}