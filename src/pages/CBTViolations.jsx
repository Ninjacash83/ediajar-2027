import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { AlertCircle, ShieldAlert, User, Clock, Eye, Printer } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function CBTViolations() {
  const [selectedExam, setSelectedExam] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const { isAdmin } = useTeacherIdentity();
  const { classWord, studentWord } = useSchoolTerminology();
  const [selectedLog, setSelectedLog] = useState(null);
  const [showLogDialog, setShowLogDialog] = useState(false);

  const { data: allExams = [] } = useQuery({
    queryKey: ['allCBTExams'],
    queryFn: () => base44.entities.CBTExam.list('-tanggal_mulai')
  });

  // Filter ujian berdasarkan kelas yang dipilih
  const exams = selectedClass
    ? allExams.filter(e => e.kelas_id === selectedClass)
    : [];

  const { data: results = [] } = useQuery({
    queryKey: ['cbtViolationResults', selectedExam],
    queryFn: async () => {
      if (!selectedExam) return [];
      const res = await base44.entities.CBTResult.filter({ ujian_id: selectedExam });
      return res.filter(r => (r.jumlah_pelanggaran || 0) > 0);
    },
    enabled: !!selectedExam
  });

  const { data: allResults = [] } = useQuery({
    queryKey: ['allCBTViolationResults', selectedExam],
    queryFn: async () => {
      if (!selectedExam) return [];
      return await base44.entities.CBTResult.filter({ ujian_id: selectedExam });
    },
    enabled: !!selectedExam
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const getStudent = (id) => students.find(s => s.id === id);
  const getClass = (id) => classes.find(c => c.id === id);
  const getExam = (id) => exams.find(e => e.id === id);
  const getSubject = (id) => subjects.find(s => s.id === id);

  const currentExam = getExam(selectedExam);

  const getSeverityColor = (count) => {
    if (count === 0) return 'bg-green-100 text-green-700';
    if (count <= 2) return 'bg-yellow-100 text-yellow-700';
    if (count <= 5) return 'bg-orange-100 text-orange-700';
    return 'bg-red-100 text-red-700';
  };

  const getSeverityLabel = (count) => {
    if (count === 0) return 'Bersih';
    if (count <= 2) return 'Ringan';
    if (count <= 5) return 'Sedang';
    return 'Berat';
  };

  const filteredResults = selectedClass
    ? results.filter(r => {
        const student = getStudent(r.siswa_id);
        return student?.kelas_id === selectedClass;
      })
    : results;

  const filteredAllResults = selectedClass
    ? allResults.filter(r => {
        const student = getStudent(r.siswa_id);
        return student?.kelas_id === selectedClass;
      })
    : allResults;

  const totalSiswa = filteredAllResults.length;
  const siswaLanggar = filteredResults.length;
  const totalPelanggaran = filteredResults.reduce((sum, r) => sum + (r.jumlah_pelanggaran || 0), 0);

  const showLog = (result) => {
    setSelectedLog(result);
    setShowLogDialog(true);
  };

  const handlePrintPDF = () => {
    if (!currentExam || filteredResults.length === 0) return;

    const sortedResults = [...filteredResults].sort((a, b) => (b.jumlah_pelanggaran || 0) - (a.jumlah_pelanggaran || 0));
    const kelasObj = getClass(currentExam.kelas_id);
    const subjObj = getSubject(currentExam.mata_pelajaran_id);

    const tableRows = sortedResults.map((result, idx) => {
      const student = getStudent(result.siswa_id);
      const kelas = student ? getClass(student.kelas_id) : null;
      const count = result.jumlah_pelanggaran || 0;
      const severity = getSeverityLabel(count);
      return `
        <tr style="border-bottom:1px solid #e5e7eb;">
          <td style="padding:8px 12px;text-align:center;">${idx + 1}</td>
          <td style="padding:8px 12px;">${student?.nama || '-'}</td>
          <td style="padding:8px 12px;">${kelas?.nama_kelas || '-'}</td>
          <td style="padding:8px 12px;">${student?.nis || '-'}</td>
          <td style="padding:8px 12px;text-align:center;font-weight:bold;color:#dc2626;">${count}x</td>
          <td style="padding:8px 12px;text-align:center;">${severity}</td>
          <td style="padding:8px 12px;text-align:center;">${result.nilai ?? '-'}</td>
        </tr>`;
    }).join('');

    const html = `
      <html>
      <head>
        <title>Laporan Pelanggaran Ujian</title>
        <style>
          body { font-family: Arial, sans-serif; font-size: 13px; margin: 30px; color: #111; }
          h2 { text-align: center; margin-bottom: 4px; }
          p.sub { text-align: center; color: #555; margin: 0 0 16px; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; }
          thead tr { background: #f3f4f6; }
          th { padding: 9px 12px; text-align: left; font-weight: 600; border-bottom: 2px solid #d1d5db; font-size: 12px; }
          td { font-size: 12px; }
          .summary { display: flex; gap: 20px; margin-bottom: 18px; }
          .summary div { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 18px; text-align: center; flex: 1; }
          .summary div b { font-size: 20px; display: block; }
          @media print { body { margin: 15px; } }
        </style>
      </head>
      <body>
        <h2>Laporan Pelanggaran Ujian CBT</h2>
        <p class="sub">${currentExam.judul_ujian}${subjObj ? ' - ' + subjObj.nama_mapel : ''}${kelasObj ? ` | ${classWord}: ` + kelasObj.nama_kelas : ''}</p>
        <div class="summary">
          <div><b>${totalSiswa}</b>Total Peserta</div>
          <div><b style="color:#ea580c">${siswaLanggar}</b>${studentWord} Melanggar</div>
          <div><b style="color:#dc2626">${totalPelanggaran}</b>Total Kejadian</div>
        </div>
        <table>
          <thead>
            <tr>
              <th>No</th><th>Nama ${studentWord}</th><th>${classWord}</th><th>NIS</th>
              <th style="text-align:center">Jml Pelanggaran</th>
              <th style="text-align:center">Tingkat</th>
              <th style="text-align:center">Nilai</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
        <p style="margin-top:30px;font-size:11px;color:#888;">Dicetak: ${new Date().toLocaleString('id-ID')}</p>
      </body>
      </html>`;

    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
    setTimeout(() => {
      win.focus();
      win.print();
    }, 500);
  };

  const parseLogs = (logStr) => {
    try {
      return JSON.parse(logStr || '[]');
    } catch {
      return [];
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ShieldAlert className="w-7 h-7 text-red-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pelanggaran Ujian CBT</h1>
          <p className="text-gray-500 text-sm">Monitor {studentWord.toLowerCase()} yang berpindah tab/window saat mengerjakan ujian</p>
        </div>
      </div>

      {/* Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="w-full md:w-56">
              <Label>1. Pilih {classWord}</Label>
              <Select value={selectedClass} onValueChange={(v) => { setSelectedClass(v); setSelectedExam(''); }}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={`Pilih ${classWord.toLowerCase()} terlebih dahulu`} />
                </SelectTrigger>
                <SelectContent>
                  {classes.map(cls => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.nama_kelas}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label>2. Pilih Ujian</Label>
              <Select value={selectedExam} onValueChange={setSelectedExam} disabled={!selectedClass}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={selectedClass ? (exams.length ? 'Pilih ujian' : 'Tidak ada ujian untuk kelas ini') : 'Pilih kelas dulu'} />
                </SelectTrigger>
                <SelectContent>
                  {exams.map(exam => {
                    const subj = getSubject(exam.mata_pelajaran_id);
                    return (
                      <SelectItem key={exam.id} value={exam.id}>
                        {exam.judul_ujian} {subj ? `- ${formatSubjectLabel(subj, teachers, isAdmin)}` : ''}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedExam && currentExam && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="pt-6 text-center">
                <p className="text-3xl font-bold text-blue-700">{totalSiswa}</p>
                <p className="text-sm text-blue-600 mt-1">Total Peserta Ujian</p>
              </CardContent>
            </Card>
            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="pt-6 text-center">
                <p className="text-3xl font-bold text-orange-700">{siswaLanggar}</p>
                <p className="text-sm text-orange-600 mt-1">{studentWord} Terdeteksi Pelanggaran</p>
              </CardContent>
            </Card>
            <Card className="border-red-200 bg-red-50">
              <CardContent className="pt-6 text-center">
                <p className="text-3xl font-bold text-red-700">{totalPelanggaran}</p>
                <p className="text-sm text-red-600 mt-1">Total Kejadian Pindah Tab</p>
              </CardContent>
            </Card>
          </div>

          {/* Violation Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  Daftar Pelanggaran - {currentExam.judul_ujian}
                </CardTitle>
                {filteredResults.length > 0 && (
                  <Button variant="outline" size="sm" onClick={handlePrintPDF} className="flex items-center gap-2">
                    <Printer className="w-4 h-4" />
                    Cetak PDF
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {filteredResults.length === 0 ? (
                <div className="text-center py-12">
                  <ShieldAlert className="w-12 h-12 text-green-400 mx-auto mb-3" />
                  <p className="text-gray-500">Tidak ada pelanggaran terdeteksi{selectedClass ? ` pada ${classWord.toLowerCase()} ini` : ' pada ujian ini'}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b">
                        <th className="text-left px-4 py-3 font-semibold text-gray-600">No</th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-600">Nama {studentWord}</th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-600">{classWord}</th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-600">NIS</th>
                        <th className="text-center px-4 py-3 font-semibold text-gray-600">Jumlah Pelanggaran</th>
                        <th className="text-center px-4 py-3 font-semibold text-gray-600">Tingkat</th>
                        <th className="text-center px-4 py-3 font-semibold text-gray-600">Nilai</th>
                        <th className="text-center px-4 py-3 font-semibold text-gray-600">Detail</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredResults.sort((a, b) => (b.jumlah_pelanggaran || 0) - (a.jumlah_pelanggaran || 0)).map((result, idx) => {
                        const student = getStudent(result.siswa_id);
                        const kelas = student ? getClass(student.kelas_id) : null;
                        const count = result.jumlah_pelanggaran || 0;
                        return (
                          <tr key={result.id} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-3 text-gray-500">{idx + 1}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <User className="w-4 h-4 text-gray-400" />
                                <span className="font-medium">{student?.nama || 'Tidak Diketahui'}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-gray-600">{kelas?.nama_kelas || '-'}</td>
                            <td className="px-4 py-3 text-gray-600">{student?.nis || '-'}</td>
                            <td className="px-4 py-3 text-center">
                              <span className="text-lg font-bold text-red-600">{count}x</span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <Badge className={getSeverityColor(count)}>
                                {getSeverityLabel(count)}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-center font-semibold">{result.nilai ?? '-'}</td>
                            <td className="px-4 py-3 text-center">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => showLog(result)}
                                className="text-xs"
                              >
                                <Eye className="w-3 h-3 mr-1" />
                                Log
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {!selectedExam && (
        <Card>
          <CardContent className="py-16 text-center">
            <ShieldAlert className="w-14 h-14 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">{!selectedClass ? `Pilih ${classWord.toLowerCase()} terlebih dahulu, kemudian pilih ujian` : 'Pilih ujian untuk melihat data pelanggaran'}</p>
          </CardContent>
        </Card>
      )}

      {/* Log Detail Dialog */}
      <Dialog open={showLogDialog} onOpenChange={setShowLogDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-red-500" />
              Log Detail Pelanggaran
            </DialogTitle>
          </DialogHeader>
          {selectedLog && (() => {
            const student = getStudent(selectedLog.siswa_id);
            const logs = parseLogs(selectedLog.log_pelanggaran);
            return (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="font-semibold">{student?.nama || 'Tidak Diketahui'}</p>
                  <p className="text-sm text-gray-500">NIS: {student?.nis || '-'}</p>
                  <p className="text-sm text-red-600 mt-1 font-medium">
                    Total {selectedLog.jumlah_pelanggaran || 0} kali pindah tab/window
                  </p>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {logs.length === 0 ? (
                    <p className="text-gray-500 text-sm text-center py-4">Tidak ada log detail</p>
                  ) : (
                    logs.map((log, idx) => (
                      <div key={idx} className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-lg p-3">
                        <div className="w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-red-700">Pindah Tab/Window</p>
                          <p className="text-xs text-gray-500">
                            {new Date(log.waktu).toLocaleString('id-ID', {
                              day: '2-digit', month: 'long', year: 'numeric',
                              hour: '2-digit', minute: '2-digit', second: '2-digit'
                            })}
                          </p>
                          {log.soal_ke !== undefined && (
                            <p className="text-xs text-gray-500">Sedang di soal nomor: {log.soal_ke + 1}</p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}