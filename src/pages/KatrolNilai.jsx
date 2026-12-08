import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, TrendingUp, Info, CheckCircle2, RefreshCw, Printer, Download } from 'lucide-react';
import useJurusan from '@/hooks/useJurusan';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import usePKBMClassFilter from '@/hooks/usePKBMClassFilter';
import PKBMFilters from '@/components/pkbm/PKBMFilters';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import { useAcademicYears } from '@/components/utils/useAcademicYears';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';

export default function KatrolNilai() {
  const queryClient = useQueryClient();
  const { jurusanEnabled } = useJurusan();
  const { t } = useSchoolTerminology();
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();

  const { teacherIdentity, shouldFilterByGuru, isAdminGuru: isAdmin } = useTeacherIdentity();
  const { activeYear } = useAcademicYears();
  const [filterJurusan, setFilterJurusan] = useState('all');
  const [filterClass, setFilterClass] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [filterJenis, setFilterJenis] = useState('semua');
  const [katrolMaxScore, setKatrolMaxScore] = useState('100');
  const [simulatedGrades, setSimulatedGrades] = useState([]);
  const [showDialog, setShowDialog] = useState(false);

  const { data: grades = [] } = useQuery({
    queryKey: ['studentGrades'],
    queryFn: () => base44.entities.StudentGrade.list()
  });
  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });
  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });
  const { data: subjectsAll = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const subjects = useMemo(() => {
    let result = shouldFilterByGuru
      ? subjectsAll.filter(s => s.guru_pengampu_id === teacherIdentity.id)
      : subjectsAll;

    if (filterClass) {
      const scheduledMapelIds = new Set(
        schedules.filter(s => s.kelas_id === filterClass && s.mapel_id && (s.jenis_slot === 'Pelajaran' || !s.jenis_slot)).map(s => s.mapel_id)
      );
      result = result.filter(s => scheduledMapelIds.has(s.id));
    }

    return result.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
  }, [subjectsAll, shouldFilterByGuru, teacherIdentity, filterClass, schedules]);

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.StudentGrade.update(id, data)
  });

  const getStudentName = (id) => students.find(s => s.id === id)?.nama || '-';
  const getSubjectKKM = (id) => subjects.find(s => s.id === id)?.kkm || 75;
  const getClassName = (id) => classes.find(c => c.id === id)?.nama_kelas || '-';
  const getSubjectName = (id) => subjects.find(s => s.id === id)?.nama_mapel || '-';

  const calculateAverage = (values) => {
    const valid = values.filter(v => v && v > 0);
    if (!valid.length) return 0;
    return valid.reduce((a, b) => a + b, 0) / valid.length;
  };

  const calculateByJenis = (grade) => {
    const jenis = filterJenis;
    if (jenis === 'tugas') {
      return calculateAverage([grade.tugas1, grade.tugas2, grade.tugas3, grade.tugas4, grade.tugas5,
        grade.tugas6, grade.tugas7, grade.tugas8, grade.tugas9, grade.tugas10]);
    }
    if (jenis === 'uh') {
      return calculateAverage([grade.uh1, grade.uh2, grade.uh3, grade.uh4, grade.uh5,
        grade.uh6, grade.uh7, grade.uh8, grade.uh9, grade.uh10]);
    }
    if (jenis === 'praktek') {
      return calculateAverage([grade.praktek1, grade.praktek2, grade.praktek3, grade.praktek4, grade.praktek5,
        grade.praktek6, grade.praktek7, grade.praktek8, grade.praktek9, grade.praktek10]);
    }
    if (jenis === 'asts') return grade.nilai_asts || 0;
    if (jenis === 'asas') return grade.nilai_asas || 0;
    if (jenis === 'asat') return grade.nilai_asat || 0;
    if (jenis === 'asaj') return grade.nilai_asaj || 0;

    const allScores = [];
    [grade.tugas1, grade.tugas2, grade.tugas3, grade.tugas4, grade.tugas5,
      grade.tugas6, grade.tugas7, grade.tugas8, grade.tugas9, grade.tugas10,
      grade.uh1, grade.uh2, grade.uh3, grade.uh4, grade.uh5,
      grade.uh6, grade.uh7, grade.uh8, grade.uh9, grade.uh10,
      grade.praktek1, grade.praktek2, grade.praktek3, grade.praktek4, grade.praktek5,
      grade.praktek6, grade.praktek7, grade.praktek8, grade.praktek9, grade.praktek10,
      grade.nilai_asts, grade.nilai_asas, grade.nilai_asat, grade.nilai_asaj
    ].forEach(v => { if (v && v > 0) allScores.push(v); });
    if (!allScores.length) return 0;
    return allScores.reduce((a, b) => a + b, 0) / allScores.length;
  };

  const runSimulasi = () => {
    if (!filterClass || !filterSubject || !filterSemester) {
      toast.error(t('Pilih Kelas, mapel, dan semester terlebih dahulu'));
      return;
    }

    const relevant = grades.filter(g =>
      g.kelas_id === filterClass &&
      g.mapel_id === filterSubject &&
      g.semester === filterSemester &&
      g.tahun_ajaran === activeYear
    );

    if (!relevant.length) {
      toast.error('Tidak ada data nilai untuk filter yang dipilih');
      return;
    }

    const kkm = getSubjectKKM(filterSubject);
    const maxScore = parseFloat(katrolMaxScore) || 100;

    const withScores = relevant.map(g => ({
      ...g,
      originalScore: parseFloat(calculateByJenis(g).toFixed(1))
    }));

    const highestAboveKKM = [...withScores]
      .filter(g => g.originalScore >= kkm)
      .sort((a, b) => b.originalScore - a.originalScore)[0];
    const highestScore = highestAboveKKM ? highestAboveKKM.originalScore : kkm;

    const simulated = withScores.map(g => {
      let katrolScore;
      if (g.originalScore < kkm) {
        katrolScore = kkm;
      } else if (highestScore === kkm) {
        katrolScore = maxScore;
      } else {
        const proportion = (g.originalScore - kkm) / (highestScore - kkm);
        katrolScore = kkm + proportion * (maxScore - kkm);
      }
      return {
        ...g,
        katrolScore: parseFloat(katrolScore.toFixed(1)),
        adjusted: Math.abs(g.originalScore - katrolScore) > 0.1
      };
    });

    setSimulatedGrades(simulated);
    setShowDialog(true);
  };

  const batchPromises = async (tasks, batchSize = 5) => {
    for (let i = 0; i < tasks.length; i += batchSize) {
      await Promise.all(tasks.slice(i, i + batchSize).map(t => t()));
    }
  };

  const applyKatrol = async () => {
    const toUpdate = simulatedGrades.filter(g => g.adjusted);
    if (!toUpdate.length) {
      toast.info('Tidak ada nilai yang perlu disesuaikan');
      setShowDialog(false);
      return;
    }
    toast.info(`Menerapkan katrol untuk ${toUpdate.length} siswa...`);
    const tasks = toUpdate.map(g => () => {
      const original = grades.find(gr => gr.id === g.id);
      if (!original) return Promise.resolve();
      return base44.entities.StudentGrade.update(original.id, { ...original, nilai_katrol: g.katrolScore });
    });
    await batchPromises(tasks, 5);
    await queryClient.invalidateQueries({ queryKey: ['studentGrades'] });
    toast.success('Katrol nilai berhasil diterapkan dan dikunci');
    setShowDialog(false);
    setSimulatedGrades([]);
  };

  const resetKatrol = async () => {
    if (!filterClass || !filterSubject || !filterSemester) {
      toast.error(t('Pilih Kelas, mapel, dan semester terlebih dahulu'));
      return;
    }
    const relevant = grades.filter(g =>
      g.kelas_id === filterClass &&
      g.mapel_id === filterSubject &&
      g.semester === filterSemester &&
      g.tahun_ajaran === activeYear &&
      g.nilai_katrol
    );
    if (!relevant.length) {
      toast.info('Tidak ada nilai katrol yang perlu direset');
      return;
    }
    toast.info(`Mereset katrol untuk ${relevant.length} siswa...`);
    const tasks = relevant.map(g => () => base44.entities.StudentGrade.update(g.id, { ...g, nilai_katrol: null }));
    await batchPromises(tasks, 5);
    await queryClient.invalidateQueries({ queryKey: ['studentGrades'] });
    toast.success('Katrol nilai berhasil direset');
  };

  const downloadExcel = () => {
    if (!filterClass || !filterSubject || !filterSemester) {
      toast.error(t('Pilih Kelas, mapel, dan semester terlebih dahulu'));
      return;
    }
    const kkm = getSubjectKKM(filterSubject);
    const rows = filteredGrades
      .sort((a, b) => getStudentName(a.siswa_id).localeCompare(getStudentName(b.siswa_id)))
      .map((grade, idx) => {
        const score = parseFloat(calculateByJenis(grade).toFixed(1));
        const displayScore = grade.nilai_katrol || score;
        return {
          'No': idx + 1,
          'Nama Siswa': getStudentName(grade.siswa_id),
          'Nilai Asli': score,
          'Nilai Katrol': grade.nilai_katrol || '-',
          'Status': displayScore >= kkm ? 'Lulus' : 'Belum KKM'
        };
      });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Katrol Nilai');
    const fileName = `KatrolNilai_${getClassName(filterClass)}_${getSubjectName(filterSubject)}_${filterSemester}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const printPDF = () => {
    if (!filterClass || !filterSubject || !filterSemester) {
      toast.error(t('Pilih Kelas, mapel, dan semester terlebih dahulu'));
      return;
    }
    const kkm = getSubjectKKM(filterSubject);
    const title = `Katrol Nilai — ${jenisLabels[filterJenis]} | ${getClassName(filterClass)} | ${getSubjectName(filterSubject)} | Semester ${filterSemester} | KKM: ${kkm}`;
    const rows = filteredGrades
      .sort((a, b) => getStudentName(a.siswa_id).localeCompare(getStudentName(b.siswa_id)))
      .map((grade, idx) => {
        const score = parseFloat(calculateByJenis(grade).toFixed(1));
        const displayScore = grade.nilai_katrol || score;
        return [
          idx + 1,
          getStudentName(grade.siswa_id),
          score,
          grade.nilai_katrol || 'Belum dikunci',
          displayScore >= kkm ? 'Lulus' : 'Belum KKM'
        ];
      });

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html><head><title>${title}</title>
      <style>
        body { font-family: Arial, sans-serif; font-size: 12px; margin: 20px; }
        h2 { text-align: center; margin-bottom: 16px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #ccc; padding: 6px 10px; text-align: center; }
        th { background: #eee; font-weight: bold; }
        td:nth-child(2) { text-align: left; }
      </style></head><body>
      <h2>${title}</h2>
      <table>
        <thead><tr><th>No</th><th>Nama Siswa</th><th>Nilai Asli</th><th>Nilai Katrol</th><th>Status</th></tr></thead>
        <tbody>
          ${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const jenisLabels = {
    semua: 'Semua Nilai (Rata-rata)',
    tugas: 'Tugas',
    uh: 'Ulangan Harian',
    praktek: 'Nilai Praktek',
    asts: 'ASTS (Tengah Semester)',
    asas: 'ASAS (Akhir Semester)',
    asat: 'ASAT (Akhir Tahun)',
    asaj: 'ASAJ (Akhir Jenjang)'
  };

  const filteredGrades = grades.filter(g =>
    g.kelas_id === filterClass &&
    g.mapel_id === filterSubject &&
    g.semester === filterSemester &&
    g.tahun_ajaran === activeYear
  );

  const canExport = filterClass && filterSubject && filterSemester;

  return (
    <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 min-h-screen p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Calculator className="w-7 h-7 text-purple-600" />
            Katrol Nilai
          </h1>
          <p className="text-gray-500 text-sm mt-1">Simulasi dan penerapan katrol nilai per jenis penilaian</p>
        </div>

        <Card className="shadow-md">
          <CardHeader><CardTitle className="text-base">Pilih Filter</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <PKBMFilters
                filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
                filterPaket={filterPaket} setFilterPaket={setFilterPaket}
              />
              <div>
                <Label className="mb-1 block">{t('Kelas')}</Label>
                <Select value={filterClass} onValueChange={setFilterClass}>
                  <SelectTrigger className="w-full"><SelectValue placeholder={t('Pilih Kelas')} /></SelectTrigger>
                  <SelectContent>
                    {filterClasses(classes)
                      .filter(c => !jurusanEnabled || filterJurusan === 'all' || c.jurusan === filterJurusan)
                      .map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}{jurusanEnabled && c.jurusan ? ` (${c.jurusan})` : ''}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {jurusanEnabled && (
                <div>
                  <Label className="mb-1 block">Jurusan</Label>
                  <Select value={filterJurusan} onValueChange={(v) => { setFilterJurusan(v); setFilterClass(''); }}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Pilih Jurusan" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Jurusan</SelectItem>
                      {[...new Set(classes.map(c => c.jurusan).filter(Boolean))].map(j => (
                        <SelectItem key={j} value={j}>{j}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div>
                <Label className="mb-1 block">Mata Pelajaran</Label>
                <Select value={filterSubject} onValueChange={setFilterSubject}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Pilih Mapel" /></SelectTrigger>
                  <SelectContent>
                    {subjects.map(s => <SelectItem key={s.id} value={s.id}>{formatSubjectLabel(s, teachers, isAdmin)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1 block">Semester</Label>
                <Select value={filterSemester} onValueChange={setFilterSemester}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Pilih Semester" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ganjil">Ganjil</SelectItem>
                    <SelectItem value="Genap">Genap</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1 block">Jenis Nilai</Label>
                <Select value={filterJenis} onValueChange={setFilterJenis}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(jenisLabels).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md bg-gradient-to-r from-purple-50 to-indigo-50">
          <CardContent className="p-5">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <Label className="mb-1 block font-medium">Nilai Maksimal Katrol</Label>
                <Input
                  type="number" min="0" max="100" step="1"
                  value={katrolMaxScore}
                  onChange={e => setKatrolMaxScore(e.target.value)}
                  className="w-28 bg-white"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={runSimulasi}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
                >
                  <Calculator className="w-4 h-4 mr-2" />
                  Simulasikan Katrol
                </Button>
                <Button variant="outline" onClick={resetKatrol}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reset Katrol
                </Button>
                <Button variant="outline" onClick={downloadExcel} disabled={!canExport}>
                  <Download className="w-4 h-4 mr-2" />
                  Unduh Excel
                </Button>
                <Button variant="outline" onClick={printPDF} disabled={!canExport}>
                  <Printer className="w-4 h-4 mr-2" />
                  Cetak PDF
                </Button>
              </div>
            </div>
            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800 space-y-1">
              <p className="font-semibold flex items-center gap-1"><Info className="w-4 h-4" /> Aturan Katrol:</p>
              <p>{'• Nilai di bawah KKM → menjadi nilai KKM'}</p>
              <p>{`• Nilai tertinggi di atas KKM → menjadi ${katrolMaxScore}`}</p>
              <p>{'• Nilai lainnya di atas KKM → disesuaikan secara proporsional'}</p>
            </div>
          </CardContent>
        </Card>

        {filterClass && filterSubject && filterSemester && (
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 flex-wrap">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                {jenisLabels[filterJenis]} | {getClassName(filterClass)} | {getSubjectName(filterSubject)} | Semester {filterSemester}
                <Badge variant="outline" className="ml-auto">KKM: {getSubjectKKM(filterSubject)}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-purple-50 to-indigo-50">
                      <TableHead>No</TableHead>
                      <TableHead>Nama Siswa</TableHead>
                      <TableHead className="text-center">Nilai Jenis Ini</TableHead>
                      <TableHead className="text-center">Nilai Katrol Tersimpan</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredGrades.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                          Belum ada data nilai untuk filter ini
                        </TableCell>
                      </TableRow>
                    ) : filteredGrades
                        .sort((a, b) => getStudentName(a.siswa_id).localeCompare(getStudentName(b.siswa_id)))
                        .map((grade, idx) => {
                          const score = parseFloat(calculateByJenis(grade).toFixed(1));
                          const kkm = getSubjectKKM(filterSubject);
                          const displayScore = grade.nilai_katrol || score;
                          const lulus = displayScore >= kkm;
                          return (
                            <TableRow key={grade.id} className="hover:bg-gray-50">
                              <TableCell>{idx + 1}</TableCell>
                              <TableCell className="font-medium">{getStudentName(grade.siswa_id)}</TableCell>
                              <TableCell className="text-center">
                                <Badge className={score >= kkm ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}>
                                  {score}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-center">
                                {grade.nilai_katrol ? (
                                  <Badge className="bg-blue-100 text-blue-700">{grade.nilai_katrol}</Badge>
                                ) : (
                                  <span className="text-gray-400 text-sm">Belum dikunci</span>
                                )}
                              </TableCell>
                              <TableCell className="text-center">
                                {lulus
                                  ? <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto" />
                                  : <span className="text-red-500 text-sm font-medium">Belum KKM</span>
                                }
                              </TableCell>
                            </TableRow>
                          );
                        })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
          <AlertDialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <AlertDialogHeader>
              <AlertDialogTitle>Simulasi Katrol Nilai — {jenisLabels[filterJenis]}</AlertDialogTitle>
              <AlertDialogDescription>
                Berikut hasil simulasi katrol. Klik Sahkan untuk menyimpan nilai katrol.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg mb-2">
              <Label className="font-medium">Nilai Maksimal:</Label>
              <Input
                type="number" min="0" max="100" step="1"
                value={katrolMaxScore}
                onChange={e => setKatrolMaxScore(e.target.value)}
                className="w-24 bg-white"
              />
              <Button size="sm" variant="outline" onClick={runSimulasi}>Hitung Ulang</Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2">
                    <th className="text-left p-2">Nama Siswa</th>
                    <th className="text-center p-2">Nilai Asli</th>
                    <th className="text-center p-2">Nilai Katrol</th>
                    <th className="text-center p-2">Selisih</th>
                    <th className="text-center p-2">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {simulatedGrades
                    .sort((a, b) => getStudentName(a.siswa_id).localeCompare(getStudentName(b.siswa_id)))
                    .map(g => (
                      <tr key={g.id} className="border-b">
                        <td className="p-2 font-medium">{getStudentName(g.siswa_id)}</td>
                        <td className="text-center p-2">
                          <Badge variant={g.adjusted ? 'destructive' : 'outline'}>{g.originalScore}</Badge>
                        </td>
                        <td className="text-center p-2">
                          <Badge className={g.adjusted ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                            {g.katrolScore}
                          </Badge>
                        </td>
                        <td className="text-center p-2">
                          {g.adjusted
                            ? <span className="text-green-600 font-semibold">+{(g.katrolScore - g.originalScore).toFixed(1)}</span>
                            : <span className="text-gray-400">—</span>
                          }
                        </td>
                        <td className="text-center p-2">
                          {g.adjusted
                            ? <Badge className="bg-blue-100 text-blue-700">Disesuaikan</Badge>
                            : <Badge variant="outline">Tidak Berubah</Badge>
                          }
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <AlertDialogFooter className="mt-4">
              <AlertDialogCancel onClick={() => { setSimulatedGrades([]); setShowDialog(false); }}>
                Batalkan
              </AlertDialogCancel>
              <Button onClick={applyKatrol} className="bg-gradient-to-r from-green-600 to-emerald-600">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Sahkan &amp; Kunci Katrol
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}