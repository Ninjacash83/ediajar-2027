import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { User, BookOpen, ClipboardCheck, AlertCircle, Star, Filter, QrCode, Download, Copy, ExternalLink, Heart } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createPageUrl } from '@/utils';
import GradeTable from '@/components/report/GradeTable';
import QRCode from 'qrcode.react';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function StudentReport() {
  const { studentWord, classWord } = useSchoolTerminology();
  const [filterKelas, setFilterKelas] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showQRCode, setShowQRCode] = useState(false);

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: grades = [], isLoading: gradesLoading } = useQuery({
    queryKey: ['grades', selectedStudent?.id],
    queryFn: () => base44.entities.StudentGrade.filter({ siswa_id: selectedStudent.id }),
    enabled: !!selectedStudent,
  });

  const { data: attendances = [], isLoading: attendanceLoading } = useQuery({
    queryKey: ['attendances', selectedStudent?.id],
    queryFn: () => base44.entities.StudentAttendance.filter({ siswa_id: selectedStudent.id }),
    enabled: !!selectedStudent,
  });

  const { data: violations = [], isLoading: violationsLoading } = useQuery({
    queryKey: ['violations', selectedStudent?.id],
    queryFn: () => base44.entities.Violation.filter({ siswa_id: selectedStudent.id }),
    enabled: !!selectedStudent,
  });

  const { data: achievements = [], isLoading: achievementsLoading } = useQuery({
    queryKey: ['achievements', selectedStudent?.id],
    queryFn: () => base44.entities.StudentAchievement.filter({ siswa_id: selectedStudent.id }),
    enabled: !!selectedStudent,
  });

  const { data: behaviors = [], isLoading: behaviorsLoading } = useQuery({
    queryKey: ['behaviors', selectedStudent?.id],
    queryFn: () => base44.entities.StudentBehavior.filter({ siswa_id: selectedStudent.id }),
    enabled: !!selectedStudent,
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  const filteredStudents = students.filter(s => {
    const matchKelas = !filterKelas || s.kelas_id === filterKelas;
    return matchKelas && !s.tanggal_keluar && !s.alasan_keluar;
  });

  const getClassName = (kelasId) => classes.find(c => c.id === kelasId)?.nama_kelas || '-';
  const getSubjectName = (mapelId) => subjects.find(s => s.id === mapelId)?.nama_mapel || '-';

  const attendanceSummary = {
    hadir: attendances.filter(a => a.status === 'Hadir').length,
    izin: attendances.filter(a => a.status === 'Izin').length,
    sakit: attendances.filter(a => a.status === 'Sakit').length,
    alpa: attendances.filter(a => a.status === 'Alpa').length,
  };

  const standaloneUrl = `${window.location.origin}${createPageUrl('StudentReportStandalone')}`;

  const downloadQRCode = () => {
    const canvas = document.getElementById('student-report-qr-canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = 'laporan-siswa-qrcode.png';
      link.click();
      toast.success('QR Code berhasil diunduh');
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(standaloneUrl);
    toast.success('Link berhasil disalin');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Laporan Kemajuan {studentWord}</h1>
          <p className="text-gray-500 text-sm">Lihat nilai, kehadiran, pelanggaran, dan prestasi {studentWord.toLowerCase()}</p>
        </div>
        <Button onClick={() => setShowQRCode(true)} variant="outline" className="flex items-center gap-2">
          <QrCode className="w-4 h-4" />
          QR Code
        </Button>
      </div>

      {/* QR Code Dialog */}
      <Dialog open={showQRCode} onOpenChange={setShowQRCode}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">Laporan Kemajuan {studentWord}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <QRCode id="student-report-qr-canvas" value={standaloneUrl} size={256} level="H" />
            </div>
            <p className="text-sm text-gray-600 text-center">
              Scan QR code untuk membuka halaman laporan {studentWord.toLowerCase()}
            </p>
            <div className="flex flex-col gap-2 w-full">
              <Button onClick={downloadQRCode} className="w-full" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Download QR Code
              </Button>
              <Button onClick={copyLink} className="w-full" variant="outline">
                <Copy className="w-4 h-4 mr-2" />
                Copy Link
              </Button>
              <Button onClick={() => window.open(standaloneUrl, '_blank')} className="w-full">
                <ExternalLink className="w-4 h-4 mr-2" />
                Buka Halaman
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Select value={filterKelas} onValueChange={(val) => { setFilterKelas(val === '_all' ? '' : val); setSelectedStudent(null); }}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="w-3 h-3 mr-1 text-gray-400" />
              <SelectValue placeholder={`Filter ${classWord}...`} />
              </SelectTrigger>
              <SelectContent>
              <SelectItem value="_all">Semua {classWord}</SelectItem>
              {classes.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={selectedStudent?.id || ''}
            onValueChange={(val) => {
              const s = filteredStudents.find(s => s.id === val);
              setSelectedStudent(s || null);
            }}
          >
            <SelectTrigger className="w-full sm:w-64">
              <SelectValue placeholder={`Pilih ${studentWord.toLowerCase()} (${filteredStudents.length})...`} />
            </SelectTrigger>
            <SelectContent>
              {filteredStudents.map(s => (
                <SelectItem key={s.id} value={s.id}>
                  {s.nama} — {getClassName(s.kelas_id)}
                </SelectItem>
              ))}
              {filteredStudents.length === 0 && (
                <div className="px-3 py-4 text-sm text-gray-400 text-center">{studentWord} tidak ditemukan</div>
              )}
            </SelectContent>
          </Select>
        </div>
      </Card>

      <div className="space-y-4">

        <div className="space-y-4">
          {!selectedStudent ? (
            <Card>
              <CardContent className="py-20 text-center">
                <User className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-gray-400">Pilih {studentWord.toLowerCase()} untuk melihat laporan kemajuannya</p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Header Siswa */}
              <Card className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <CardContent className="py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold">
                      {selectedStudent.nama?.[0]}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">{selectedStudent.nama}</h2>
                      <p className="text-indigo-100 text-sm">NIS: {selectedStudent.nis} · NISN: {selectedStudent.nisn || '-'}</p>
                      <p className="text-indigo-100 text-sm">{classWord}: {getClassName(selectedStudent.kelas_id)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Kehadiran */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-green-500" />
                    Rekap Kehadiran
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {attendanceLoading ? (
                    <p className="text-gray-400 text-sm">Memuat...</p>
                  ) : (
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
                  )}
                </CardContent>
              </Card>

              {/* Nilai */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-blue-500" />
                    Nilai Pelajaran
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {gradesLoading ? (
                    <p className="text-gray-400 text-sm">Memuat...</p>
                  ) : (
                    <GradeTable grades={grades} getSubjectName={getSubjectName} />
                  )}
                </CardContent>
              </Card>

              {/* Pelanggaran */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    Catatan Pelanggaran
                    <Badge variant="outline" className="ml-auto">{violations.length} catatan</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {violationsLoading ? (
                    <p className="text-gray-400 text-sm">Memuat...</p>
                  ) : violations.length === 0 ? (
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
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Heart className="w-4 h-4 text-pink-500" />
                    Penilaian Sikap
                    <Badge variant="outline" className="ml-auto">{behaviors.length} penilaian</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {behaviorsLoading ? (
                    <p className="text-gray-400 text-sm">Memuat...</p>
                  ) : behaviors.length === 0 ? (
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
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    Prestasi {studentWord} (peringkat berdasarkan input nilai terkini)
                    <Badge variant="outline" className="ml-auto">{achievements.length} prestasi</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {achievementsLoading ? (
                    <p className="text-gray-400 text-sm">Memuat...</p>
                  ) : achievements.length === 0 ? (
                    <p className="text-gray-400 text-sm text-center py-4">Belum ada data prestasi</p>
                  ) : (
                    <div className="space-y-2">
                      {achievements.map(a => (
                        <div key={a.id} className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                          <Star className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-medium text-gray-800">{a.nama_prestasi || a.jenis_prestasi || 'Prestasi'}</p>
                              {a.peringkat && a.sumber_poin !== 'Dari Nilai Rapor' && (
                                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                                  Juara {a.peringkat}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {a.jenis_prestasi && <span className="mr-2">{a.jenis_prestasi}</span>}
                              {a.tingkat && <span className="mr-2">· {a.tingkat}</span>}
                              {a.tanggal_lomba && <span>· {a.tanggal_lomba}</span>}
                            </p>
                            {a.keterangan && <p className="text-xs text-gray-400 mt-0.5">{a.keterangan}</p>}
                          </div>
                          {a.poin_prestasi > 0 && (
                            <span className="text-xs font-bold text-emerald-600 flex-shrink-0">+{a.poin_prestasi} poin</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}