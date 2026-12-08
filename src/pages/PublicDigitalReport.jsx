import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import StudentBackButton from '@/components/student/StudentBackButton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const STORAGE_KEY = 'app_identity';

export default function PublicDigitalReport() {
  const [filters, setFilters] = useState({
    siswa_id: '',
    kelas_id: '',
    semester: 'Ganjil',
    tahun: new Date().getFullYear().toString()
  });
  const { studentWord, classWord, t } = useSchoolTerminology();

  // Auto-detect siswa yang login
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlSiswaId = urlParams.get('siswa_id') || '';
    const urlKelasId = urlParams.get('kelas_id') || '';
    const urlSemester = urlParams.get('semester') || 'Ganjil';
    const urlTahun = urlParams.get('tahun') || new Date().getFullYear().toString();

    if (urlSiswaId) {
      setFilters({ siswa_id: urlSiswaId, kelas_id: urlKelasId, semester: urlSemester, tahun: urlTahun });
    } else {
      // Coba ambil dari localStorage (siswa yang login)
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const identity = saved ? JSON.parse(saved) : null;
        if (identity?.type === 'Siswa' && identity?.id) {
          setFilters(prev => ({ ...prev, siswa_id: identity.id, semester: urlSemester, tahun: urlTahun }));
        }
      } catch {}
    }
  }, []);

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: grades = [] } = useQuery({
    queryKey: ['grades', filters.siswa_id, filters.semester, filters.tahun],
    queryFn: async () => {
      if (!filters.siswa_id) return [];
      const allGrades = await base44.entities.StudentGrade.list();
      const tahunFilter = filters.tahun.includes('/') ? filters.tahun : `${filters.tahun}/${parseInt(filters.tahun) + 1}`;
      return allGrades.filter(g =>
        g.siswa_id === filters.siswa_id &&
        g.semester === filters.semester &&
        g.tahun_ajaran === tahunFilter
      );
    },
    enabled: !!filters.siswa_id,
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  const { data: allStudents = [] } = useQuery({
    queryKey: ['students', filters.kelas_id],
    queryFn: () => filters.kelas_id ? base44.entities.Student.filter({ kelas_id: filters.kelas_id }) : base44.entities.Student.list(),
  });

  const { data: studentData } = useQuery({
    queryKey: ['student', filters.siswa_id],
    queryFn: async () => {
      if (!filters.siswa_id) return null;
      const students = await base44.entities.Student.list();
      return students.find(s => s.id === filters.siswa_id);
    },
    enabled: !!filters.siswa_id,
  });

  // Auto-set kelas_id dari studentData jika belum ada
  useEffect(() => {
    if (studentData && studentData.kelas_id && !filters.kelas_id) {
      setFilters(prev => ({ ...prev, kelas_id: studentData.kelas_id }));
    }
  }, [studentData]);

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

  const { data: behaviorRecords = [] } = useQuery({
    queryKey: ['behaviorRapor', filters.siswa_id, filters.semester, filters.tahun],
    queryFn: async () => {
      if (!filters.siswa_id) return [];
      const tahunFilter = filters.tahun.includes('/') ? filters.tahun : `${filters.tahun}/${parseInt(filters.tahun) + 1}`;
      const all = await base44.entities.StudentBehavior.filter({ siswa_id: filters.siswa_id });
      return all.filter(r => r.semester === filters.semester && r.tahun_ajaran === tahunFilter);
    },
    enabled: !!filters.siswa_id,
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
    queryKey: ['ekskul-attendance-rapor', filters.siswa_id],
    queryFn: () => base44.entities.ExtracurricularAttendance.filter({ siswa_id: filters.siswa_id }),
    enabled: !!filters.siswa_id,
  });

  const { data: kokurikulerAttendance = [] } = useQuery({
    queryKey: ['kokul-attendance-rapor', filters.siswa_id],
    queryFn: () => base44.entities.CocurricularAttendance.filter({ siswa_id: filters.siswa_id }),
    enabled: !!filters.siswa_id,
  });

  const { data: studentAttendance = [] } = useQuery({
    queryKey: ['student-attendance-rapor', filters.siswa_id, filters.semester],
    queryFn: () => base44.entities.StudentAttendance.filter({ siswa_id: filters.siswa_id }),
    enabled: !!filters.siswa_id,
  });

  // Rekap kehadiran per semester
  const filteredAttendance = studentAttendance.filter(a => {
    if (!a.tanggal) return false;
    const month = new Date(a.tanggal).getMonth() + 1;
    return filters.semester === 'Ganjil' ? (month >= 7 && month <= 12) : (month >= 1 && month <= 6);
  });

  const attendanceSummary = {
    hadir: filteredAttendance.filter(a => a.status === 'Hadir').length,
    sakit: filteredAttendance.filter(a => a.status === 'Sakit').length,
    izin: filteredAttendance.filter(a => a.status === 'Izin').length,
    alpa: filteredAttendance.filter(a => a.status === 'Alpa').length,
  };

  // Penilaian Sikap
  const sikapSummary = (() => {
    const ASPEK = ['Kejujuran', 'Disiplin', 'Tanggung Jawab', 'Gotong Royong', 'Toleransi', 'Percaya Diri', 'Sopan Santun', 'Peduli Lingkungan'];
    return ASPEK.map(aspek => {
      const records = behaviorRecords.filter(r => r.aspek_sikap === aspek);
      if (records.length === 0) return null;
      const latest = records.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))[0];
      return { aspek, nilai: latest.nilai, deskripsi: latest.deskripsi };
    }).filter(Boolean);
  })();

  // Ekstrakurikuler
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

  // Kokurikuler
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

  const handlePrint = () => { window.print(); };

  // Cek apakah login sebagai siswa (tampilkan filter kelas/siswa hanya jika bukan siswa)
  const isStudentLogin = (() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const id = saved ? JSON.parse(saved) : null;
      return id?.type === 'Siswa';
    } catch { return false; }
  })();

  const selectedClass = filters.kelas_id;
  const selectedSemester = filters.semester;
  const selectedYear = filters.tahun;
  const selectedStudent = filters.siswa_id;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <StudentBackButton />
      <div className="max-w-4xl mx-auto">
        {/* Filter Card */}
        <Card className="mb-6 print:hidden">
          <CardHeader>
            <CardTitle>Filter Rapor</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Kelas & Siswa hanya tampil jika bukan siswa login */}
              {!isStudentLogin && (
                <>
                  <div>
                    <label className="text-sm font-medium mb-2 block">{classWord}</label>
                    <Select value={filters.kelas_id} onValueChange={(val) => setFilters(p => ({ ...p, kelas_id: val, siswa_id: '' }))}>
                      <SelectTrigger><SelectValue placeholder={`Pilih ${classWord}`} /></SelectTrigger>
                      <SelectContent>
                        {classes.map((kelas) => (
                          <SelectItem key={kelas.id} value={kelas.id}>{kelas.nama_kelas}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">{studentWord}</label>
                    <Select value={filters.siswa_id} onValueChange={(val) => setFilters(p => ({ ...p, siswa_id: val }))} disabled={!filters.kelas_id}>
                      <SelectTrigger><SelectValue placeholder={`Pilih ${studentWord}`} /></SelectTrigger>
                      <SelectContent>
                        {allStudents.map((siswa) => (
                          <SelectItem key={siswa.id} value={siswa.id}>{siswa.nama}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div>
                <label className="text-sm font-medium mb-2 block">Semester</label>
                <Select value={filters.semester} onValueChange={(val) => setFilters(p => ({ ...p, semester: val }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ganjil">Semester Ganjil</SelectItem>
                    <SelectItem value="Genap">Semester Genap</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Tahun Ajaran</label>
                <Select value={filters.tahun} onValueChange={(val) => setFilters(p => ({ ...p, tahun: val }))}>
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

        {selectedStudent && grades.length > 0 && (
          <div className="mb-4 print:hidden">
            <Button onClick={handlePrint} className="bg-blue-600">
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
          </div>
        )}

        {!selectedStudent ? (
          <Card>
            <CardContent className="p-8 text-center text-gray-500">
              <p className="mb-2">Pilih {classWord.toLowerCase()} dan {studentWord.toLowerCase()} untuk melihat rapor digital</p>
            </CardContent>
          </Card>
        ) : grades.length > 0 ? (
          <Card className="print:shadow-none print:border-0">
            <CardContent className="p-8" id="rapor-print-area">
              {/* Header Rapor */}
              <div className="text-center mb-6 border-b-2 border-gray-800 pb-4">
                <h1 className="text-2xl font-bold mb-1">LAPORAN HASIL BELAJAR SISWA</h1>
                <h2 className="text-xl font-semibold mb-2">{schoolProfile?.nama_sekolah || 'Sekolah'}</h2>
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
                        <td>: {classes.find(c => c.id === selectedClass)?.nama_kelas || studentData?.kelas_id}</td>
                      </tr>
                      <tr>
                        <td className="py-1 pr-4 font-medium">Semester</td>
                        <td>: {selectedSemester}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* A. Nilai Akademik */}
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

              {/* B. Penilaian Sikap */}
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

              {/* C. Ekstrakurikuler */}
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

              {/* D. Kokurikuler */}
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

              {/* E. Rekap Kehadiran */}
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
                  <p className="font-semibold border-t border-gray-800 inline-block px-12">
                    {teachers.find(t => t.id === classes.find(c => c.id === selectedClass)?.wali_kelas_id)?.nama || '(.........................)'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-8 text-center text-gray-500">
              Tidak ada data nilai untuk siswa ini di semester {selectedSemester} tahun ajaran {selectedYear}/{parseInt(selectedYear) + 1}.
            </CardContent>
          </Card>
        )}
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          #rapor-print-area, #rapor-print-area * { visibility: visible; }
          #rapor-print-area { position: absolute; left: 0; top: 0; width: 100%; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}

PublicDigitalReport.skipLayout = true;