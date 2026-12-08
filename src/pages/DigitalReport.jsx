import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Download, Printer, QrCode } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import { toast } from 'sonner';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import usePageLock from '@/components/utils/usePageLock';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import QRCode from 'qrcode.react';
import { createPageUrl } from '@/utils';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import usePKBMClassFilter from '@/hooks/usePKBMClassFilter';
import PKBMFilters from '@/components/pkbm/PKBMFilters';

export default function DigitalReport() {
  const { canCreate, canEdit, canDelete } = usePageLock('digital_report');
  const { classWord, studentWord } = useSchoolTerminology();
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('Ganjil');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [showQRDialog, setShowQRDialog] = useState(false);

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students', selectedClass],
    queryFn: () => selectedClass ? base44.entities.Student.filter({ kelas_id: selectedClass }) : Promise.resolve([]),
    enabled: !!selectedClass,
  });

  const { data: grades = [] } = useQuery({
    queryKey: ['grades', selectedStudent, selectedSemester, selectedYear],
    queryFn: async () => {
      if (!selectedStudent) return [];
      const allGrades = await base44.entities.StudentGrade.list();
      const tahunFilter = selectedYear.includes('/') ? selectedYear : `${selectedYear}/${parseInt(selectedYear) + 1}`;
      return allGrades.filter(g => 
        g.siswa_id === selectedStudent &&
        g.semester === selectedSemester &&
        g.tahun_ajaran === tahunFilter
      );
    },
    enabled: !!selectedStudent,
  });

  const { data: behaviorRecords = [] } = useQuery({
    queryKey: ['behaviorRapor', selectedStudent, selectedSemester, selectedYear],
    queryFn: async () => {
      if (!selectedStudent) return [];
      const tahunFilter = selectedYear.includes('/') ? selectedYear : `${selectedYear}/${parseInt(selectedYear) + 1}`;
      const all = await base44.entities.StudentBehavior.filter({ siswa_id: selectedStudent });
      return all.filter(r => r.semester === selectedSemester && r.tahun_ajaran === tahunFilter);
    },
    enabled: !!selectedStudent,
  });

  const { data: ekstrakurikulerList = [] } = useQuery({
    queryKey: ['extracurriculars'],
    queryFn: () => base44.entities.Extracurricular.list(),
  });

  const { data: kokurikulerList = [] } = useQuery({
    queryKey: ['cocurriculars'],
    queryFn: () => base44.entities.Cocurricular.list(),
  });

  const { data: ekstrakurikulerAttendance = [] } = useQuery({
    queryKey: ['ekskul-attendance-rapor', selectedStudent, selectedSemester, selectedYear],
    queryFn: async () => {
      if (!selectedStudent) return [];
      return base44.entities.ExtracurricularAttendance.filter({ siswa_id: selectedStudent });
    },
    enabled: !!selectedStudent,
  });

  const { data: kokurikulerAttendance = [] } = useQuery({
    queryKey: ['kokul-attendance-rapor', selectedStudent, selectedSemester, selectedYear],
    queryFn: async () => {
      if (!selectedStudent) return [];
      return base44.entities.CocurricularAttendance.filter({ siswa_id: selectedStudent });
    },
    enabled: !!selectedStudent,
  });

  const { data: studentAttendance = [] } = useQuery({
    queryKey: ['student-attendance-rapor', selectedStudent, selectedSemester],
    queryFn: async () => {
      if (!selectedStudent) return [];
      return base44.entities.StudentAttendance.filter({ siswa_id: selectedStudent });
    },
    enabled: !!selectedStudent,
  });

  // Filter kehadiran berdasarkan semester (estimasi: ganjil Juli-Des, genap Jan-Jun)
  const filteredAttendance = studentAttendance.filter(a => {
    if (!a.tanggal) return false;
    const month = new Date(a.tanggal).getMonth() + 1;
    return selectedSemester === 'Ganjil' ? (month >= 7 && month <= 12) : (month >= 1 && month <= 6);
  });

  const attendanceSummary = {
    hadir: filteredAttendance.filter(a => a.status === 'Hadir').length,
    sakit: filteredAttendance.filter(a => a.status === 'Sakit').length,
    izin: filteredAttendance.filter(a => a.status === 'Izin').length,
    alpa: filteredAttendance.filter(a => a.status === 'Alpa').length,
  };

  // Agregasi nilai sikap per aspek (ambil nilai terbanyak/terakhir)
  const sikapSummary = (() => {
    const ASPEK = ['Kejujuran', 'Disiplin', 'Tanggung Jawab', 'Gotong Royong', 'Toleransi', 'Percaya Diri', 'Sopan Santun', 'Peduli Lingkungan'];
    return ASPEK.map(aspek => {
      const records = behaviorRecords.filter(r => r.aspek_sikap === aspek);
      if (records.length === 0) return null;
      // Ambil nilai terakhir
      const latest = records.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))[0];
      return { aspek, nilai: latest.nilai, deskripsi: latest.deskripsi };
    }).filter(Boolean);
  })();

  // Agregasi nilai ekskul per kegiatan
  const nilaiMap = { 1: 'Kurang', 2: 'Cukup', 3: 'Baik', 4: 'Sangat Baik' };
  const ekskuSummary = ekstrakurikulerList.map(ekskul => {
    const records = ekstrakurikulerAttendance.filter(a => a.ekstrakurikuler_id === ekskul.id);
    if (records.length === 0) return null;
    const withNilai = records.filter(a => a.nilai);
    let nilaiLabel = '-';
    if (withNilai.length > 0) {
      const avg = withNilai.reduce((sum, r) => sum + (r.nilai || 0), 0) / withNilai.length;
      nilaiLabel = nilaiMap[Math.round(avg)] || 'Cukup';
    }
    const hadir = records.filter(a => a.status === 'Hadir').length;
    return { nama: ekskul.nama_ekskul, nilai: nilaiLabel, hadir, total: records.length };
  }).filter(Boolean);

  const kokuSummary = kokurikulerList.map(kok => {
    const records = kokurikulerAttendance.filter(a => a.kokurikuler_id === kok.id);
    if (records.length === 0) return null;
    const withNilai = records.filter(a => a.nilai);
    let nilaiLabel = '-';
    if (withNilai.length > 0) {
      const avg = withNilai.reduce((sum, r) => sum + (r.nilai || 0), 0) / withNilai.length;
      nilaiLabel = nilaiMap[Math.round(avg)] || 'Cukup';
    }
    const hadir = records.filter(a => a.status === 'Hadir').length;
    return { nama: kok.nama_kokurikuler, nilai: nilaiLabel, hadir, total: records.length };
  }).filter(Boolean);

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  const { data: studentData } = useQuery({
    queryKey: ['student', selectedStudent],
    queryFn: () => base44.entities.Student.filter({ id: selectedStudent }).then(res => res[0]),
    enabled: !!selectedStudent,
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

  const handlePrintPDF = async () => {
    if (!selectedStudent || grades.length === 0) {
      toast.error(`Pilih ${studentWord.toLowerCase()} dan pastikan ada data nilai`);
      return;
    }

    const reportElement = document.getElementById('rapor-print-area');
    if (!reportElement) {
      toast.error('Area rapor tidak ditemukan');
      return;
    }

    try {
      toast.loading('Membuat PDF...');
      
      const canvas = await html2canvas(reportElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      window.open(pdf.output('bloburl'), '_blank');
      toast.dismiss();
      toast.success('PDF berhasil dibuat');
    } catch (error) {
      toast.dismiss();
      toast.error('Gagal membuat PDF');
      console.error(error);
    }
  };

  const publicPageUrl = `${window.location.origin}${createPageUrl('PublicDigitalReport')}?siswa_id=${selectedStudent}&kelas_id=${selectedClass}&semester=${selectedSemester}&tahun=${selectedYear}`;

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
      link.download = `qr-rapor-${studentData?.nama}.png`;
      link.click();
      toast.success('QR Code berhasil diunduh!');
    }
  };

  return (
    <div>
      <PageHeader
        title="Rapor Digital"
        description={`Cetak rapor ${studentWord.toLowerCase()} berdasarkan nilai`}
        actions={
          selectedStudent && grades.length > 0 && (
            <Button onClick={() => setShowQRDialog(true)} variant="outline">
              <QrCode className="w-4 h-4 mr-2" />
              QR Code
            </Button>
          )
        }
      />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filter Rapor</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <PKBMFilters
              filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
              filterPaket={filterPaket} setFilterPaket={setFilterPaket}
            />
            <div>
              <label className="text-sm font-medium mb-2 block">{classWord}</label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={`Pilih ${classWord}`} />
                </SelectTrigger>
                <SelectContent>
                  {filterClasses(classes).map((kelas) => (
                    <SelectItem key={kelas.id} value={kelas.id}>
                      {kelas.nama_kelas}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">{studentWord}</label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent} disabled={!selectedClass}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={`Pilih ${studentWord}`} />
                </SelectTrigger>
                <SelectContent>
                  {students.map((siswa) => (
                    <SelectItem key={siswa.id} value={siswa.id}>
                      {siswa.nama}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Semester</label>
              <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                <SelectTrigger className="w-full">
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
                <SelectTrigger className="w-full">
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

      {selectedStudent && grades.length > 0 && (
        <>
          <div className="mb-4 flex gap-2 print:hidden">
            <Button onClick={handlePrint} className="bg-blue-600">
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
          </div>

          <Card className="print:shadow-none print:border-0">
            <CardContent className="p-8" id="rapor-print-area">
              {/* Header Rapor */}
              <div className="text-center mb-6 border-b-2 border-gray-800 pb-4">
                <h1 className="text-2xl font-bold mb-1">{`LAPORAN HASIL BELAJAR ${studentWord.toUpperCase()}`}</h1>
                <h2 className="text-xl font-semibold mb-2">{schoolProfile?.nama_sekolah || 'SMP ADZ DZAKIRIN'}</h2>
                <p className="text-sm">Semester {selectedSemester} Tahun Ajaran {selectedYear}/{parseInt(selectedYear) + 1}</p>
              </div>

              {/* Identitas Siswa */}
              <div className="mb-6 grid grid-cols-2 gap-4">
                <div>
                  <table className="text-sm">
                    <tbody>
                      <tr>
                        <td className="py-1 pr-4 font-medium">Nama</td>
                        <td>: {studentData?.nama}</td>
                      </tr>
                      <tr>
                        <td className="py-1 pr-4 font-medium">NIS/NISN</td>
                        <td>: {studentData?.nis} / {studentData?.nisn}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div>
                  <table className="text-sm">
                    <tbody>
                      <tr>
                        <td className="py-1 pr-4 font-medium">{classWord}</td>
                        <td>: {classes.find(c => c.id === selectedClass)?.nama_kelas}</td>
                      </tr>
                      {classes.find(c => c.id === selectedClass)?.jurusan && (
                        <tr>
                          <td className="py-1 pr-4 font-medium">Jurusan</td>
                          <td>: {classes.find(c => c.id === selectedClass)?.jurusan}</td>
                        </tr>
                      )}
                      <tr>
                        <td className="py-1 pr-4 font-medium">Semester</td>
                        <td>: {selectedSemester}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Tabel Nilai Akademik */}
              <h3 className="font-bold text-sm mb-2 border-b border-gray-800 pb-1">A. NILAI AKADEMIK</h3>
              <table className="w-full border-collapse border border-gray-800 text-sm mb-6">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-gray-800 p-2 text-center" rowSpan="2">No</th>
                    <th className="border border-gray-800 p-2" rowSpan="2">Mata Pelajaran</th>
                    <th className="border border-gray-800 p-2 text-center" colSpan="3">Nilai</th>
                  </tr>
                  <tr className="bg-gray-100">
                    <th className="border border-gray-800 p-2 text-center">Angka</th>
                    <th className="border border-gray-800 p-2 text-center">Predikat</th>
                    <th className="border border-gray-800 p-2 text-center">Deskripsi</th>
                  </tr>
                </thead>
                <tbody>
                  {grades.map((grade, index) => {
                    const subject = subjects.find(s => s.id === grade.mapel_id);
                    const finalGrade = calculateFinalGrade(grade);
                    const predikat = getPredikat(finalGrade);
                    
                    return (
                      <tr key={grade.id}>
                        <td className="border border-gray-800 p-2 text-center">{index + 1}</td>
                        <td className="border border-gray-800 p-2">{subject?.nama_mapel || '-'}</td>
                        <td className="border border-gray-800 p-2 text-center font-semibold">{finalGrade}</td>
                        <td className="border border-gray-800 p-2 text-center font-semibold">{predikat}</td>
                        <td className="border border-gray-800 p-2 text-xs">
                          {predikat === 'A' && 'Sangat Baik'}
                          {predikat === 'B' && 'Baik'}
                          {predikat === 'C' && 'Cukup'}
                          {predikat === 'D' && 'Kurang'}
                          {predikat === 'E' && 'Sangat Kurang'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Penilaian Sikap */}
              <div className="mb-6">
                <h3 className="font-bold text-sm mb-2 border-b border-gray-800 pb-1">B. PENILAIAN SIKAP</h3>
                {sikapSummary.length > 0 ? (
                  <table className="w-full border-collapse border border-gray-800 text-sm">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-800 p-2 text-center w-8">No</th>
                        <th className="border border-gray-800 p-2 text-left">Aspek Sikap</th>
                        <th className="border border-gray-800 p-2 text-center w-32">Nilai</th>
                        <th className="border border-gray-800 p-2 text-left">Deskripsi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sikapSummary.map((s, i) => (
                        <tr key={s.aspek}>
                          <td className="border border-gray-800 p-2 text-center">{i + 1}</td>
                          <td className="border border-gray-800 p-2">{s.aspek}</td>
                          <td className="border border-gray-800 p-2 text-center font-semibold">{s.nilai}</td>
                          <td className="border border-gray-800 p-2 text-xs text-gray-600">{s.deskripsi || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-sm text-gray-400 italic">Tidak ada data penilaian sikap</p>
                )}
              </div>

              {/* Ekstrakurikuler */}
              <div className="mb-6">
                <h3 className="font-bold text-sm mb-2 border-b border-gray-800 pb-1">C. EKSTRAKURIKULER</h3>
                {ekskuSummary.length > 0 ? (
                  <table className="w-full border-collapse border border-gray-800 text-sm">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-800 p-2 text-center w-8">No</th>
                        <th className="border border-gray-800 p-2 text-left">Kegiatan</th>
                        <th className="border border-gray-800 p-2 text-center">Kehadiran</th>
                        <th className="border border-gray-800 p-2 text-center w-32">Nilai</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ekskuSummary.map((e, i) => (
                        <tr key={e.nama}>
                          <td className="border border-gray-800 p-2 text-center">{i + 1}</td>
                          <td className="border border-gray-800 p-2">{e.nama}</td>
                          <td className="border border-gray-800 p-2 text-center">{e.hadir}/{e.total}</td>
                          <td className="border border-gray-800 p-2 text-center font-semibold">{e.nilai}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-sm text-gray-400 italic">Tidak ada data ekstrakurikuler</p>
                )}
              </div>

              {/* Kokurikuler / Intrakurikuler */}
              <div className="mb-6">
                <h3 className="font-bold text-sm mb-2 border-b border-gray-800 pb-1">D. KOKURIKULER / INTRAKURIKULER</h3>
                {kokuSummary.length > 0 ? (
                  <table className="w-full border-collapse border border-gray-800 text-sm">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-800 p-2 text-center w-8">No</th>
                        <th className="border border-gray-800 p-2 text-left">Kegiatan</th>
                        <th className="border border-gray-800 p-2 text-center">Kehadiran</th>
                        <th className="border border-gray-800 p-2 text-center w-32">Nilai</th>
                      </tr>
                    </thead>
                    <tbody>
                      {kokuSummary.map((k, i) => (
                        <tr key={k.nama}>
                          <td className="border border-gray-800 p-2 text-center">{i + 1}</td>
                          <td className="border border-gray-800 p-2">{k.nama}</td>
                          <td className="border border-gray-800 p-2 text-center">{k.hadir}/{k.total}</td>
                          <td className="border border-gray-800 p-2 text-center font-semibold">{k.nilai}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-sm text-gray-400 italic">Tidak ada data kokurikuler</p>
                )}
              </div>

              {/* Kehadiran */}
              <div className="mb-6">
                <h3 className="font-bold text-sm mb-2 border-b border-gray-800 pb-1">E. REKAP KEHADIRAN</h3>
                <table className="w-full border-collapse border border-gray-800 text-sm">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-800 p-2 text-center">Hadir</th>
                      <th className="border border-gray-800 p-2 text-center">Sakit</th>
                      <th className="border border-gray-800 p-2 text-center">Izin</th>
                      <th className="border border-gray-800 p-2 text-center">Tanpa Keterangan (Alpa)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-800 p-2 text-center font-semibold">{attendanceSummary.hadir} hari</td>
                      <td className="border border-gray-800 p-2 text-center">{attendanceSummary.sakit} hari</td>
                      <td className="border border-gray-800 p-2 text-center">{attendanceSummary.izin} hari</td>
                      <td className="border border-gray-800 p-2 text-center">{attendanceSummary.alpa} hari</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* TTD */}
              <div className="grid grid-cols-2 gap-12 mt-12">
                <div className="text-center">
                  <p className="mb-16 text-sm">Orang Tua/Wali</p>
                  <p className="font-semibold border-t border-gray-800 inline-block px-12">(.....................)</p>
                </div>
                <div className="text-center">
                  <p className="mb-1 text-sm">{schoolProfile?.kabupaten || 'Kendal'}, _______________</p>
                  <p className="mb-14 text-sm">Wali Kelas</p>
                  <p className="font-semibold border-t border-gray-800 inline-block px-12">{teachers.find(t => t.id === classes.find(c => c.id === selectedClass)?.wali_kelas_id)?.nama || '(.....................)'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {selectedStudent && grades.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center text-gray-500">
            <p className="mb-2">Tidak ada data nilai untuk siswa ini di semester {selectedSemester} tahun ajaran {selectedYear}/{parseInt(selectedYear) + 1}</p>
            <p className="text-sm text-gray-400">Pastikan nilai sudah diinput di menu Manajemen Nilai Siswa</p>
          </CardContent>
        </Card>
      )}

      {/* QR Code Dialog */}
      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code Halaman Rapor Digital</DialogTitle>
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
                Scan QR code untuk membuka halaman rapor digital publik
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