import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function GradeFilters({ classes, subjects, filterClass, setFilterClass, filterSubject, setFilterSubject, filterSemester, setFilterSemester, filterTahunAjaran, setFilterTahunAjaran, academicYears, jurusanEnabled, filteredSubjects, teachers, isAdmin }) {
  const { classWord } = useSchoolTerminology();
  const selectedClass = classes.find(c => c.id === filterClass);
  const jurusan = selectedClass?.jurusan;
  const displaySubjects = filteredSubjects || subjects;

  return (
    <Card className="mb-6 shadow-md">
      <CardContent className="p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <Select value={filterClass} onValueChange={setFilterClass}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder={`Filter ${classWord}`} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{`Semua ${classWord}`}</SelectItem>
              {classes.map((cls) => (
                <SelectItem key={cls.id} value={cls.id}>
                  {cls.nama_kelas}{cls.jurusan ? ` - ${cls.jurusan}` : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterSubject} onValueChange={setFilterSubject}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter Mapel" />
            </SelectTrigger>
            <SelectContent position="popper" side="bottom" align="start" sideOffset={4} className="max-h-60 overflow-y-auto">
              <SelectItem value="all">Semua Mapel</SelectItem>
              {displaySubjects.map((subj) => (
                <SelectItem key={subj.id} value={subj.id}>{formatSubjectLabel(subj, teachers || [], !!isAdmin)}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterSemester} onValueChange={setFilterSemester}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Semester" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua</SelectItem>
              <SelectItem value="Ganjil">Ganjil</SelectItem>
              <SelectItem value="Genap">Genap</SelectItem>
            </SelectContent>
          </Select>

          {academicYears && academicYears.length > 0 && setFilterTahunAjaran && (
            <Select value={filterTahunAjaran || 'all'} onValueChange={setFilterTahunAjaran}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Tahun Ajaran" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua TA</SelectItem>
                {academicYears.map((year) => (
                  <SelectItem key={year} value={year}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {jurusanEnabled && jurusan && (
            <Badge className="bg-indigo-100 text-indigo-700 px-3 py-1 text-sm">
              Jurusan: {jurusan}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}