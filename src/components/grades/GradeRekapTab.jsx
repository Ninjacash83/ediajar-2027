import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Info } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function GradeRekapTab({
  filterClass, filterSemester, grades, subjects,
  getUniqueStudentsByClass, calculateFinalGrade, calculateKatrol,
  getClassName, getSubjectKKM, useKatrol, headerGradient, avgBadgeClass,
  jurusanEnabled, getJurusan
}) {
  if (!filterClass || !filterSemester) {
    return (
      <Card className="shadow-md">
        <CardContent className="p-8 text-center text-gray-500">
          <Info className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-lg">Pilih kelas dan semester untuk melihat rekap nilai</p>
        </CardContent>
      </Card>
    );
  }

  const classStudents = getUniqueStudentsByClass(filterClass);

  // Merge duplikat (siswa+mapel+semester+tahun_ajaran) sebelum diproses
  const mergedGrades = (() => {
    const filtered = grades.filter(g => g.kelas_id === filterClass && g.semester === filterSemester);
    const map = {};
    filtered.forEach(g => {
      const key = `${g.siswa_id}_${g.mapel_id}_${g.semester}_${g.tahun_ajaran || ''}`;
      if (!map[key]) {
        map[key] = { ...g };
      } else {
        Object.keys(g).forEach(field => {
          if ((g[field] !== null && g[field] !== undefined && g[field] !== 0 && g[field] !== '') &&
              (map[key][field] === null || map[key][field] === undefined || map[key][field] === 0 || map[key][field] === '')) {
            map[key][field] = g[field];
          }
        });
      }
    });
    return Object.values(map);
  })();

  const studentAverages = classStudents.map(student => {
    const studentGrades = mergedGrades.filter(g =>
      g.siswa_id === student.id
    );

    const subjectScores = subjects.map(subject => {
      const grade = studentGrades.find(g => g.mapel_id === subject.id);
      if (!grade) return null;
      if (useKatrol) {
        const originalScore = parseFloat(calculateFinalGrade(grade));
        const katrolResult = calculateKatrol(grade);
        const savedKatrol = grade.nilai_katrol ? parseFloat(grade.nilai_katrol) : null;
        return (savedKatrol && savedKatrol > originalScore) ? savedKatrol : katrolResult.katrol;
      }
      return parseFloat(calculateFinalGrade(grade));
    });

    const validScores = subjectScores.filter(s => s !== null);
    const average = validScores.length > 0
      ? validScores.reduce((a, b) => a + parseFloat(b), 0) / validScores.length
      : 0;

    return { student, studentGrades, subjectScores, average };
  });

  const sortedStudents = studentAverages
    .sort((a, b) => b.average - a.average)
    .map((item, index) => ({ ...item, rank: index + 1 }));

  return (
    <Card className="shadow-md">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className={`bg-gradient-to-r ${headerGradient}`}>
                <TableHead className="font-semibold">Peringkat</TableHead>
                <TableHead className="font-semibold">Nama Siswa</TableHead>
                <TableHead className="font-semibold">Kelas</TableHead>
                {jurusanEnabled && <TableHead className="font-semibold">Jurusan</TableHead>}
                {subjects.map((subject) => (
                  <TableHead key={subject.id} className="text-center font-semibold">{subject.nama_mapel}</TableHead>
                ))}
                <TableHead className="text-center font-semibold">Rata-rata</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={subjects.length + 4} className="text-center py-8 text-gray-500">
                    Pilih kelas dan semester untuk melihat rekap nilai
                  </TableCell>
                </TableRow>
              ) : (
                sortedStudents.map((item) => (
                  <TableRow key={item.student.id} className="hover:bg-gray-50">
                    <TableCell className="text-center">
                      <Badge className={
                        item.rank === 1 ? 'bg-yellow-500 text-white' :
                        item.rank === 2 ? 'bg-gray-400 text-white' :
                        item.rank === 3 ? 'bg-orange-600 text-white' :
                        'bg-gray-200 text-gray-700'
                      }>
                        {item.rank}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{item.student.nama}</TableCell>
                    <TableCell><Badge variant="outline">{getClassName(filterClass)}</Badge></TableCell>
                    {jurusanEnabled && <TableCell className="text-sm text-indigo-600">{getJurusan(filterClass) || '-'}</TableCell>}
                    {subjects.map((subject, sIdx) => {
                      const score = item.subjectScores[sIdx];
                      if (score === null) return <TableCell key={subject.id} className="text-center text-gray-400">-</TableCell>;
                      const kkm = getSubjectKKM(subject.id);
                      const numScore = parseFloat(score);
                      return (
                        <TableCell key={subject.id} className="text-center">
                          <Badge className={numScore >= kkm ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}>
                            {typeof score === 'number' ? score.toFixed(1) : score}
                          </Badge>
                        </TableCell>
                      );
                    })}
                    <TableCell className="text-center">
                      <Badge className={avgBadgeClass}>{item.average.toFixed(1)}</Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}