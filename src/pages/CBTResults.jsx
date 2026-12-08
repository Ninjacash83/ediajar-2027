import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import { TrendingUp, Users, Award, FileText, RotateCcw, Printer, PenTool, UserX } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import TeacherSignatureUpload from '@/components/cbt2/TeacherSignatureUpload';
import MathHtml from '@/components/cbt2/MathHtml';

export default function CBTResults() {
  const queryClient = useQueryClient();
  const { isAdmin } = useTeacherIdentity();
  const { isViewOnly } = usePageLock('cbt_results');
  const { classWord, studentWord } = useSchoolTerminology();
  const [selectedExam, setSelectedExam] = useState(() => new URLSearchParams(window.location.search).get('exam_id') || '');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [showAbsent, setShowAbsent] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [essayGradingResult, setEssayGradingResult] = useState(null);
  const [essayScores, setEssayScores] = useState({});

  const { data: exams = [] } = useQuery({
    queryKey: ['cbtExams'],
    queryFn: () => base44.entities.CBTExam.list('-created_date')
  });

  const { data: results = [], isLoading } = useQuery({
    queryKey: ['cbtResults', selectedExam],
    queryFn: () => selectedExam 
      ? base44.entities.CBTResult.filter({ ujian_id: selectedExam }, '-nilai')
      : base44.entities.CBTResult.list('-created_date')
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

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CBTResult.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cbtResults'] });
      toast.success('Hasil ujian berhasil dihapus');
      setDeleteId(null);
    },
    onError: () => {
      toast.error('Gagal menghapus hasil ujian');
    }
  });

  const updateEssayMutation = useMutation({
    mutationFn: ({ id, essayScore }) => {
      const totalScore = essayGradingResult.nilai_pilihan_ganda + essayScore;
      return base44.entities.CBTResult.update(id, {
        nilai_essay: essayScore,
        nilai: totalScore,
        status_penilaian_essay: 'Sudah Dinilai'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cbtResults'] });
      toast.success('Nilai essay berhasil disimpan');
      setEssayGradingResult(null);
      setEssayScores({});
    },
    onError: () => {
      toast.error('Gagal menyimpan nilai essay');
    }
  });

  const { data: questions = [] } = useQuery({
    queryKey: ['essayQuestions', essayGradingResult?.ujian_id],
    queryFn: () => essayGradingResult 
      ? base44.entities.CBTQuestion.filter({ ujian_id: essayGradingResult.ujian_id }, 'nomor_soal')
      : [],
    enabled: !!essayGradingResult
  });

  const handleDelete = async () => {
    if (deleteId) {
      await deleteMutation.mutateAsync(deleteId);
    }
  };

  const handleRepeatExam = async (row) => {
    if (confirm(`Yakin ingin mengulangi ujian untuk siswa ${students.find(s => s.id === row.siswa_id)?.nama}? Hasil sebelumnya akan dihapus.`)) {
      await deleteMutation.mutateAsync(row.id);
    }
  };

  const handleOpenEssayGrading = (result) => {
    setEssayGradingResult(result);
    const initialScores = {};
    setEssayScores(initialScores);
  };

  const handleSaveEssayGrades = () => {
    const essayQuestions = questions.filter(q => q.tipe_soal === 'Essay');
    let totalNilaiEssay = 0;

    essayQuestions.forEach(q => {
      const score = parseFloat(essayScores[q.id] || 0);
      totalNilaiEssay += score;
    });

    updateEssayMutation.mutate({
      id: essayGradingResult.id,
      essayScore: Math.round(totalNilaiEssay)
    });
  };

  const handlePrintAbsentPDF = () => {
    const examData = exams.find(e => e.id === selectedExam);
    const subject = subjects.find(s => s.id === examData?.mata_pelajaran_id);
    const classData = classes.find(c => c.id === selectedClass);

    const title = `DAFTAR ${studentWord.toUpperCase()} TIDAK IKUT UJIAN`;
    const subtitle = `Ujian: ${examData?.judul_ujian || '-'} - ${subject?.nama_mapel || '-'}${classData ? ` | ${classWord}: ${classData.nama_kelas}` : ''}`;
    const headerExtra = `Total Tidak Hadir: ${absentStudents.length} ${studentWord.toLowerCase()}`;

    const headers = ['No', `Nama ${studentWord}`, 'NIS', classWord];
    const rows = absentStudents.map((s, idx) => [
      idx + 1,
      s.nama,
      s.nis || '-',
      classes.find(c => c.id === s.kelas_id)?.nama_kelas || '-'
    ]);

    exportTableToPDF(title, headers, rows, subtitle, headerExtra, schoolProfile);
  };

  const handlePrintPDF = () => {
    let title = 'HASIL UJIAN CBT';
    let subtitle = '';
    let headerExtra = '';

    if (selectedExam) {
      const examData = exams.find(e => e.id === selectedExam);
      const subject = subjects.find(s => s.id === examData?.mata_pelajaran_id);
      subtitle = `Ujian: ${examData?.judul_ujian || '-'} - ${subject?.nama_mapel || '-'}`;
      
      headerExtra = [
        `Total Peserta: ${completedResults.length}`,
        `Rata-rata: ${avgScore}`,
        `Lulus: ${passedCount}`,
        `Tertinggi: ${highestScore}`
      ].join(' | ');
    }
    if (selectedClass) {
      const classData = classes.find(c => c.id === selectedClass);
      subtitle += (subtitle ? ' | ' : '') + `${classWord}: ${classData?.nama_kelas || '-'}`;
    }

    const headers = ['No', `Nama ${studentWord}`, 'Ujian', 'Mapel', 'Benar', 'Salah', 'Nilai', 'Status'];
    const rows = filteredResults.map((row, index) => {
      const student = students.find(s => s.id === row.siswa_id);
      const examData = exams.find(e => e.id === row.ujian_id);
      const subject = subjects.find(s => s.id === examData?.mata_pelajaran_id);

      return [
        index + 1,
        student?.nama || '-',
        examData?.judul_ujian || '-',
        subject?.nama_mapel || '-',
        row.jumlah_benar || 0,
        row.jumlah_salah || 0,
        row.nilai || 0,
        row.status
      ];
    });
    
    const examForSig = exams.find(e => e.id === selectedExam);
    const teacher = teachers.find(t => t.id === examForSig?.guru_id);
    const teacherSig = teacher ? {
      nama: teacher.nama,
      ttd_url: teacher.ttd_url,
      nip: teacher.nip || teacher.nuptk,
      nip_label: teacher.nip ? 'NIP' : 'NUPTK',
      jabatan: teacher.jabatan
    } : null;
    exportTableToPDF(title, headers, rows, subtitle, headerExtra, schoolProfile, teacherSig);
  };

  const exam = exams.find(e => e.id === selectedExam);
  const examTeacher = teachers.find(t => t.id === exam?.guru_id);
  const examIdsBySubject = selectedSubject
    ? new Set(exams.filter(e => e.mata_pelajaran_id === selectedSubject).map(e => e.id))
    : null;

  const filteredResults = results.filter(r => {
    if (examIdsBySubject && !examIdsBySubject.has(r.ujian_id)) return false;
    if (selectedClass) {
      const student = students.find(s => s.id === r.siswa_id);
      if (student?.kelas_id !== selectedClass) return false;
    }
    return true;
  });
  
  const completedResults = filteredResults.filter(r => r.status === 'Selesai');
  
  const avgScore = completedResults.length > 0
    ? Math.round(completedResults.reduce((sum, r) => sum + (r.nilai || 0), 0) / completedResults.length)
    : 0;
  
  const passedCount = completedResults.filter(r => r.nilai >= (exam?.passing_grade || 75)).length;
  const highestScore = completedResults.length > 0 
    ? Math.max(...completedResults.map(r => r.nilai || 0))
    : 0;

  // Siswa yang tidak ikut ujian
  const studentsInClass = selectedClass ? students.filter(s => s.kelas_id === selectedClass) : students;
  const participantStudentIds = new Set(filteredResults.map(r => r.siswa_id));
  const absentStudents = selectedExam
    ? studentsInClass.filter(s => !participantStudentIds.has(s.id))
    : [];

  const columns = [
    {
      key: 'siswa_id',
      label: `Nama ${studentWord}`,
      render: (row) => {
        const student = students.find(s => s.id === row.siswa_id);
        return student?.nama || '-';
      }
    },
    {
      key: 'ujian_id',
      label: 'Ujian',
      render: (row) => {
        const exam = exams.find(e => e.id === row.ujian_id);
        return exam?.judul_ujian || '-';
      }
    },
    {
      key: 'mata_pelajaran',
      label: 'Mata Pelajaran',
      render: (row) => {
        const exam = exams.find(e => e.id === row.ujian_id);
        const subject = subjects.find(s => s.id === exam?.mata_pelajaran_id);
        return subject?.nama_mapel || '-';
      }
    },
    {
      key: 'waktu_selesai',
      label: 'Waktu Pengerjaan',
      render: (row) => row.waktu_selesai ? new Date(row.waktu_selesai).toLocaleString('id-ID') : '-'
    },
    {
      key: 'durasi_pengerjaan',
      label: 'Durasi',
      render: (row) => `${row.durasi_pengerjaan || 0} menit`
    },
    {
      key: 'jumlah_benar',
      label: 'Benar',
      render: (row) => (
        <span className="text-green-600 font-semibold">{row.jumlah_benar || 0}</span>
      )
    },
    {
      key: 'jumlah_salah',
      label: 'Salah',
      render: (row) => (
        <span className="text-red-600 font-semibold">{row.jumlah_salah || 0}</span>
      )
    },
    {
      key: 'nilai',
      label: 'Nilai',
      render: (row) => {
        const passing = exam?.passing_grade || 75;
        return (
          <span className={`font-bold text-lg ${row.nilai >= passing ? 'text-green-600' : 'text-red-600'}`}>
            {row.nilai || 0}
          </span>
        );
      }
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const colors = {
          'Sedang Mengerjakan': 'bg-yellow-100 text-yellow-700',
          'Selesai': 'bg-green-100 text-green-700',
          'Tidak Hadir': 'bg-red-100 text-red-700'
        };
        const essayColors = {
          'Tidak Ada Essay': 'bg-gray-100 text-gray-700',
          'Menunggu Penilaian': 'bg-yellow-100 text-yellow-700',
          'Sudah Dinilai': 'bg-green-100 text-green-700'
        };
        return (
          <div className="space-y-1">
            <span className={`px-2 py-1 rounded text-xs block ${colors[row.status] || 'bg-gray-100'}`}>
              {row.status}
            </span>
            {row.status_penilaian_essay && row.status_penilaian_essay !== 'Tidak Ada Essay' && (
              <span className={`px-2 py-1 rounded text-xs block ${essayColors[row.status_penilaian_essay]}`}>
                {row.status_penilaian_essay === 'Menunggu Penilaian' ? '⏳ Menunggu Penilaian Essay' : '✓ Essay Dinilai'}
              </span>
            )}
          </div>
        );
      }
    }
  ];

  return (
    <div>
      <PageHeader
        title="Hasil Ujian CBT"
        description={`Lihat dan analisis hasil ujian ${studentWord.toLowerCase()}`}
        actions={
          <Button onClick={handlePrintPDF} className="bg-blue-600 hover:bg-blue-700">
            <Printer className="w-4 h-4 mr-2" />
            Cetak PDF
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <Label>Filter Mata Pelajaran</Label>
            <Select value={selectedSubject} onValueChange={(v) => { setSelectedSubject(v); setSelectedExam(''); }}>
              <SelectTrigger>
                <SelectValue placeholder="Semua Mata Pelajaran" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua Mata Pelajaran</SelectItem>
                {[...subjects].sort((a, b) => (a.nama_mapel || '').localeCompare(b.nama_mapel || '')).map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.nama_mapel}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <Label>Filter {classWord}</Label>
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger>
                <SelectValue placeholder={`Semua ${classWord}`} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua {classWord}</SelectItem>
                {classes.map(cls => (
                  <SelectItem key={cls.id} value={cls.id}>
                    {cls.nama_kelas}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <Label>Filter Judul Ujian</Label>
            <Select value={selectedExam} onValueChange={setSelectedExam}>
              <SelectTrigger>
                <SelectValue placeholder="Semua Ujian" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua Ujian</SelectItem>
                {exams
                  .filter(exam => !selectedClass || exam.kelas_id === selectedClass)
                  .filter(exam => !selectedSubject || exam.mata_pelajaran_id === selectedSubject)
                  .map(exam => {
                    const subject = subjects.find(s => s.id === exam.mata_pelajaran_id);
                    const kelas = classes.find(c => c.id === exam.kelas_id);
                    return (
                      <SelectItem key={exam.id} value={exam.id}>
                        {exam.judul_ujian}{subject ? ` — ${subject.nama_mapel}` : ''}{kelas ? ` (${kelas.nama_kelas})` : ''}
                      </SelectItem>
                    );
                  })}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      {selectedExam && !isViewOnly && (
        <div className="bg-white rounded-xl shadow p-3 mb-4">
          <TeacherSignatureUpload teacher={examTeacher} onSaved={() => queryClient.invalidateQueries({ queryKey: ['teachers'] })} />
        </div>
      )}

      {selectedExam && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4" />
                Total Peserta
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-600">
                {completedResults.length}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Rata-rata Nilai
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-purple-600">
                {avgScore}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Award className="w-4 h-4" />
                Tuntas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">
                {passedCount}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Nilai Tertinggi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-orange-600">
                {highestScore}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedExam && (
        <div className="flex gap-3 mb-4">
          <Button
            variant={!showAbsent ? 'default' : 'outline'}
            onClick={() => setShowAbsent(false)}
          >
            <FileText className="w-4 h-4 mr-2" />
            Hasil Ujian ({filteredResults.length})
          </Button>
          <Button
            variant={showAbsent ? 'default' : 'outline'}
            onClick={() => setShowAbsent(true)}
            className={showAbsent ? 'bg-red-600 hover:bg-red-700' : 'border-red-200 text-red-600 hover:bg-red-50'}
          >
            <UserX className="w-4 h-4 mr-2" />
            Tidak Ikut Ujian ({absentStudents.length})
          </Button>
        </div>
      )}

      {showAbsent && selectedExam ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-red-600">
                <UserX className="w-5 h-5" />
                {studentWord} Tidak Ikut Ujian
                {selectedClass && (
                  <span className="text-sm font-normal text-gray-500 ml-2">
                    — {classWord}: {classes.find(c => c.id === selectedClass)?.nama_kelas}
                  </span>
                )}
              </div>
              {absentStudents.length > 0 && (
                <Button size="sm" onClick={handlePrintAbsentPDF} className="bg-red-600 hover:bg-red-700">
                  <Printer className="w-4 h-4 mr-2" />
                  Cetak PDF
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {absentStudents.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Semua {studentWord.toLowerCase()} telah mengikuti ujian ini</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3">No</th>
                      <th className="text-left py-2 px-3">Nama {studentWord}</th>
                      <th className="text-left py-2 px-3">NIS</th>
                      <th className="text-left py-2 px-3">{classWord}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {absentStudents.map((s, idx) => (
                      <tr key={s.id} className="border-b hover:bg-red-50">
                        <td className="py-2 px-3">{idx + 1}</td>
                        <td className="py-2 px-3 font-medium">{s.nama}</td>
                        <td className="py-2 px-3 text-gray-500">{s.nis || '-'}</td>
                        <td className="py-2 px-3 text-gray-500">{classes.find(c => c.id === s.kelas_id)?.nama_kelas || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
      <DataTable
        columns={columns}
        data={filteredResults}
        isLoading={isLoading}
        onDelete={isViewOnly ? undefined : (row) => setDeleteId(row.id)}
        actions={(row) => (
          !isViewOnly && (
            <div className="flex gap-2">
              {row.status_penilaian_essay && row.status_penilaian_essay !== 'Tidak Ada Essay' && row.status_penilaian_essay !== 'Sudah Dinilai' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenEssayGrading(row)}
                  className="border-green-200 text-green-600 hover:bg-green-50"
                >
                  <PenTool className="w-4 h-4 mr-1" />
                  Nilai Essay
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRepeatExam(row)}
                className="border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                Ulangi Ujian
              </Button>
            </div>
          )
        )}
      />
      )}

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={handleDelete}
        title="Hapus Hasil Ujian"
        description="Apakah Anda yakin ingin menghapus hasil ujian ini? Tindakan ini tidak dapat dibatalkan."
      />

      {/* Essay Grading Dialog */}
      <Dialog open={!!essayGradingResult} onOpenChange={(open) => !open && setEssayGradingResult(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Penilaian Essay - {students.find(s => s.id === essayGradingResult?.siswa_id)?.nama}</DialogTitle>
          </DialogHeader>
          {essayGradingResult && (
            <div className="space-y-6">
              {questions.filter(q => q.tipe_soal === 'Essay').map((q, idx) => {
                const answers = essayGradingResult.jawaban ? JSON.parse(essayGradingResult.jawaban) : {};
                const studentAnswer = answers[q.id] || 'Tidak dijawab';
                return (
                  <Card key={q.id} className="bg-gray-50">
                    <CardContent className="pt-6 space-y-3">
                      <div>
                        <p className="font-semibold text-gray-900 mb-2">
                          Soal {idx + 1} (Bobot: {q.bobot || 1})
                        </p>
                        <MathHtml html={q.pertanyaan} className="text-gray-700" />
                        {q.gambar_url && (
                          <img src={q.gambar_url} alt="Soal" className="mt-2 max-h-40 rounded" />
                        )}
                      </div>
                      <div className="border-t pt-3">
                        <p className="font-semibold text-blue-600 mb-2">Jawaban {studentWord}:</p>
                        <div className="bg-white p-3 rounded border">
                          <p className="text-gray-800 whitespace-pre-wrap">{studentAnswer}</p>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor={`score-${q.id}`}>Nilai (0-{q.bobot || 1})</Label>
                        <Input
                          id={`score-${q.id}`}
                          type="number"
                          min="0"
                          step="any"
                          max={q.bobot || 1}
                          value={essayScores[q.id] || ''}
                          onChange={(e) => setEssayScores({ ...essayScores, [q.id]: e.target.value })}
                          placeholder={`Masukkan nilai (maksimal ${q.bobot || 1})`}
                          className="mt-1"
                        />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setEssayGradingResult(null)}
                >
                  Batal
                </Button>
                <Button
                  onClick={handleSaveEssayGrades}
                  className="bg-green-600 hover:bg-green-700"
                  disabled={updateEssayMutation.isPending}
                >
                  {updateEssayMutation.isPending ? 'Menyimpan...' : 'Simpan Nilai'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}