import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import StudentBackButton from '@/components/student/StudentBackButton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function PublicGradeLedger() {
  const [filters, setFilters] = useState({
    kelas_id: '',
    mapel_id: '',
    semester: 'Ganjil',
    tahun: new Date().getFullYear().toString()
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    setFilters({
      kelas_id: urlParams.get('kelas_id') || '',
      mapel_id: urlParams.get('mapel_id') || '',
      semester: urlParams.get('semester') || 'Ganjil',
      tahun: urlParams.get('tahun') || new Date().getFullYear().toString()
    });
  }, []);

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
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

  const { data: students = [] } = useQuery({
    queryKey: ['students', filters.kelas_id],
    queryFn: () => filters.kelas_id ? base44.entities.Student.filter({ kelas_id: filters.kelas_id }) : Promise.resolve([]),
    enabled: !!filters.kelas_id,
  });

  const { studentWord, classWord, schoolWord } = useSchoolTerminology();

  const { data: grades = [] } = useQuery({
    queryKey: ['grades', filters.kelas_id, filters.mapel_id, filters.semester, filters.tahun],
    queryFn: async () => {
      if (!filters.kelas_id || !filters.mapel_id) return [];
      
      const allGrades = await base44.entities.StudentGrade.list();
      const tahunFilter = filters.tahun.includes('/') ? filters.tahun : `${filters.tahun}/${parseInt(filters.tahun) + 1}`;
      return allGrades.filter(g => 
        g.kelas_id === filters.kelas_id &&
        g.mapel_id === filters.mapel_id &&
        g.semester === filters.semester &&
        g.tahun_ajaran === tahunFilter
      );
    },
    enabled: !!filters.kelas_id && !!filters.mapel_id,
  });

  const calculateFinalGrade = (grade) => {
    if (!grade) return 0;
    
    // Kumpulkan semua nilai yang ada
    const allScores = [];
    
    // Tambahkan nilai tugas
    [grade.tugas1, grade.tugas2, grade.tugas3, grade.tugas4, grade.tugas5, grade.tugas6,
     grade.tugas7, grade.tugas8, grade.tugas9, grade.tugas10].forEach(val => {
      if (val && val > 0) allScores.push(val);
    });
    
    // Tambahkan nilai ulangan harian
    [grade.uh1, grade.uh2, grade.uh3, grade.uh4, grade.uh5, grade.uh6,
     grade.uh7, grade.uh8, grade.uh9, grade.uh10].forEach(val => {
      if (val && val > 0) allScores.push(val);
    });
    
    // Tambahkan nilai praktek
    [grade.praktek1, grade.praktek2, grade.praktek3, grade.praktek4, grade.praktek5, grade.praktek6,
     grade.praktek7, grade.praktek8, grade.praktek9, grade.praktek10].forEach(val => {
      if (val && val > 0) allScores.push(val);
    });
    
    // Tambahkan nilai ujian
    if (grade.nilai_asts && grade.nilai_asts > 0) allScores.push(grade.nilai_asts);
    if (grade.nilai_asas && grade.nilai_asas > 0) allScores.push(grade.nilai_asas);
    if (grade.nilai_asat && grade.nilai_asat > 0) allScores.push(grade.nilai_asat);
    
    // Hitung rata-rata sederhana
    if (allScores.length === 0) return 0;
    const average = allScores.reduce((sum, score) => sum + score, 0) / allScores.length;
    
    return grade.nilai_katrol || Math.round(average);
  };

  const getPredikat = (nilai) => {
    if (nilai >= 90) return 'A';
    if (nilai >= 80) return 'B';
    if (nilai >= 70) return 'C';
    if (nilai >= 60) return 'D';
    return 'E';
  };

  const getActiveColumns = () => {
    const active = {
      tugas: Array(10).fill(false),
      uh: Array(10).fill(false),
      praktek: Array(10).fill(false),
      asts: false,
      asas: false,
      asat: false,
      asaj: false
    };

    grades.forEach(grade => {
      for (let i = 1; i <= 10; i++) {
        if (grade[`tugas${i}`]) active.tugas[i-1] = true;
        if (grade[`uh${i}`]) active.uh[i-1] = true;
        if (grade[`praktek${i}`]) active.praktek[i-1] = true;
      }
      if (grade.nilai_asts) active.asts = true;
      if (grade.nilai_asas) active.asas = true;
      if (grade.nilai_asat) active.asat = true;
      if (grade.nilai_asaj) active.asaj = true;
    });

    return active;
  };

  const handlePrint = () => {
    window.print();
  };

  const selectedSubjectData = subjects.find(s => s.id === filters.mapel_id);
  const selectedClassData = classes.find(c => c.id === filters.kelas_id);
  const selectedTeacher = selectedSubjectData ? teachers.find(t => t.id === selectedSubjectData.guru_pengampu_id) : null;

  if (!filters.kelas_id || !filters.mapel_id) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <StudentBackButton />
        <div className="max-w-4xl mx-auto pt-10">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Leger Nilai</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500 text-sm mb-4">Pilih kelas dan mata pelajaran untuk melihat leger nilai.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Kelas</label>
                  <Select value={filters.kelas_id} onValueChange={(val) => setFilters({...filters, kelas_id: val})}>
                    <SelectTrigger><SelectValue placeholder="Pilih Kelas" /></SelectTrigger>
                    <SelectContent>
                      {classes.map((kelas) => (
                        <SelectItem key={kelas.id} value={kelas.id}>{kelas.nama_kelas}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Mata Pelajaran</label>
                  <Select value={filters.mapel_id} onValueChange={(val) => setFilters({...filters, mapel_id: val})}>
                    <SelectTrigger><SelectValue placeholder="Pilih Mata Pelajaran" /></SelectTrigger>
                    <SelectContent>
                      {subjects.map((subject) => (
                        <SelectItem key={subject.id} value={subject.id}>{subject.nama_mapel}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Semester</label>
                  <Select value={filters.semester} onValueChange={(val) => setFilters({...filters, semester: val})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ganjil">Semester Ganjil</SelectItem>
                      <SelectItem value="Genap">Semester Genap</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Tahun Ajaran</label>
                  <Select value={filters.tahun} onValueChange={(val) => setFilters({...filters, tahun: val})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2024">2024/2025</SelectItem>
                      <SelectItem value="2025">2025/2026</SelectItem>
                      <SelectItem value="2026">2026/2027</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <StudentBackButton />
      <div className="max-w-7xl mx-auto">
        {/* Filter Card */}
        <Card className="mb-6 print:hidden">
          <CardHeader>
            <CardTitle>Filter Leger Nilai</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Kelas</label>
                <Select value={filters.kelas_id} onValueChange={(val) => {
                  setFilters({...filters, kelas_id: val});
                  const url = new URL(window.location);
                  url.searchParams.set('kelas_id', val);
                  window.history.replaceState({}, '', url);
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Kelas" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((kelas) => (
                      <SelectItem key={kelas.id} value={kelas.id}>
                        {kelas.nama_kelas}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Mata Pelajaran</label>
                <Select value={filters.mapel_id} onValueChange={(val) => {
                  setFilters({...filters, mapel_id: val});
                  const url = new URL(window.location);
                  url.searchParams.set('mapel_id', val);
                  window.history.replaceState({}, '', url);
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Mapel" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((subject) => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.nama_mapel}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Semester</label>
                <Select value={filters.semester} onValueChange={(val) => {
                  setFilters({...filters, semester: val});
                  const url = new URL(window.location);
                  url.searchParams.set('semester', val);
                  window.history.replaceState({}, '', url);
                }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ganjil">Semester Ganjil</SelectItem>
                    <SelectItem value="Genap">Semester Genap</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Tahun Ajaran</label>
                <Select value={filters.tahun} onValueChange={(val) => {
                  setFilters({...filters, tahun: val});
                  const url = new URL(window.location);
                  url.searchParams.set('tahun', val);
                  window.history.replaceState({}, '', url);
                }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2024">2024/2025</SelectItem>
                    <SelectItem value="2025">2025/2026</SelectItem>
                    <SelectItem value="2026">2026/2027</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mb-4 print:hidden">
          <Button onClick={handlePrint} className="bg-blue-600">
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
        </div>

        <Card className="print:shadow-none print:border-0">
          <CardContent className="p-8">
            {/* Header */}
            <div className="text-center mb-6 border-b-2 border-gray-800 pb-4">
              <h1 className="text-2xl font-bold mb-1">LEGER NILAI</h1>
              <h2 className="text-xl font-semibold mb-2">{schoolProfile?.nama_sekolah || schoolWord}</h2>
              <p className="text-sm">Semester {filters.semester} Tahun Ajaran {filters.tahun}/{parseInt(filters.tahun) + 1}</p>
            </div>

            {/* Info */}
            <div className="mb-6">
              <table className="text-sm">
                <tbody>
                  <tr>
                    <td className="py-1 pr-4 font-medium w-32">Mata Pelajaran</td>
                    <td>: {selectedSubjectData?.nama_mapel}</td>
                  </tr>
                  <tr>
                    <td className="py-1 pr-4 font-medium">Kelas</td>
                    <td>: {selectedClassData?.nama_kelas}</td>
                  </tr>
                  <tr>
                    <td className="py-1 pr-4 font-medium">KKM</td>
                    <td>: {selectedSubjectData?.kkm || 75}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Tabel */}
            <div className="overflow-x-auto">
              {(() => {
                const activeColumns = getActiveColumns();
                const tugasCount = activeColumns.tugas.filter(Boolean).length;
                const uhCount = activeColumns.uh.filter(Boolean).length;
                const praktekCount = activeColumns.praktek.filter(Boolean).length;

                return (
                  <table className="w-full border-collapse border border-gray-800 text-xs">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-800 p-2 text-center" rowSpan="2">No</th>
                        <th className="border border-gray-800 p-2" rowSpan="2">{`Nama ${studentWord}`}</th>
                        <th className="border border-gray-800 p-2" rowSpan="2">NIS</th>
                        {tugasCount > 0 && <th className="border border-gray-800 p-2 text-center" colSpan={tugasCount}>Tugas</th>}
                        {uhCount > 0 && <th className="border border-gray-800 p-2 text-center" colSpan={uhCount}>UH</th>}
                        {praktekCount > 0 && <th className="border border-gray-800 p-2 text-center" colSpan={praktekCount}>Praktek</th>}
                        {activeColumns.asts && <th className="border border-gray-800 p-2 text-center" rowSpan="2">ASTS</th>}
                        {activeColumns.asas && <th className="border border-gray-800 p-2 text-center" rowSpan="2">ASAS</th>}
                        {activeColumns.asat && <th className="border border-gray-800 p-2 text-center" rowSpan="2">ASAT</th>}
                        {activeColumns.asaj && <th className="border border-gray-800 p-2 text-center" rowSpan="2">ASAJ</th>}
                        <th className="border border-gray-800 p-2 text-center" rowSpan="2">NA</th>
                        <th className="border border-gray-800 p-2 text-center" rowSpan="2">Predikat</th>
                      </tr>
                      <tr className="bg-gray-100">
                        {activeColumns.tugas.map((active, i) => active && (
                          <th key={`t${i}`} className="border border-gray-800 p-1 text-center">{i+1}</th>
                        ))}
                        {activeColumns.uh.map((active, i) => active && (
                          <th key={`uh${i}`} className="border border-gray-800 p-1 text-center">{i+1}</th>
                        ))}
                        {activeColumns.praktek.map((active, i) => active && (
                          <th key={`p${i}`} className="border border-gray-800 p-1 text-center">{i+1}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student, index) => {
                        const grade = grades.find(g => g.siswa_id === student.id);
                        const finalGrade = calculateFinalGrade(grade);
                        const predikat = getPredikat(finalGrade);
                        
                        return (
                          <tr key={student.id}>
                            <td className="border border-gray-800 p-2 text-center">{index + 1}</td>
                            <td className="border border-gray-800 p-2">{student.nama}</td>
                            <td className="border border-gray-800 p-2 text-center">{student.nis}</td>
                            {activeColumns.tugas.map((active, i) => active && (
                              <td key={`t${i}`} className="border border-gray-800 p-2 text-center">{grade?.[`tugas${i+1}`] || '-'}</td>
                            ))}
                            {activeColumns.uh.map((active, i) => active && (
                              <td key={`uh${i}`} className="border border-gray-800 p-2 text-center">{grade?.[`uh${i+1}`] || '-'}</td>
                            ))}
                            {activeColumns.praktek.map((active, i) => active && (
                              <td key={`p${i}`} className="border border-gray-800 p-2 text-center">{grade?.[`praktek${i+1}`] || '-'}</td>
                            ))}
                            {activeColumns.asts && <td className="border border-gray-800 p-2 text-center">{grade?.nilai_asts || '-'}</td>}
                            {activeColumns.asas && <td className="border border-gray-800 p-2 text-center">{grade?.nilai_asas || '-'}</td>}
                            {activeColumns.asat && <td className="border border-gray-800 p-2 text-center">{grade?.nilai_asat || '-'}</td>}
                            {activeColumns.asaj && <td className="border border-gray-800 p-2 text-center">{grade?.nilai_asaj || '-'}</td>}
                            <td className="border border-gray-800 p-2 text-center font-semibold">{finalGrade || '-'}</td>
                            <td className="border border-gray-800 p-2 text-center font-semibold">{predikat}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                );
              })()}
            </div>

            {/* TTD */}
            <div className="mt-12 text-right">
              <p className="mb-1 text-sm">{schoolProfile?.kabupaten || 'Kendal'}, _______________</p>
              <p className="mb-16 text-sm">Guru Mata Pelajaran</p>
              <p className="font-semibold border-t border-gray-800 inline-block px-12">{selectedTeacher?.nama || '(.....................)'}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: landscape;
          }
          body * {
            visibility: hidden;
          }
          .print\\:shadow-none, .print\\:shadow-none * {
            visibility: visible;
          }
          .print\\:shadow-none {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

PublicGradeLedger.skipLayout = true;