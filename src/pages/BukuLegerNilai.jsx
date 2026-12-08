import React, { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Printer, Search, GraduationCap } from 'lucide-react';
import BukuLegerNilaiPrintView from '@/components/student/BukuLegerNilaiPrintView';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import usePKBMClassFilter from '@/hooks/usePKBMClassFilter';
import PKBMFilters from '@/components/pkbm/PKBMFilters';

export default function BukuLegerNilai() {
  const { studentWord, classWord } = useSchoolTerminology();
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterStatus, setFilterStatus] = useState('aktif'); // 'aktif' | 'keluar' | 'all'
  const [printStudent, setPrintStudent] = useState(null);
  const printRef = useRef(null);

  const { data: students = [], isLoading } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });
  const { data: grades = [] } = useQuery({ queryKey: ['studentGrades'], queryFn: () => base44.entities.StudentGrade.list() });
  const { data: attendances = [] } = useQuery({ queryKey: ['studentAttendances'], queryFn: () => base44.entities.StudentAttendance.list() });
  const { data: school } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || {}; } });

  const getClassName = (kelasId) => classes.find(c => c.id === kelasId)?.nama_kelas || '-';

  // Filter kelas berdasarkan wilayah & paket (PKBM)
  const pkbmFilteredClasses = filterClasses(classes);
  const allClassIds = new Set(classes.map(c => c.id));
  const pkbmClassIds = new Set(pkbmFilteredClasses.map(c => c.id));
  // Aktif jika filter PKBM menyaring sebagian kelas (bukan semua)
  const pkbmActive = pkbmClassIds.size > 0 && pkbmClassIds.size < allClassIds.size;

  const isStudentActive = (s) => !(s.tanggal_keluar || s.alasan_keluar);

  const filtered = students.filter(s => {
    const mSearch = !search || s.nama?.toLowerCase().includes(search.toLowerCase()) || (s.nis || '').includes(search);
    const mKelas = filterKelas === 'all' || s.kelas_id === filterKelas;
    const mPKBM = !pkbmActive || pkbmClassIds.has(s.kelas_id);
    const mStatus = filterStatus === 'all' || (filterStatus === 'aktif' && isStudentActive(s)) || (filterStatus === 'keluar' && !isStudentActive(s));
    return mSearch && mKelas && mPKBM && mStatus;
  }).sort((a, b) => (a.nama || '').localeCompare(b.nama || ''));

  const handlePrint = (student) => {
    setPrintStudent(student);
    setTimeout(() => {
      if (!printRef.current) return;
      const w = window.open('', '_blank');
      w.document.write(`<!DOCTYPE html><html><head><title>Leger Nilai - ${student.nama}</title><style>@page{size:A4;margin:0}body{margin:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>${printRef.current.innerHTML}</body></html>`);
      w.document.close();
      w.onload = () => { w.print(); };
    }, 300);
  };

  const studentGrades = printStudent ? grades.filter(g => g.siswa_id === printStudent.id) : [];
  const studentAttendances = printStudent ? attendances.filter(a => a.siswa_id === printStudent.id) : [];

  return (
    <div className="space-y-4">
      {/* Hidden print container */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }} ref={printRef}>
        {printStudent && (
          <BukuLegerNilaiPrintView
            student={printStudent}
            schoolProfile={school}
            className={getClassName(printStudent.kelas_id)}
            subjects={subjects}
            grades={studentGrades}
            attendances={studentAttendances}
          />
        )}
      </div>

      <div>
        <h1 className="text-2xl font-bold text-gray-800">Buku Leger Nilai {studentWord}</h1>
        <p className="text-gray-500 text-sm">Cetak rekap nilai dan kehadiran per {studentWord.toLowerCase()} (terintegrasi dengan data nilai dan absensi)</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-9" placeholder="Cari nama atau NIS..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={filterKelas} onValueChange={setFilterKelas}>
          <SelectTrigger className="w-44"><SelectValue placeholder={`Semua ${classWord}`} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua {classWord}</SelectItem>
            {pkbmFilteredClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-44"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="aktif">Aktif</SelectItem>
            <SelectItem value="keluar">Tidak Aktif / Lulus</SelectItem>
            <SelectItem value="all">Semua Status</SelectItem>
          </SelectContent>
        </Select>
        <PKBMFilters
          filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
          filterPaket={filterPaket} setFilterPaket={setFilterPaket}
        />
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="w-10">No</TableHead>
                <TableHead>Nama {studentWord}</TableHead>
                <TableHead>NIS</TableHead>
                <TableHead>{classWord}</TableHead>
                <TableHead>Data Nilai</TableHead>
                <TableHead>Data Kehadiran</TableHead>
                <TableHead className="w-20">Cetak</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-10">Loading...</TableCell></TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12">
                    <GraduationCap className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-400">Tidak ada data {studentWord.toLowerCase()}</p>
                  </TableCell>
                </TableRow>
              ) : filtered.map((s, i) => {
                const gradeCount = grades.filter(g => g.siswa_id === s.id).length;
                const attCount = attendances.filter(a => a.siswa_id === s.id).length;
                return (
                  <TableRow key={s.id} className="hover:bg-gray-50">
                    <TableCell className="text-center text-sm text-gray-500">{i + 1}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 text-blue-700 font-bold text-xs">{s.nama?.charAt(0)}</div>
                        <p className="font-medium text-sm">{s.nama}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{s.nis || '-'}</TableCell>
                    <TableCell className="text-sm">{getClassName(s.kelas_id)}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${gradeCount > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {gradeCount} entri
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${attCount > 0 ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                        {attCount} hari
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handlePrint(s)}>
                        <Printer className="w-4 h-4 text-green-600" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}