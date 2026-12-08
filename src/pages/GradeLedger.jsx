import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileSpreadsheet, Download, Printer, QrCode } from 'lucide-react';
import useJurusan from '@/hooks/useJurusan';
import PageHeader from '@/components/ui/PageHeader';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import QRCode from 'qrcode.react';
import { createPageUrl } from '@/utils';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function GradeLedger() {
  const { canCreate, canEdit, canDelete } = usePageLock('grade_ledger');
  const { jurusanEnabled } = useJurusan();
  const { classWord, studentWord, teacherWord } = useSchoolTerminology();

  const { teacherIdentity, shouldFilterByGuru, isAdminGuru: isAdmin } = useTeacherIdentity();
  const [filterJurusan, setFilterJurusan] = useState('all');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('Ganjil');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [showQRDialog, setShowQRDialog] = useState(false);

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: subjectsAll = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list(),
  });

  const subjects = useMemo(() => {
    let result = shouldFilterByGuru
      ? subjectsAll.filter(s => s.guru_pengampu_id === teacherIdentity.id)
      : subjectsAll;

    if (selectedClass) {
      const scheduledMapelIds = new Set(
        schedules.filter(s => s.kelas_id === selectedClass && s.mapel_id && (s.jenis_slot === 'Pelajaran' || !s.jenis_slot)).map(s => s.mapel_id)
      );
      result = result.filter(s => scheduledMapelIds.has(s.id));
    }

    return result.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
  }, [subjectsAll, shouldFilterByGuru, teacherIdentity, selectedClass, schedules]);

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
    queryKey: ['students', selectedClass],
    queryFn: () => selectedClass ? base44.entities.Student.filter({ kelas_id: selectedClass }) : Promise.resolve([]),
    enabled: !!selectedClass,
  });

  const { data: grades = [] } = useQuery({
    queryKey: ['grades', selectedClass, selectedSubject, selectedSemester, selectedYear],
    queryFn: async () => {
      if (!selectedClass || !selectedSubject) return [];
      
      const allGrades = await base44.entities.StudentGrade.list();
      const tahunFilter = selectedYear.includes('/') ? selectedYear : `${selectedYear}/${parseInt(selectedYear) + 1}`;
      return allGrades.filter(g => 
        g.kelas_id === selectedClass &&
        g.mapel_id === selectedSubject &&
        g.semester === selectedSemester &&
        g.tahun_ajaran === tahunFilter
      );
    },
    enabled: !!selectedClass && !!selectedSubject,
  });

  const calculateFinalGrade = (grade) => {
    if (!grade) return 0;
    const components = [];
    const tugasVals = [1,2,3,4,5,6,7,8,9,10].map(i => grade[`tugas${i}`]).filter(v => v && v > 0);
    const uhVals = [1,2,3,4,5,6,7,8,9,10].map(i => grade[`uh${i}`]).filter(v => v && v > 0);
    const praktekVals = [1,2,3,4,5,6,7,8,9,10].map(i => grade[`praktek${i}`]).filter(v => v && v > 0);
    if (tugasVals.length) components.push(tugasVals.reduce((a,b) => a+b,0) / tugasVals.length);
    if (uhVals.length) components.push(uhVals.reduce((a,b) => a+b,0) / uhVals.length);
    if (praktekVals.length) components.push(praktekVals.reduce((a,b) => a+b,0) / praktekVals.length);
    ['nilai_asts','nilai_asas','nilai_asat','nilai_asaj'].forEach(k => { if (grade[k] && grade[k] > 0) components.push(grade[k]); });
    if (!components.length) return 0;
    const orig = components.reduce((a,b) => a+b,0) / components.length;
    const saved = grade.nilai_katrol ? parseFloat(grade.nilai_katrol) : null;
    return saved && saved > orig ? saved : Math.round(orig);
  };

  const getPredikat = (nilai) => {
    if (nilai >= 90) return 'A';
    if (nilai >= 80) return 'B';
    if (nilai >= 70) return 'C';
    if (nilai >= 60) return 'D';
    return 'E';
  };

  const handlePrint = () => {
    window.print();
  };

  // Mendeteksi kolom mana yang ada nilainya
  const getActiveColumns = () => {
    const active = {
      tugas: [false, false, false, false, false, false, false, false, false, false],
      uh: [false, false, false, false, false, false, false, false, false, false],
      praktek: [false, false, false, false, false, false, false, false, false, false],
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

  const handlePrintPDF = () => {
    if (!selectedClass || !selectedSubject) {
      toast.error(`Pilih ${classWord.toLowerCase()} dan mata pelajaran terlebih dahulu`);
      return;
    }

    const doc = new jsPDF('landscape');
    const activeColumns = getActiveColumns();
    
    // Header
    doc.setFontSize(16);
    doc.text('LEGER NILAI', 148, 15, { align: 'center' });
    doc.setFontSize(14);
    doc.text(schoolProfile?.nama_sekolah || 'SMP ADZ DZAKIRIN', 148, 22, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Semester ${selectedSemester} Tahun Ajaran ${selectedYear}/${parseInt(selectedYear) + 1}`, 148, 28, { align: 'center' });
    
    // Info
    doc.setFontSize(9);
    doc.text(`Mata Pelajaran: ${selectedSubjectData?.nama_mapel}`, 14, 36);
    doc.text(`${classWord}: ${selectedClassData?.nama_kelas}`, 14, 42);
    doc.text(`${teacherWord}: ${selectedTeacher?.nama || '-'}`, 14, 48);
    doc.text(`KKM: ${selectedSubjectData?.kkm || 75}`, 200, 36);
    
    // Build headers and table data dynamically
    const headers = ['No', 'Nama', 'NIS'];
    activeColumns.tugas.forEach((active, i) => active && headers.push(`T${i+1}`));
    activeColumns.uh.forEach((active, i) => active && headers.push(`UH${i+1}`));
    activeColumns.praktek.forEach((active, i) => active && headers.push(`P${i+1}`));
    if (activeColumns.asts) headers.push('ASTS');
    if (activeColumns.asas) headers.push('ASAS');
    if (activeColumns.asat) headers.push('ASAT');
    if (activeColumns.asaj) headers.push('ASAJ');
    headers.push('NA', 'P');
    
    const tableData = students.map((student, index) => {
      const grade = grades.find(g => g.siswa_id === student.id);
      const finalGrade = calculateFinalGrade(grade);
      const predikat = getPredikat(finalGrade);
      
      const row = [index + 1, student.nama, student.nis];
      activeColumns.tugas.forEach((active, i) => active && row.push(grade?.[`tugas${i+1}`] || '-'));
      activeColumns.uh.forEach((active, i) => active && row.push(grade?.[`uh${i+1}`] || '-'));
      activeColumns.praktek.forEach((active, i) => active && row.push(grade?.[`praktek${i+1}`] || '-'));
      if (activeColumns.asts) row.push(grade?.nilai_asts || '-');
      if (activeColumns.asas) row.push(grade?.nilai_asas || '-');
      if (activeColumns.asat) row.push(grade?.nilai_asat || '-');
      if (activeColumns.asaj) row.push(grade?.nilai_asaj || '-');
      row.push(finalGrade || '-', predikat);
      
      return row;
    });
    
    doc.autoTable({
      startY: 54,
      head: [headers],
      body: tableData,
      styles: { fontSize: 7, cellPadding: 1 },
      headStyles: { fillColor: [59, 130, 246] },
      columnStyles: {
        0: { cellWidth: 8 },
        1: { cellWidth: 40 },
        2: { cellWidth: 20 }
      }
    });
    
    window.open(doc.output('bloburl'), '_blank');
    toast.success('PDF berhasil dibuat');
  };

  const selectedSubjectData = subjects.find(s => s.id === selectedSubject);
  const selectedClassData = classes.find(c => c.id === selectedClass);
  const selectedTeacher = selectedSubjectData ? teachers.find(t => t.id === selectedSubjectData.guru_pengampu_id) : null;

  const publicPageUrl = `${window.location.origin}${createPageUrl('PublicGradeLedger')}?kelas_id=${selectedClass}&mapel_id=${selectedSubject}&semester=${selectedSemester}&tahun=${selectedYear}`;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(publicPageUrl);
    toast.success('Link berhasil disalin!');
  };

  const handleOpenPublicPage = () => {
    window.open(publicPageUrl, '_blank');
  };

  const downloadQR = () => {
    const canvas = document.getElementById('qr-code-canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = `qr-leger-${selectedClassData?.nama_kelas}-${selectedSubjectData?.nama_mapel}.png`;
      link.click();
      toast.success('QR Code berhasil diunduh!');
    }
  };

  return (
    <div>
      <PageHeader
        title="Leger Nilai"
        description={`Daftar nilai ${studentWord.toLowerCase()} per mata pelajaran`}
        actions={
          selectedClass && selectedSubject && (
            <Button onClick={() => setShowQRDialog(true)} variant="outline">
              <QrCode className="w-4 h-4 mr-2" />
              QR Code
            </Button>
          )
        }
      />

      <Card className="mb-6 print:hidden">
        <CardHeader>
          <CardTitle>Filter Leger Nilai</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {jurusanEnabled && (
              <div>
                <label className="text-sm font-medium mb-2 block">Jurusan</label>
                <Select value={filterJurusan} onValueChange={(v) => { setFilterJurusan(v); setSelectedClass(''); }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua Jurusan" />
                  </SelectTrigger>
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
              <label className="text-sm font-medium mb-2 block">{classWord}</label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger>
                  <SelectValue placeholder={`Pilih ${classWord}`} />
                </SelectTrigger>
                <SelectContent>
                  {classes
                    .filter(k => !jurusanEnabled || filterJurusan === 'all' || k.jurusan === filterJurusan)
                    .map((kelas) => (
                      <SelectItem key={kelas.id} value={kelas.id}>
                        {kelas.nama_kelas}{jurusanEnabled && kelas.jurusan ? ` (${kelas.jurusan})` : ''}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Mata Pelajaran</label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Mapel" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {formatSubjectLabel(subject, teachers, isAdmin)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Semester</label>
              <Select value={selectedSemester} onValueChange={setSelectedSemester}>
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
              <Select value={selectedYear} onValueChange={setSelectedYear}>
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

      {selectedClass && selectedSubject && (
        <>
          <div className="mb-4 flex gap-2 print:hidden">
            <Button onClick={handlePrint} className="bg-blue-600">
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
          </div>

          <Card className="print:shadow-none print:border-0">
            <CardContent className="p-8">
              {/* Header */}
              <div className="text-center mb-6 border-b-2 border-gray-800 pb-4">
                <h1 className="text-2xl font-bold mb-1">LEGER NILAI</h1>
                <h2 className="text-xl font-semibold mb-2">{schoolProfile?.nama_sekolah || 'SMP ADZ DZAKIRIN'}</h2>
                <p className="text-sm">Semester {selectedSemester} Tahun Ajaran {selectedYear}/{parseInt(selectedYear) + 1}</p>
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
                      <td className="py-1 pr-4 font-medium">{classWord}</td>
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
                  const ujianCount = [activeColumns.asts, activeColumns.asas, activeColumns.asat].filter(Boolean).length;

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
              <div className="mt-12 flex justify-end">
                <div className="text-center">
                  <p className="mb-1 text-sm">{schoolProfile?.kabupaten || 'Kendal'}, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <p className="mb-16 text-sm">{`${teacherWord} Mata Pelajaran`}</p>
                  <p className="font-semibold inline-block px-12">{selectedTeacher?.nama || '(.....................)'}</p>
                  <p className="text-sm mt-1">NIP. {selectedTeacher?.nip || '-'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* QR Code Dialog */}
      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code Halaman Leger Nilai</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-center p-6 bg-white rounded-lg">
              <QRCode 
                id="qr-code-canvas"
                value={publicPageUrl} 
                size={256}
                level="H"
                includeMargin={true}
              />
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600 text-center">
                Scan QR code untuk membuka halaman leger nilai publik
              </p>
              <div className="flex gap-2">
                <Button onClick={handleCopyUrl} variant="outline" className="flex-1">
                  Salin Link
                </Button>
                <Button onClick={handleOpenPublicPage} variant="outline" className="flex-1">
                  Buka Halaman
                </Button>
              </div>
              <Button onClick={downloadQR} className="w-full bg-blue-600">
                Download QR Code
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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