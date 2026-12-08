import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Search, User, BookOpen, ClipboardCheck, AlertCircle, Star,
  QrCode, XCircle, Loader2, X, GraduationCap, Heart
} from 'lucide-react';
import GradeTable from '@/components/report/GradeTable';
import { Html5Qrcode } from 'html5-qrcode';
import { toast } from 'sonner';
import StudentBackButton from '@/components/student/StudentBackButton';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function StudentReportStandalone() {
  const { studentWord, classWord, schoolWord } = useSchoolTerminology();
  const [inputValue, setInputValue] = useState('');
  const [foundStudent, setFoundStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const scannerRef = useRef(null);

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const studentId = foundStudent?.id;
  const { data: grades = [] } = useQuery({
    queryKey: ['grades', studentId],
    queryFn: () => base44.entities.StudentGrade.filter({ siswa_id: studentId }),
    enabled: !!studentId,
  });
  const { data: attendances = [] } = useQuery({
    queryKey: ['attendances', studentId],
    queryFn: () => base44.entities.StudentAttendance.filter({ siswa_id: studentId }),
    enabled: !!studentId,
  });
  const { data: violations = [] } = useQuery({
    queryKey: ['violations', studentId],
    queryFn: () => base44.entities.Violation.filter({ siswa_id: studentId }),
    enabled: !!studentId,
  });
  const { data: achievements = [] } = useQuery({
    queryKey: ['achievements', studentId],
    queryFn: () => base44.entities.StudentAchievement.filter({ siswa_id: studentId }),
    enabled: !!studentId,
  });
  const { data: behaviors = [] } = useQuery({
    queryKey: ['behaviors', studentId],
    queryFn: () => base44.entities.StudentBehavior.filter({ siswa_id: studentId }),
    enabled: !!studentId,
  });

  const getClassName = (kelasId) => classes.find(c => c.id === kelasId)?.nama_kelas || '-';
  const getSubjectName = (mapelId) => subjects.find(s => s.id === mapelId)?.nama_mapel || '-';

  const stopBarcodeScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {}
      scannerRef.current = null;
    }
    setShowBarcodeScanner(false);
  };

  const startBarcodeScanner = async () => {
    if (scannerRef.current) await stopBarcodeScanner();
    setShowBarcodeScanner(true);

    setTimeout(async () => {
      try {
        const html5QrCode = new Html5Qrcode('student-report-barcode-reader');
        scannerRef.current = html5QrCode;
        await html5QrCode.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => onScanSuccess(decodedText),
          () => {}
        );
        toast.success(`Kamera aktif, arahkan ke kartu ${studentWord.toLowerCase()}`);
      } catch (err) {
        scannerRef.current = null;
        setShowBarcodeScanner(false);
        if (err.toString().includes('NotAllowedError')) {
          toast.error('Akses kamera ditolak. Izinkan akses kamera di browser.');
        } else {
          toast.error('Gagal memulai kamera.');
        }
      }
    }, 100);
  };

  const onScanSuccess = async (decodedText) => {
    if (isProcessing) return;
    setIsProcessing(true);
    await stopBarcodeScanner();

    const scanned = decodedText.trim();
    let nisValue = scanned;
    let studentIdFromQR = null;

    if (scanned.startsWith('STUDENT:')) {
      const parts = scanned.split(':');
      studentIdFromQR = parts[1] || null;
      nisValue = parts[2] || scanned;
    } else if (scanned.includes('|')) {
      const parts = scanned.split('|');
      nisValue = parts[1] ? parts[1].trim() : scanned;
    }

    setInputValue(nisValue);
    await searchStudent(nisValue, studentIdFromQR);
    setIsProcessing(false);
  };

  const searchStudent = async (searchVal, studentIdFromQR = null) => {
    setLoading(true);
    setFoundStudent(null);

    const allStudents = await base44.entities.Student.list();
    const student = allStudents.find(s =>
      (studentIdFromQR && s.id === studentIdFromQR) ||
      (s.nis && s.nis.toString().trim() === searchVal) ||
      (s.nisn && s.nisn.toString().trim() === searchVal)
    );

    if (!student) {
      setFoundStudent(false);
      setLoading(false);
      return;
    }

    setFoundStudent(student);
    setLoading(false);
  };

  // Auto-cari dari FakeLogin (app_identity)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('app_identity');
      if (saved) {
        const identity = JSON.parse(saved);
        if (identity && identity.type === 'Siswa' && identity.id) {
          base44.entities.Student.filter({ id: identity.id }).then(students => {
            if (students && students.length > 0) {
              const s = students[0];
              setInputValue(s.nis || '');
              searchStudent(s.nis || '', identity.id);
            }
          }).catch(() => {});
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    return () => { stopBarcodeScanner(); };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const val = inputValue.trim();
    if (!val) return;
    searchStudent(val);
  };

  const handleReset = () => {
    setFoundStudent(null);
    setInputValue('');
  };

  // ── Result Screen ──
  if (foundStudent !== null) {
    if (foundStudent === false) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex flex-col items-center justify-center p-4">
          <Card className="w-full max-w-md shadow-xl">
            <CardContent className="py-16 text-center">
              <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-800 mb-2">Data Tidak Ditemukan</h2>
              <p className="text-gray-500 text-sm mb-6">NIS atau NISN yang kamu masukkan tidak terdaftar. Hubungi pihak sekolah.</p>
              <Button onClick={handleReset} variant="outline" className="border-red-200 text-red-600 hover:bg-red-50">
                <X className="w-4 h-4 mr-2" /> Coba Lagi
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    const student = foundStudent;
    const attendanceSummary = {
      hadir: attendances.filter(a => a.status === 'Hadir').length,
      izin: attendances.filter(a => a.status === 'Izin').length,
      sakit: attendances.filter(a => a.status === 'Sakit').length,
      alpa: attendances.filter(a => a.status === 'Alpa').length,
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white py-5 px-4 shadow-lg">
          <div className="max-w-2xl mx-auto flex items-center gap-4">
            {schoolProfile?.logo_url ? (
              <img src={schoolProfile.logo_url} alt="Logo" className="w-12 h-12 object-contain rounded-xl bg-white/20 p-1" />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <GraduationCap className="w-7 h-7" />
              </div>
            )}
            <div>
              <h1 className="text-lg font-bold leading-tight">{schoolProfile?.nama_sekolah || schoolWord}</h1>
              <p className="text-indigo-100 text-sm">Laporan Kemajuan {studentWord}</p>
            </div>
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
          {/* Info Siswa */}
          <Card className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-0 shadow-lg">
            <CardContent className="py-5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold">
                  {student.nama?.[0]}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{student.nama}</h2>
                  <p className="text-indigo-100 text-sm">NIS: {student.nis} · NISN: {student.nisn || '-'}</p>
                  <p className="text-indigo-100 text-sm">{classWord}: {getClassName(student.kelas_id)} · {student.jenis_kelamin || '-'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rekap Kehadiran */}
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-green-500" /> Rekap Kehadiran
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: 'Hadir', value: attendanceSummary.hadir, color: 'bg-green-100 text-green-700' },
                  { label: 'Izin', value: attendanceSummary.izin, color: 'bg-blue-100 text-blue-700' },
                  { label: 'Sakit', value: attendanceSummary.sakit, color: 'bg-yellow-100 text-yellow-700' },
                  { label: 'Alpa', value: attendanceSummary.alpa, color: 'bg-red-100 text-red-700' },
                ].map(item => (
                  <div key={item.label} className={`rounded-xl p-3 text-center ${item.color}`}>
                    <p className="text-2xl font-bold">{item.value}</p>
                    <p className="text-xs font-medium">{item.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Nilai */}
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-500" /> Nilai Pelajaran
              </CardTitle>
            </CardHeader>
            <CardContent>
              <GradeTable grades={grades} getSubjectName={getSubjectName} />
            </CardContent>
          </Card>

          {/* Pelanggaran */}
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500" /> Catatan Pelanggaran
                <Badge variant="outline" className="ml-auto">{violations.length} catatan</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {violations.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">✅ Tidak ada catatan pelanggaran</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-gray-600 text-xs">
                        <th className="text-center px-3 py-2 rounded-l w-10">No</th>
                        <th className="text-left px-3 py-2">Tanggal</th>
                        <th className="text-left px-3 py-2">Jenis</th>
                        <th className="text-left px-3 py-2">Deskripsi</th>
                        <th className="text-center px-3 py-2 rounded-r">Poin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {violations.map((v, i) => (
                        <tr key={v.id} className="hover:bg-red-50">
                          <td className="px-3 py-2 text-center text-gray-500">{i + 1}</td>
                          <td className="px-3 py-2 text-gray-600">{v.tanggal || '-'}</td>
                          <td className="px-3 py-2">
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                              v.jenis_pelanggaran === 'Berat' ? 'bg-red-100 text-red-700' :
                              v.jenis_pelanggaran === 'Sedang' ? 'bg-orange-100 text-orange-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>{v.jenis_pelanggaran}</span>
                          </td>
                          <td className="px-3 py-2 text-gray-800">{v.deskripsi || '-'}</td>
                          <td className="px-3 py-2 text-center font-bold text-red-600">{v.poin ?? '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Penilaian Sikap */}
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Heart className="w-4 h-4 text-pink-500" /> Penilaian Sikap
                <Badge variant="outline" className="ml-auto">{behaviors.length} penilaian</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {behaviors.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">Belum ada data penilaian sikap</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-gray-600 text-xs">
                        <th className="text-center px-3 py-2 rounded-l w-10">No</th>
                        <th className="text-left px-3 py-2">Tanggal</th>
                        <th className="text-left px-3 py-2">Aspek Sikap</th>
                        <th className="text-left px-3 py-2">Nilai</th>
                        <th className="text-left px-3 py-2">Deskripsi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {behaviors.map((b, i) => (
                        <tr key={b.id} className="hover:bg-pink-50">
                          <td className="px-3 py-2 text-center text-gray-500">{i + 1}</td>
                          <td className="px-3 py-2 text-gray-600">{b.tanggal || '-'}</td>
                          <td className="px-3 py-2 text-gray-800">{b.aspek_sikap || '-'}</td>
                          <td className="px-3 py-2">
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                              b.nilai === 'Sangat Baik' ? 'bg-green-100 text-green-700' :
                              b.nilai === 'Baik' ? 'bg-blue-100 text-blue-700' :
                              b.nilai === 'Cukup' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>{b.nilai}</span>
                          </td>
                          <td className="px-3 py-2 text-gray-600 text-xs">{b.deskripsi || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Prestasi */}
          <Card className="shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" /> Prestasi {studentWord} (peringkat berdasarkan input nilai terkini)
                <Badge variant="outline" className="ml-auto">{achievements.length} prestasi</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {achievements.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">Belum ada data prestasi</p>
              ) : (
                <div className="space-y-2">
                  {achievements.map(a => (
                    <div key={a.id} className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                      <Star className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">{a.nama_prestasi || a.jenis_prestasi || 'Prestasi'}</p>
                        <p className="text-xs text-gray-500">
                          {a.tingkat && <span className="mr-2">{a.tingkat}</span>}
                          {a.juara && <span className="mr-2">{a.juara}</span>}
                          {a.tanggal}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Button onClick={handleReset} variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50">
            <X className="w-4 h-4 mr-2" /> Keluar
          </Button>
        </div>

        <footer className="py-4 text-center text-xs text-gray-400">
          &copy; {new Date().getFullYear()} {schoolProfile?.nama_sekolah || schoolWord} — {`Sistem Informasi ${schoolWord}`}
        </footer>
      </div>
    );
  }

  // ── Search Screen ──
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-100 p-4">
      <StudentBackButton />
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center pb-2">
          {schoolProfile?.logo_url ? (
            <img src={schoolProfile.logo_url} alt="Logo Sekolah" className="mx-auto w-20 h-20 object-contain mb-3" />
          ) : (
            <div className="mx-auto w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-white" />
            </div>
          )}
          {schoolProfile?.nama_sekolah && (
            <h2 className="text-lg font-bold text-gray-800 mb-1">{schoolProfile.nama_sekolah}</h2>
          )}
          <CardTitle className="text-2xl">Laporan Kemajuan {studentWord}</CardTitle>
          <p className="text-gray-500 text-sm mt-2">Masukkan NIS atau NISN untuk melihat laporan kemajuan belajar</p>
        </CardHeader>

        <CardContent className="pt-4">
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <Label htmlFor="nis-input">NIS / NISN</Label>
              <Input
                id="nis-input"
                placeholder="Masukkan NIS atau NISN..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="mt-1 text-center tracking-widest text-lg h-12"
                autoComplete="off"
                autoFocus
              />
            </div>

            <Button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-base font-semibold"
            >
              {loading ? (
                <><Loader2 className="w-5 h-5 animate-spin mr-2" />Mencari...</>
              ) : (
                <><Search className="w-5 h-5 mr-2" />Lihat Laporan</>
              )}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500">Atau</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={startBarcodeScanner}
            >
              <QrCode className="w-4 h-4 mr-2" />
              Scan Barcode Kartu {studentWord}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-6 text-xs text-gray-400 text-center">
        &copy; {new Date().getFullYear()} {schoolProfile?.nama_sekolah || schoolWord} — {`Sistem Informasi ${schoolWord}`}
      </p>

      {/* Barcode Scanner Dialog */}
      <Dialog open={showBarcodeScanner} onOpenChange={(open) => { if (!open) stopBarcodeScanner(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Scan Barcode Kartu {studentWord}</DialogTitle>
          </DialogHeader>
          <div className="w-full">
            <div
              id="student-report-barcode-reader"
              className="rounded-lg overflow-hidden border-2 border-indigo-500"
              style={{ width: '100%', maxHeight: '300px' }}
            />
            <Button
              onClick={stopBarcodeScanner}
              variant="outline"
              className="w-full mt-4 border-red-200 text-red-600 hover:bg-red-50"
            >
              <XCircle className="w-4 h-4 mr-2" /> Tutup
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}