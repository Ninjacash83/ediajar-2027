import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Printer, Plus, Pencil, Trash2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

/**
 * Shared tab component for Tugas, UH, and Praktek score tables.
 * type: 'tugas' | 'uh' | 'praktek'
 */
export default function GradeScoreTab({
  type, prefix, headerGradient, badgeClass,
  filteredGrades, num, setNum, onPrint, canEdit, canDelete,
  getStudentName, getClassName, getSubjectName, calculateAverage,
  onEdit, onDelete, jurusanEnabled, getJurusan
}) {
  const fieldPrefix = type; // 'tugas', 'uh', 'praktek'

  const getAvg = (grade) => {
    const vals = Array.from({ length: 10 }, (_, i) => grade[`${fieldPrefix}${i + 1}`]);
    return calculateAverage(vals);
  };

  return (
    <Card className="shadow-md">
      <CardContent className="p-0">
        <div className="p-4 border-b flex justify-end">
          <Button variant="outline" size="sm" onClick={onPrint}>
            <Printer className="w-4 h-4 mr-2" />
            Cetak PDF
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className={`bg-gradient-to-r ${headerGradient}`}>
                <TableHead className="font-semibold">No</TableHead>
                <TableHead className="font-semibold">Nama</TableHead>
                <TableHead className="font-semibold">Kelas</TableHead>
                {jurusanEnabled && <TableHead className="font-semibold">Jurusan</TableHead>}
                <TableHead className="font-semibold">Mapel</TableHead>
                {Array.from({ length: num }).map((_, idx) => (
                  <TableHead key={idx} className="text-center font-semibold">{prefix}{idx + 1}</TableHead>
                ))}
                {num < 10 && (
                  <TableHead className="text-center font-semibold">
                    <Button variant="ghost" size="sm" onClick={() => setNum(prev => Math.min(prev + 1, 10))} className="h-6 w-6 p-0">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </TableHead>
                )}
                <TableHead className="text-center font-semibold">Rata-rata</TableHead>
                <TableHead className="text-center font-semibold">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredGrades.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={15} className="text-center py-8 text-gray-500">Belum ada data nilai</TableCell>
                </TableRow>
              ) : (
                filteredGrades.map((grade, idx) => {
                  const avg = getAvg(grade);
                  const jurusan = getJurusan(grade.kelas_id);
                  return (
                    <TableRow key={grade.id} className="hover:bg-gray-50">
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell className="font-medium">{getStudentName(grade.siswa_id)}</TableCell>
                      <TableCell><Badge variant="outline">{getClassName(grade.kelas_id)}</Badge></TableCell>
                      {jurusanEnabled && <TableCell className="text-sm text-indigo-600">{jurusan || '-'}</TableCell>}
                      <TableCell className="text-sm">{getSubjectName(grade.mapel_id)}</TableCell>
                      {Array.from({ length: num }).map((_, tidx) => (
                        <TableCell key={tidx} className="text-center">{grade[`${fieldPrefix}${tidx + 1}`] || '-'}</TableCell>
                      ))}
                      {num < 10 && <TableCell></TableCell>}
                      <TableCell className="text-center">
                        <Badge className={badgeClass}>{avg}</Badge>
                      </TableCell>
                      <TableCell>
                        {(canEdit || canDelete) && (
                          <div className="flex justify-center gap-1">
                            {canEdit && (
                              <Button variant="ghost" size="icon" onClick={() => onEdit(grade)} className="h-8 w-8">
                                <Pencil className="h-4 w-4 text-blue-600" />
                              </Button>
                            )}
                            {canDelete && (
                              <Button variant="ghost" size="icon" onClick={() => onDelete(grade)} className="h-8 w-8">
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            )}
                          </div>
                        )}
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
  );
}