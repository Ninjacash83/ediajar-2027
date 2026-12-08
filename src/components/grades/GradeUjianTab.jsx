import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Printer, Pencil, Trash2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function GradeUjianTab({ filteredGrades, onPrint, canEdit, canDelete, getStudentName, getClassName, getSubjectName, onEdit, onDelete, jurusanEnabled, getJurusan }) {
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
              <TableRow className="bg-gradient-to-r from-amber-50 to-orange-50">
                <TableHead className="font-semibold">No</TableHead>
                <TableHead className="font-semibold">Nama</TableHead>
                <TableHead className="font-semibold">Kelas</TableHead>
                {jurusanEnabled && <TableHead className="font-semibold">Jurusan</TableHead>}
                <TableHead className="font-semibold">Mapel</TableHead>
                <TableHead className="text-center font-semibold">ASTS</TableHead>
                <TableHead className="text-center font-semibold">ASAS</TableHead>
                <TableHead className="text-center font-semibold">ASAT</TableHead>
                <TableHead className="text-center font-semibold">ASAJ</TableHead>
                <TableHead className="text-center font-semibold">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredGrades.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-gray-500">Belum ada data nilai</TableCell>
                </TableRow>
              ) : (
                filteredGrades.map((grade, idx) => (
                  <TableRow key={grade.id} className="hover:bg-gray-50">
                    <TableCell>{idx + 1}</TableCell>
                    <TableCell className="font-medium">{getStudentName(grade.siswa_id)}</TableCell>
                    <TableCell><Badge variant="outline">{getClassName(grade.kelas_id)}</Badge></TableCell>
                    {jurusanEnabled && <TableCell className="text-sm text-indigo-600">{getJurusan(grade.kelas_id) || '-'}</TableCell>}
                    <TableCell className="text-sm">{getSubjectName(grade.mapel_id)}</TableCell>
                    <TableCell className="text-center">{grade.nilai_asts || '-'}</TableCell>
                    <TableCell className="text-center">{grade.nilai_asas || '-'}</TableCell>
                    <TableCell className="text-center">{grade.nilai_asat || '-'}</TableCell>
                    <TableCell className="text-center">{grade.nilai_asaj || '-'}</TableCell>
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
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}