import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calculator, TrendingUp, CheckCircle2, XCircle, Info } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function GradeFinalTab({
  filteredGrades, filterClass, filterSubject, filterSemester, canEdit,
  calculateFinalGrade, calculateKatrol, calculateClassStats, calculateAverage,
  getStudentName, getSubjectName, getSubjectKKM, onSimulateKatrol, onEdit,
  jurusanEnabled, getJurusan
}) {
  const stats = calculateClassStats();

  return (
    <>
      {filterSubject && filterClass && filterSemester && (
        <Card className="mb-4 shadow-md bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <Info className="w-5 h-5 text-blue-600" />
                  Statistik Kelas
                </h3>
                {!stats ? (
                  <p className="text-gray-500">Pilih filter untuk melihat statistik</p>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div><p className="text-xs text-gray-600">Jumlah Siswa</p><p className="text-2xl font-bold text-gray-800">{stats.count}</p></div>
                    <div><p className="text-xs text-gray-600">Rata-rata Kelas</p><p className="text-2xl font-bold text-blue-600">{stats.average}</p></div>
                    <div><p className="text-xs text-gray-600">KKM</p><p className="text-2xl font-bold text-green-600">{stats.kkm}</p></div>
                    <div><p className="text-xs text-gray-600">Di Bawah KKM</p><p className="text-2xl font-bold text-red-600">{stats.belowKKM} ({stats.percentBelowKKM}%)</p></div>
                    <div><p className="text-xs text-gray-600">Nilai Min</p><p className="text-lg font-semibold text-gray-700">{stats.min}</p></div>
                    <div><p className="text-xs text-gray-600">Nilai Max</p><p className="text-lg font-semibold text-gray-700">{stats.max}</p></div>
                    <div><p className="text-xs text-gray-600">Median</p><p className="text-lg font-semibold text-gray-700">{stats.median}</p></div>
                    <div><p className="text-xs text-gray-600">Kesenjangan</p><p className="text-lg font-semibold text-gray-700">{(stats.max - stats.min).toFixed(1)}</p></div>
                  </div>
                )}
              </div>
              {canEdit && (
                <Button onClick={onSimulateKatrol} className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700">
                  <Calculator className="w-4 h-4 mr-2" />
                  Simulasikan Katrol Nilai
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-md">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-green-50 to-emerald-50">
                  <TableHead className="font-semibold">No</TableHead>
                  <TableHead className="font-semibold">Nama</TableHead>
                  {jurusanEnabled && <TableHead className="font-semibold">Jurusan</TableHead>}
                  <TableHead className="font-semibold">Mapel</TableHead>
                  <TableHead className="text-center font-semibold">Rata Tugas</TableHead>
                  <TableHead className="text-center font-semibold">Rata UH</TableHead>
                  <TableHead className="text-center font-semibold">Rata Praktek</TableHead>
                  <TableHead className="text-center font-semibold">ASTS</TableHead>
                  <TableHead className="text-center font-semibold">ASAS</TableHead>
                  <TableHead className="text-center font-semibold">ASAT</TableHead>
                  <TableHead className="text-center font-semibold">ASAJ</TableHead>
                  <TableHead className="text-center font-semibold">Nilai Asli</TableHead>
                  <TableHead className="text-center font-semibold">Nilai Katrol</TableHead>
                  <TableHead className="text-center font-semibold">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGrades.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={14} className="text-center py-8 text-gray-500">Belum ada data nilai</TableCell>
                  </TableRow>
                ) : (
                  filteredGrades.map((grade, idx) => {
                    const tugasAvg = calculateAverage([grade.tugas1, grade.tugas2, grade.tugas3, grade.tugas4, grade.tugas5, grade.tugas6, grade.tugas7, grade.tugas8, grade.tugas9, grade.tugas10]);
                    const uhAvg = calculateAverage([grade.uh1, grade.uh2, grade.uh3, grade.uh4, grade.uh5, grade.uh6, grade.uh7, grade.uh8, grade.uh9, grade.uh10]);
                    const praktekAvg = calculateAverage([grade.praktek1, grade.praktek2, grade.praktek3, grade.praktek4, grade.praktek5, grade.praktek6, grade.praktek7, grade.praktek8, grade.praktek9, grade.praktek10]);
                    const originalGrade = parseFloat(calculateFinalGrade(grade));
                    const katrolResult = calculateKatrol(grade);
                    const kkm = getSubjectKKM(grade.mapel_id);
                    // Gunakan nilai_katrol hanya jika lebih besar dari nilai asli; jika tidak, pakai nilai asli
                    const savedKatrol = grade.nilai_katrol ? parseFloat(grade.nilai_katrol) : null;
                    const finalGrade = (savedKatrol && savedKatrol > originalGrade) ? savedKatrol : katrolResult.katrol;
                    const isLulus = finalGrade >= kkm;
                    return (
                      <TableRow key={grade.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => onEdit(grade)}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell className="font-medium">{getStudentName(grade.siswa_id)}</TableCell>
                        {jurusanEnabled && <TableCell className="text-sm text-indigo-600">{getJurusan(grade.kelas_id) || '-'}</TableCell>}
                        <TableCell>{getSubjectName(grade.mapel_id)}</TableCell>
                        <TableCell className="text-center">{tugasAvg}</TableCell>
                        <TableCell className="text-center">{uhAvg}</TableCell>
                        <TableCell className="text-center">{praktekAvg}</TableCell>
                        <TableCell className="text-center">{grade.nilai_asts || '-'}</TableCell>
                        <TableCell className="text-center">{grade.nilai_asas || '-'}</TableCell>
                        <TableCell className="text-center">{grade.nilai_asat || '-'}</TableCell>
                        <TableCell className="text-center">{grade.nilai_asaj || '-'}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className="bg-gray-100 text-gray-700">{originalGrade.toFixed(1)}</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className={isLulus ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}>
                            {typeof finalGrade === 'number' ? finalGrade.toFixed(1) : finalGrade}
                            {katrolResult.adjusted && !grade.nilai_katrol && <TrendingUp className="w-3 h-3 ml-1 inline" />}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          {isLulus ? <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto" /> : <XCircle className="w-5 h-5 text-red-600 mx-auto" />}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}