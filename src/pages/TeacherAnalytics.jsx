import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/components/ui/PageHeader';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Users, BookOpen, ClipboardCheck, Award, TrendingUp, UserCheck, Filter, BarChart2, Printer, Shield } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#84cc16'];

const calculateFinalGrade = (grade) => {
  const allScores = [];
  [grade.tugas1, grade.tugas2, grade.tugas3, grade.tugas4, grade.tugas5, grade.tugas6].forEach(v => { if (v && v > 0) allScores.push(v); });
  [grade.uh1, grade.uh2, grade.uh3, grade.uh4, grade.uh5, grade.uh6].forEach(v => { if (v && v > 0) allScores.push(v); });
  [grade.praktek1, grade.praktek2, grade.praktek3, grade.praktek4, grade.praktek5, grade.praktek6].forEach(v => { if (v && v > 0) allScores.push(v); });
  if (grade.nilai_asts > 0) allScores.push(grade.nilai_asts);
  if (grade.nilai_asas > 0) allScores.push(grade.nilai_asas);
  if (allScores.length === 0) return 0;
  return allScores.reduce((a, b) => a + b, 0) / allScores.length;
};

export default function TeacherAnalytics() {
  const [activeTab, setActiveTab] = useState('overview');
  const { teacherWord, t } = useSchoolTerminology();

  const TABS = [
    { id: 'overview', label: 'Ikhtisar', icon: BarChart2 },
    { id: 'subjects', label: 'Mata Pelajaran', icon: BookOpen },
    { id: 'attendance', label: `Kehadiran ${teacherWord}`, icon: ClipboardCheck },
    { id: 'students', label: 'Performa Siswa', icon: Users },
    { id: 'evaluation', label: 'Monitoring & Supervisi', icon: Shield },
  ];
  const [selectedTeacher, setSelectedTeacher] = useState('all');
  const [selectedSemester, setSelectedSemester] = useState('Ganjil');

  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: async () => { const d = await base44.entities.Teacher.list(); return d.filter(t => t.status_aktif !== false).sort((a,b)=>a.nama.localeCompare(b.nama)); } });
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: grades = [] } = useQuery({ queryKey: ['grades'], queryFn: () => base44.entities.StudentGrade.list() });
  const { data: schedules = [] } = useQuery({ queryKey: ['schedules'], queryFn: () => base44.entities.Schedule.list() });
  const { data: teacherAttendance = [] } = useQuery({ queryKey: ['teacherAttendance'], queryFn: () => base44.entities.TeacherAttendance.list() });
  const { data: supervisions = [] } = useQuery({ queryKey: ['teacherSupervisions'], queryFn: () => base44.entities.TeacherSupervision.list() });
  const { data: monitorings = [] } = useQuery({ queryKey: ['learningMonitorings'], queryFn: () => base44.entities.LearningMonitoring.list() });
  const { data: performanceAssessments = [] } = useQuery({ queryKey: ['teacherPerformanceAssessments'], queryFn: () => base44.entities.TeacherPerformanceAssessment.list() });
  const { data: evaluations = [] } = useQuery({ queryKey: ['teacherEvaluations'], queryFn: () => base44.entities.TeacherEvaluation.list() });
  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0]; }
  });

  const tahunAjaran = schoolProfile?.tahun_ajaran;

  const activeTeacher = useMemo(() => {
    if (selectedTeacher === 'all') return null;
    return teachers.find(t => t.id === selectedTeacher) || null;
  }, [selectedTeacher, teachers]);

  // Mapel yang diajar guru terpilih
  const teacherSubjects = useMemo(() => {
    if (selectedTeacher === 'all') return subjects;
    return subjects.filter(s => s.guru_pengampu_id === selectedTeacher);
  }, [subjects, selectedTeacher]);

  // Jadwal guru terpilih
  const teacherSchedules = useMemo(() => {
    if (selectedTeacher === 'all') return schedules;
    return schedules.filter(s => s.guru_id === selectedTeacher);
  }, [schedules, selectedTeacher]);

  // Kehadiran guru terpilih
  const teacherAttendanceData = useMemo(() => {
    if (selectedTeacher === 'all') return teacherAttendance;
    return teacherAttendance.filter(a => a.guru_id === selectedTeacher);
  }, [teacherAttendance, selectedTeacher]);

  // Summary stats kehadiran guru
  const attendanceSummary = useMemo(() => {
    const hadir = teacherAttendanceData.filter(a => a.status === 'Hadir').length;
    const izin = teacherAttendanceData.filter(a => a.status === 'Izin').length;
    const sakit = teacherAttendanceData.filter(a => a.status === 'Sakit').length;
    const alpa = teacherAttendanceData.filter(a => a.status === 'Alpa').length;
    const total = teacherAttendanceData.length;
    const pct = total ? (hadir / total * 100) : 0;
    return { hadir, izin, sakit, alpa, total, pct: pct.toFixed(1) };
  }, [teacherAttendanceData]);

  // Tren kehadiran guru per bulan
  const attendanceTrendData = useMemo(() => {
    const byMonth = {};
    teacherAttendanceData.forEach(a => {
      const month = a.tanggal ? a.tanggal.slice(0, 7) : null;
      if (!month) return;
      if (!byMonth[month]) byMonth[month] = { month, Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0 };
      byMonth[month][a.status] = (byMonth[month][a.status] || 0) + 1;
    });
    return Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month)).slice(-8).map(d => ({ ...d, month: d.month.replace('-', '/') }));
  }, [teacherAttendanceData]);

  // Pie distribusi kehadiran guru
  const attendancePieData = useMemo(() => {
    const data = [
      { name: 'Hadir', value: attendanceSummary.hadir },
      { name: 'Izin', value: attendanceSummary.izin },
      { name: 'Sakit', value: attendanceSummary.sakit },
      { name: 'Alpa', value: attendanceSummary.alpa },
    ].filter(d => d.value > 0);
    return data;
  }, [attendanceSummary]);

  // Rata-rata nilai siswa per mapel yang diajar guru
  const subjectGradeData = useMemo(() => {
    return teacherSubjects.map(subj => {
      const subjectGrades = grades.filter(g =>
        g.mapel_id === subj.id &&
        g.semester === selectedSemester &&
        (!tahunAjaran || g.tahun_ajaran === tahunAjaran)
      );
      const scores = subjectGrades.map(g => calculateFinalGrade(g)).filter(v => v > 0);
      const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      const kkm = subj.kkm || 75;
      const belowKKM = scores.filter(s => s < kkm).length;
      const pctTuntas = scores.length ? ((scores.length - belowKKM) / scores.length * 100) : 0;
      return {
        mapel: subj.nama_mapel.length > 14 ? subj.nama_mapel.slice(0, 14) + '…' : subj.nama_mapel,
        fullName: subj.nama_mapel,
        avg: parseFloat(avg.toFixed(1)),
        kkm,
        belowKKM,
        pctTuntas: parseFloat(pctTuntas.toFixed(1)),
        totalSiswa: scores.length,
      };
    }).filter(d => d.avg > 0);
  }, [teacherSubjects, grades, selectedSemester, tahunAjaran]);

  // Radar performa mapel
  const radarData = useMemo(() => subjectGradeData.map(d => ({ subject: d.mapel, rata: d.avg, fullName: d.fullName })), [subjectGradeData]);

  // Distribusi nilai siswa (per guru terpilih / semua)
  const gradeDistData = useMemo(() => {
    const relevantMapelIds = new Set(teacherSubjects.map(s => s.id));
    const relevantGrades = grades.filter(g =>
      relevantMapelIds.has(g.mapel_id) &&
      g.semester === selectedSemester &&
      (!tahunAjaran || g.tahun_ajaran === tahunAjaran)
    );
    const scores = relevantGrades.map(g => calculateFinalGrade(g)).filter(v => v > 0);
    const dist = { 'A (≥90)': 0, 'B (80-89)': 0, 'C (70-79)': 0, 'D (<70)': 0 };
    scores.forEach(s => {
      if (s >= 90) dist['A (≥90)']++;
      else if (s >= 80) dist['B (80-89)']++;
      else if (s >= 70) dist['C (70-79)']++;
      else dist['D (<70)']++;
    });
    return Object.entries(dist).map(([name, value]) => ({ name, value })).filter(d => d.value > 0);
  }, [teacherSubjects, grades, selectedSemester, tahunAjaran]);

  // Perbandingan antar guru (rata-rata nilai mapel yang diajar)
  const teacherComparisonData = useMemo(() => {
    return teachers.map(teacher => {
      const tSubjects = subjects.filter(s => s.guru_pengampu_id === teacher.id);
      const allScores = tSubjects.flatMap(subj =>
        grades.filter(g =>
          g.mapel_id === subj.id &&
          g.semester === selectedSemester &&
          (!tahunAjaran || g.tahun_ajaran === tahunAjaran)
        ).map(g => calculateFinalGrade(g)).filter(v => v > 0)
      );
      const avg = allScores.length ? allScores.reduce((a, b) => a + b, 0) / allScores.length : 0;
      const tAttendance = teacherAttendance.filter(a => a.guru_id === teacher.id);
      const hadirCount = tAttendance.filter(a => a.status === 'Hadir').length;
      const pctHadir = tAttendance.length ? (hadirCount / tAttendance.length * 100) : 0;
      return {
        nama: teacher.nama.length > 16 ? teacher.nama.slice(0, 16) + '…' : teacher.nama,
        fullName: teacher.nama,
        'Rata-rata Nilai Siswa': parseFloat(avg.toFixed(1)),
        '% Kehadiran': parseFloat(pctHadir.toFixed(1)),
        jumlahMapel: tSubjects.length,
      };
    }).filter(d => d['Rata-rata Nilai Siswa'] > 0 || d['% Kehadiran'] > 0);
  }, [teachers, subjects, grades, teacherAttendance, selectedSemester, tahunAjaran]);

  // Data Monitoring & Supervisi per guru
  const evaluationData = useMemo(() => {
    return teachers.map(teacher => {
      const tSupervisions = supervisions.filter(s => s.guru_id === teacher.id && s.semester === selectedSemester);
      const tMonitorings = monitorings.filter(m => m.guru_id === teacher.id && m.semester === selectedSemester);
      const tPerformance = performanceAssessments.filter(p => p.guru_id === teacher.id && p.semester === selectedSemester);
      const tEvaluations = evaluations.filter(e => e.guru_id === teacher.id && e.semester === selectedSemester);

      const avgSupervisi = tSupervisions.length ? (
        tSupervisions.reduce((sum, s) => {
          const scores = [s.perencanaan_pembelajaran, s.pelaksanaan_pembukaan, s.pelaksanaan_inti, s.pelaksanaan_penutup, s.pengelolaan_kelas, s.penggunaan_media, s.penilaian_pembelajaran, s.penguasaan_materi, s.interaksi_siswa].filter(Boolean);
          return sum + (scores.length ? scores.reduce((a,b)=>a+b,0)/scores.length : 0);
        }, 0) / tSupervisions.length
      ) : null;

      const avgMonitoring = tMonitorings.length ? (
        tMonitorings.reduce((sum, m) => {
          const scores = [m.kesesuaian_rpp, m.keaktifan_siswa, m.penggunaan_metode, m.penggunaan_media, m.penilaian_harian, m.tindak_lanjut].filter(Boolean);
          return sum + (scores.length ? scores.reduce((a,b)=>a+b,0)/scores.length : 0);
        }, 0) / tMonitorings.length
      ) : null;

      const avgPKG = tPerformance.length ? (
        tPerformance.reduce((sum, p) => {
          const scores = [p.kompetensi_pedagogik, p.kompetensi_kepribadian, p.kompetensi_sosial, p.kompetensi_profesional].filter(Boolean);
          return sum + (scores.length ? scores.reduce((a,b)=>a+b,0)/scores.length : 0);
        }, 0) / tPerformance.length
      ) : null;

      const avgEvaluasi = tEvaluations.length ? (
        tEvaluations.reduce((sum, e) => {
          const scores = [e.pencapaian_target_kurikulum, e.kualitas_rencana_pembelajaran, e.pelaksanaan_pembelajaran, e.hasil_belajar_siswa, e.pengembangan_diri, e.kontribusi_sekolah, e.kerjasama_tim, e.komunikasi_ortu].filter(Boolean);
          return sum + (scores.length ? scores.reduce((a,b)=>a+b,0)/scores.length : 0);
        }, 0) / tEvaluations.length
      ) : null;

      const allScores = [avgSupervisi, avgMonitoring].filter(v => v !== null);
      const pkgPKGNormalized = avgPKG !== null ? avgPKG : null;
      const evaluasiNormalized = avgEvaluasi !== null ? avgEvaluasi : null;

      return {
        id: teacher.id,
        nama: teacher.nama,
        supervisi: avgSupervisi !== null ? parseFloat((avgSupervisi * 25).toFixed(1)) : null, // scale 1-4 to 0-100
        monitoring: avgMonitoring !== null ? parseFloat((avgMonitoring * 25).toFixed(1)) : null,
        pkg: pkgPKGNormalized !== null ? parseFloat(pkgPKGNormalized.toFixed(1)) : null,
        evaluasi: evaluasiNormalized !== null ? parseFloat(evaluasiNormalized.toFixed(1)) : null,
        jmlSupervisi: tSupervisions.length,
        jmlMonitoring: tMonitorings.length,
        jmlPKG: tPerformance.length,
        jmlEvaluasi: tEvaluations.length,
      };
    }).filter(d => d.jmlSupervisi > 0 || d.jmlMonitoring > 0 || d.jmlPKG > 0 || d.jmlEvaluasi > 0);
  }, [teachers, supervisions, monitorings, performanceAssessments, evaluations, selectedSemester]);

  const filteredEvalData = useMemo(() => {
    if (selectedTeacher === 'all') return evaluationData;
    return evaluationData.filter(d => d.id === selectedTeacher);
  }, [evaluationData, selectedTeacher]);

  // Jadwal mengajar per hari
  const scheduleByDay = useMemo(() => {
    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    return days.map(hari => ({
      hari,
      'Jam Mengajar': teacherSchedules.filter(s => s.hari === hari).length,
    })).filter(d => d['Jam Mengajar'] > 0);
  }, [teacherSchedules]);

  const totalJamMengajar = teacherSchedules.length;

  const handleCetakPDF = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const namaSekolah = schoolProfile?.nama_sekolah || 'Sekolah';
    const namaGuru = activeTeacher ? activeTeacher.nama : `Semua ${teacherWord}`;

    doc.setFontSize(14); doc.setFont('helvetica', 'bold');
    doc.text('ANALITIK GURU', 105, 15, { align: 'center' });
    doc.setFontSize(11); doc.setFont('helvetica', 'normal');
    doc.text(namaSekolah, 105, 22, { align: 'center' });
    doc.setFontSize(9);
    doc.text(`${teacherWord}: ${namaGuru} | Semester: ${selectedSemester} | Tahun Ajaran: ${tahunAjaran || '-'}`, 105, 28, { align: 'center' });
    doc.line(14, 31, 196, 31);

    // Ringkasan
    doc.setFontSize(11); doc.setFont('helvetica', 'bold');
    doc.text('Ringkasan', 14, 38);
    autoTable(doc, {
      startY: 41,
      head: [[`Jumlah ${teacherWord}`, 'Mapel Diampu', '% Kehadiran', 'Jam Mengajar/Minggu']],
      body: [[selectedTeacher === 'all' ? teachers.length : 1, teacherSubjects.length, attendanceSummary.pct + '%', totalJamMengajar]],
      theme: 'grid', headStyles: { fillColor: [99, 102, 241] }, styles: { fontSize: 9, halign: 'center' }
    });

    // Performa per Mapel
    if (subjectGradeData.length > 0) {
      doc.setFontSize(11); doc.setFont('helvetica', 'bold');
      doc.text('Performa per Mata Pelajaran', 14, doc.lastAutoTable.finalY + 8);
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 11,
        head: [['Mata Pelajaran', 'KKM', 'Rata-rata Nilai', 'Total Siswa', 'Di Bawah KKM', '% Tuntas', 'Status']],
        body: [...subjectGradeData].sort((a, b) => b.avg - a.avg).map(item => [
          item.fullName, item.kkm, item.avg, item.totalSiswa, item.belowKKM, item.pctTuntas + '%',
          item.avg >= item.kkm ? 'Tuntas' : 'Belum Tuntas'
        ]),
        theme: 'striped', headStyles: { fillColor: [99, 102, 241] }, styles: { fontSize: 8 }
      });
    }

    // Rekap Kehadiran Guru
    doc.setFontSize(11); doc.setFont('helvetica', 'bold');
    doc.text(`Rekap Kehadiran ${teacherWord}`, 14, doc.lastAutoTable.finalY + 8);
    if (selectedTeacher === 'all') {
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 11,
        head: [[`Nama ${teacherWord}`, 'Hadir', 'Izin', 'Sakit', 'Alpa', '% Hadir']],
        body: teachers.map(teacher => {
          const ta = teacherAttendance.filter(a => a.guru_id === teacher.id);
          const hadir = ta.filter(a => a.status === 'Hadir').length;
          const izin = ta.filter(a => a.status === 'Izin').length;
          const sakit = ta.filter(a => a.status === 'Sakit').length;
          const alpa = ta.filter(a => a.status === 'Alpa').length;
          const pct = ta.length ? (hadir / ta.length * 100).toFixed(1) + '%' : '-';
          return [teacher.nama, hadir, izin, sakit, alpa, pct];
        }),
        theme: 'striped', headStyles: { fillColor: [34, 197, 94] }, styles: { fontSize: 8 }
      });
    } else {
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 11,
        head: [['Hadir', 'Izin', 'Sakit', 'Alpa', 'Total', '% Hadir']],
        body: [[attendanceSummary.hadir, attendanceSummary.izin, attendanceSummary.sakit, attendanceSummary.alpa, attendanceSummary.total, attendanceSummary.pct + '%']],
        theme: 'grid', headStyles: { fillColor: [34, 197, 94] }, styles: { fontSize: 9, halign: 'center' }
      });
    }

    // Tabel Performa Guru (jika semua guru)
    if (selectedTeacher === 'all' && teacherComparisonData.length > 0) {
      doc.setFontSize(11); doc.setFont('helvetica', 'bold');
      doc.text(`Tabel Performa Semua ${teacherWord}`, 14, doc.lastAutoTable.finalY + 8);
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 11,
        head: [[`Nama ${teacherWord}`, 'Jml Mapel', 'Rata-rata Nilai Siswa', '% Kehadiran', 'Kategori']],
        body: [...teacherComparisonData].sort((a, b) => b['Rata-rata Nilai Siswa'] - a['Rata-rata Nilai Siswa']).map(item => {
          const cat = item['Rata-rata Nilai Siswa'] >= 85 ? 'Sangat Baik'
            : item['Rata-rata Nilai Siswa'] >= 75 ? 'Baik'
            : item['Rata-rata Nilai Siswa'] >= 65 ? 'Cukup' : 'Perlu Perhatian';
          return [item.fullName, item.jumlahMapel, item['Rata-rata Nilai Siswa'], item['% Kehadiran'] + '%', cat];
        }),
        theme: 'striped', headStyles: { fillColor: [99, 102, 241] }, styles: { fontSize: 8 }
      });
    }

    // Monitoring & Supervisi
    if (evaluationData.length > 0) {
      const evalRows = (selectedTeacher === 'all' ? evaluationData : evaluationData.filter(d => d.id === selectedTeacher)).map(d => {
        const scores = [d.supervisi, d.monitoring, d.pkg, d.evaluasi].filter(v => v !== null);
        const overall = scores.length ? (scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1) : '-';
        const cat = overall === '-' ? '-'
          : overall >= 85 ? 'Sangat Baik'
          : overall >= 75 ? 'Baik'
          : overall >= 65 ? 'Cukup' : 'Perlu Pembinaan';
        return [
          d.nama,
          d.supervisi !== null ? `${d.supervisi} (${d.jmlSupervisi}x)` : '-',
          d.monitoring !== null ? `${d.monitoring} (${d.jmlMonitoring}x)` : '-',
          d.pkg !== null ? `${d.pkg} (${d.jmlPKG}x)` : '-',
          d.evaluasi !== null ? `${d.evaluasi} (${d.jmlEvaluasi}x)` : '-',
          cat
        ];
      });
      doc.setFontSize(11); doc.setFont('helvetica', 'bold');
      doc.text(`Rekap Monitoring & Supervisi ${teacherWord}`, 14, doc.lastAutoTable.finalY + 8);
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 11,
        head: [[`Nama ${teacherWord}`, 'Supervisi', 'Monitoring', 'PKG', 'Evaluasi', 'Kategori']],
        body: evalRows,
        theme: 'striped', headStyles: { fillColor: [124, 58, 237] }, styles: { fontSize: 8 }
      });
    }

    doc.setFontSize(8); doc.setTextColor(150);
    doc.text(`Dicetak: ${new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}`, 14, doc.lastAutoTable.finalY + 8);

    const pdfBlob = doc.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);
    const printWindow = window.open(pdfUrl, '_blank');
    if (printWindow) printWindow.addEventListener('load', () => printWindow.print());
  };

  return (
    <div>
      <PageHeader
        title={`Analitik ${teacherWord}`}
        description={`Pantau kinerja mengajar, kehadiran, dan efektivitas ${teacherWord.toLowerCase()} secara menyeluruh`}
        actions={
          <Button onClick={handleCetakPDF} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
            <Printer className="w-4 h-4" />
            Cetak PDF
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 bg-white rounded-xl p-4 shadow-sm">
        <div className="flex items-center gap-1 text-gray-500">
          <Filter className="w-4 h-4" />
          <span className="text-xs font-semibold">Filter:</span>
        </div>
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1">{teacherWord}</label>
          <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
            <SelectTrigger><SelectValue placeholder={`Semua ${teacherWord}`} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{`Semua ${teacherWord}`}</SelectItem>
              {teachers.map(t => <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 min-w-[140px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1">Semester</label>
          <Select value={selectedSemester} onValueChange={setSelectedSemester}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Ganjil">Ganjil</SelectItem>
              <SelectItem value="Genap">Genap</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {activeTeacher && (
          <div className="flex items-end">
            <Badge className="bg-indigo-100 text-indigo-700 text-sm px-3 py-2">
              {activeTeacher.nama} · {activeTeacher.jabatan}
            </Badge>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center"><Users className="w-5 h-5 text-indigo-600" /></div>
              <div><p className="text-xs text-gray-500">{`Jumlah ${teacherWord}`}</p><p className="text-2xl font-bold text-indigo-600">{selectedTeacher === 'all' ? teachers.length : 1}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center"><BookOpen className="w-5 h-5 text-emerald-600" /></div>
              <div><p className="text-xs text-gray-500">Mapel Diampu</p><p className="text-2xl font-bold text-emerald-600">{teacherSubjects.length}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center"><ClipboardCheck className="w-5 h-5 text-blue-600" /></div>
              <div><p className="text-xs text-gray-500">% Kehadiran</p><p className="text-2xl font-bold text-blue-600">{attendanceSummary.pct}%</p></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center"><Award className="w-5 h-5 text-amber-600" /></div>
              <div><p className="text-xs text-gray-500">Jam Mengajar/Minggu</p><p className="text-2xl font-bold text-amber-600">{totalJamMengajar}</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-indigo-50'}`}
          >
            <tab.icon className="w-4 h-4" />
            {t(tab.label)}
          </button>
        ))}
      </div>

      {/* TAB: Ikhtisar */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Rata-rata nilai siswa per mapel */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base"><Award className="w-4 h-4 text-indigo-600" />Rata-rata Nilai Siswa per Mapel</CardTitle>
              </CardHeader>
              <CardContent>
                {subjectGradeData.length === 0 ? <p className="text-center text-gray-400 py-10">Belum ada data nilai</p> : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={subjectGradeData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="mapel" tick={{ fontSize: 10 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v, n, p) => [v, p.payload.fullName]} />
                      <Bar dataKey="avg" name="Rata-rata" radius={[4, 4, 0, 0]}>
                        {subjectGradeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Radar per mapel */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="w-4 h-4 text-purple-600" />Profil Penguasaan Mapel</CardTitle>
              </CardHeader>
              <CardContent>
                {radarData.length === 0 ? <p className="text-center text-gray-400 py-10">Belum ada data nilai</p> : (
                  <ResponsiveContainer width="100%" height={260}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#e5e7eb" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} />
                      <Radar name="Rata-rata" dataKey="rata" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                      <Tooltip formatter={(v, n, p) => [v, p.payload.fullName]} />
                    </RadarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Jadwal per hari */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base"><ClipboardCheck className="w-4 h-4 text-blue-600" />Distribusi Jam Mengajar per Hari</CardTitle>
              </CardHeader>
              <CardContent>
                {teacherSchedules.length === 0 ? <p className="text-center text-gray-400 py-10">Belum ada jadwal</p> : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={scheduleByDay} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="hari" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="Jam Mengajar" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Distribusi nilai siswa */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base"><Award className="w-4 h-4 text-amber-600" />Distribusi Nilai Siswa</CardTitle>
              </CardHeader>
              <CardContent>
                {gradeDistData.length === 0 ? <p className="text-center text-gray-400 py-10">Belum ada data nilai</p> : (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={gradeDistData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={95} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {gradeDistData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* TAB: Mata Pelajaran */}
      {activeTab === 'subjects' && (
        <div className="space-y-6">
          {subjectGradeData.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-16 text-center text-gray-400">Belum ada data nilai untuk semester ini</CardContent>
            </Card>
          ) : (
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base"><BookOpen className="w-4 h-4 text-indigo-600" />Detail Performa per Mata Pelajaran</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-indigo-50">
                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Mata Pelajaran</th>
                        <th className="text-center px-4 py-3 font-semibold text-gray-700">KKM</th>
                        <th className="text-right px-4 py-3 font-semibold text-indigo-700">Rata-rata Nilai</th>
                        <th className="text-center px-4 py-3 font-semibold text-gray-700">Total Siswa</th>
                        <th className="text-center px-4 py-3 font-semibold text-red-600">Di Bawah KKM</th>
                        <th className="text-center px-4 py-3 font-semibold text-emerald-600">% Tuntas</th>
                        <th className="text-center px-4 py-3 font-semibold text-gray-700">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...subjectGradeData].sort((a, b) => b.avg - a.avg).map((item, idx) => {
                        const status = item.avg >= item.kkm
                          ? { label: 'Tuntas', color: 'bg-emerald-100 text-emerald-700' }
                          : { label: 'Belum Tuntas', color: 'bg-red-100 text-red-600' };
                        return (
                          <tr key={idx} className="border-t border-gray-50 hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium text-gray-800">{item.fullName}</td>
                            <td className="px-4 py-3 text-center text-gray-600">{item.kkm}</td>
                            <td className={`px-4 py-3 text-right font-bold ${item.avg < item.kkm ? 'text-red-600' : 'text-indigo-600'}`}>{item.avg}</td>
                            <td className="px-4 py-3 text-center text-gray-600">{item.totalSiswa}</td>
                            <td className="px-4 py-3 text-center font-semibold text-red-500">{item.belowKKM}</td>
                            <td className="px-4 py-3 text-center">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 bg-gray-100 rounded-full h-2">
                                  <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${item.pctTuntas}%` }} />
                                </div>
                                <span className="text-xs font-bold w-10 text-right">{item.pctTuntas}%</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`text-xs px-2 py-1 rounded-full font-semibold ${status.color}`}>{status.label}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* TAB: Kehadiran Guru */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Hadir', value: attendanceSummary.hadir, color: 'bg-emerald-100 text-emerald-700' },
              { label: 'Izin', value: attendanceSummary.izin, color: 'bg-blue-100 text-blue-700' },
              { label: 'Sakit', value: attendanceSummary.sakit, color: 'bg-amber-100 text-amber-700' },
              { label: 'Alpa', value: attendanceSummary.alpa, color: 'bg-red-100 text-red-700' },
            ].map((item, i) => (
              <Card key={i} className="border-0 shadow-sm">
                <CardContent className="p-5 text-center">
                  <p className="text-xs text-gray-500 mb-1">{item.label}</p>
                  <p className={`text-3xl font-bold ${item.color.split(' ')[1]}`}>{item.value}</p>
                  <p className="text-xs text-gray-400 mt-1">hari</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="w-4 h-4 text-indigo-600" />Tren Kehadiran per Bulan</CardTitle>
              </CardHeader>
              <CardContent>
                {attendanceTrendData.length === 0 ? <p className="text-center text-gray-400 py-10">Belum ada data kehadiran</p> : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={attendanceTrendData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="Hadir" fill="#22c55e" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="Izin" fill="#6366f1" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="Sakit" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="Alpa" fill="#ef4444" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base"><UserCheck className="w-4 h-4 text-emerald-600" />Distribusi Kehadiran</CardTitle>
              </CardHeader>
              <CardContent>
                {attendancePieData.length === 0 ? <p className="text-center text-gray-400 py-10">Belum ada data kehadiran</p> : (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={attendancePieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={95} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {attendancePieData.map((_, i) => <Cell key={i} fill={['#22c55e', '#6366f1', '#f59e0b', '#ef4444'][i]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Tabel per guru */}
          {selectedTeacher === 'all' && (
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base"><Users className="w-4 h-4 text-blue-600" />Rekap Kehadiran per {teacherWord}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-blue-50">
                        <th className="text-left px-4 py-3 font-semibold text-gray-700">{`Nama ${teacherWord}`}</th>
                        <th className="text-center px-4 py-3 font-semibold text-emerald-600">Hadir</th>
                        <th className="text-center px-4 py-3 font-semibold text-blue-600">Izin</th>
                        <th className="text-center px-4 py-3 font-semibold text-amber-600">Sakit</th>
                        <th className="text-center px-4 py-3 font-semibold text-red-600">Alpa</th>
                        <th className="text-center px-4 py-3 font-semibold text-gray-700">% Hadir</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teachers.map((teacher, idx) => {
                        const ta = teacherAttendance.filter(a => a.guru_id === teacher.id);
                        const hadir = ta.filter(a => a.status === 'Hadir').length;
                        const izin = ta.filter(a => a.status === 'Izin').length;
                        const sakit = ta.filter(a => a.status === 'Sakit').length;
                        const alpa = ta.filter(a => a.status === 'Alpa').length;
                        const pct = ta.length ? (hadir / ta.length * 100).toFixed(1) : '-';
                        return (
                          <tr key={idx} className="border-t border-gray-50 hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium text-gray-800">{teacher.nama}</td>
                            <td className="px-4 py-3 text-center font-semibold text-emerald-600">{hadir}</td>
                            <td className="px-4 py-3 text-center font-semibold text-blue-600">{izin}</td>
                            <td className="px-4 py-3 text-center font-semibold text-amber-600">{sakit}</td>
                            <td className="px-4 py-3 text-center font-semibold text-red-500">{alpa}</td>
                            <td className="px-4 py-3 text-center">
                              <span className={`text-xs px-2 py-1 rounded-full font-bold ${pct !== '-' && parseFloat(pct) >= 90 ? 'bg-emerald-100 text-emerald-700' : pct !== '-' && parseFloat(pct) >= 75 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'}`}>
                                {pct}{pct !== '-' ? '%' : ''}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* TAB: Performa Siswa */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          {teacherComparisonData.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-16 text-center text-gray-400">Belum ada data</CardContent>
            </Card>
          ) : (
            <>
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base"><BarChart2 className="w-4 h-4 text-indigo-600" />Perbandingan Rata-rata Nilai Siswa per {teacherWord}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={teacherComparisonData} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="nama" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v, n, p) => [v, p.payload.fullName]} />
                      <Bar dataKey="Rata-rata Nilai Siswa" radius={[4, 4, 0, 0]}>
                        {teacherComparisonData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base"><Users className="w-4 h-4 text-blue-600" />Tabel Performa {teacherWord}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto rounded-xl border border-gray-100">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-indigo-50">
                          <th className="text-left px-4 py-3 font-semibold text-gray-700">{`Nama ${teacherWord}`}</th>
                          <th className="text-center px-4 py-3 font-semibold text-gray-700">Jml Mapel</th>
                          <th className="text-right px-4 py-3 font-semibold text-indigo-700">Rata-rata Nilai Siswa</th>
                          <th className="text-right px-4 py-3 font-semibold text-emerald-700">{`% Kehadiran ${teacherWord}`}</th>
                          <th className="text-center px-4 py-3 font-semibold text-gray-700">Kategori</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...teacherComparisonData].sort((a, b) => b['Rata-rata Nilai Siswa'] - a['Rata-rata Nilai Siswa']).map((item, idx) => {
                          const cat = item['Rata-rata Nilai Siswa'] >= 85
                            ? { label: 'Sangat Baik', color: 'bg-emerald-100 text-emerald-700' }
                            : item['Rata-rata Nilai Siswa'] >= 75
                            ? { label: 'Baik', color: 'bg-blue-100 text-blue-700' }
                            : item['Rata-rata Nilai Siswa'] >= 65
                            ? { label: 'Cukup', color: 'bg-amber-100 text-amber-700' }
                            : { label: 'Perlu Perhatian', color: 'bg-red-100 text-red-600' };
                          return (
                            <tr key={idx} className="border-t border-gray-50 hover:bg-gray-50">
                              <td className="px-4 py-3 font-medium text-gray-800">{item.fullName}</td>
                              <td className="px-4 py-3 text-center text-gray-600">{item.jumlahMapel}</td>
                              <td className="px-4 py-3 text-right font-bold text-indigo-600">{item['Rata-rata Nilai Siswa']}</td>
                              <td className="px-4 py-3 text-right font-bold text-emerald-600">{item['% Kehadiran']}%</td>
                              <td className="px-4 py-3 text-center">
                                <span className={`text-xs px-2 py-1 rounded-full font-semibold ${cat.color}`}>{cat.label}</span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}

      {/* TAB: Monitoring & Supervisi */}
      {activeTab === 'evaluation' && (
        <div className="space-y-6">
          {filteredEvalData.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-16 text-center text-gray-400">Belum ada data monitoring & supervisi untuk semester ini</CardContent>
            </Card>
          ) : (
            <>
              {/* Summary cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Data Supervisi', count: supervisions.filter(s => s.semester === selectedSemester).length, color: 'bg-blue-100 text-blue-700', icon: ClipboardCheck },
                  { label: 'Monitoring Pembelajaran', count: monitorings.filter(m => m.semester === selectedSemester).length, color: 'bg-emerald-100 text-emerald-700', icon: BookOpen },
                  { label: 'Penilaian Kinerja (PKG)', count: performanceAssessments.filter(p => p.semester === selectedSemester).length, color: 'bg-amber-100 text-amber-700', icon: Award },
                  { label: 'Evaluasi Kinerja', count: evaluations.filter(e => e.semester === selectedSemester).length, color: 'bg-purple-100 text-purple-700', icon: Shield },
                ].map((item, i) => {
                 const Icon = item.icon;
                 return (
                 <Card key={i} className="border-0 shadow-sm">
                   <CardContent className="p-5">
                     <div className="flex items-center gap-3">
                       <div className={`w-10 h-10 rounded-xl ${item.color.split(' ')[0]} flex items-center justify-center`}><Icon className={`w-5 h-5 ${item.color.split(' ')[1]}`} /></div>
                        <div><p className="text-xs text-gray-500">{item.label}</p><p className={`text-2xl font-bold ${item.color.split(' ')[1]}`}>{item.count}</p></div>
                      </div>
                    </CardContent>
                  </Card>
                  );
                  })}
                  </div>

                  {/* Bar chart perbandingan skor */}
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base"><BarChart2 className="w-4 h-4 text-indigo-600" />Perbandingan Skor Evaluasi per {teacherWord}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={filteredEvalData.map(d => ({ nama: d.nama.length > 14 ? d.nama.slice(0,14)+'...' : d.nama, fullName: d.nama, 'Supervisi': d.supervisi, 'Monitoring': d.monitoring, 'PKG': d.pkg, 'Evaluasi': d.evaluasi }))} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="nama" tick={{ fontSize: 10 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="Supervisi" fill="#6366f1" radius={[3,3,0,0]} />
                      <Bar dataKey="Monitoring" fill="#22c55e" radius={[3,3,0,0]} />
                      <Bar dataKey="PKG" fill="#f59e0b" radius={[3,3,0,0]} />
                      <Bar dataKey="Evaluasi" fill="#8b5cf6" radius={[3,3,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Tabel detail */}
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base"><Shield className="w-4 h-4 text-purple-600" />Rekap Nilai Monitoring & Supervisi per {teacherWord}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto rounded-xl border border-gray-100">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-purple-50">
                          <th className="text-left px-4 py-3 font-semibold text-gray-700">{`Nama ${teacherWord}`}</th>
                          <th className="text-center px-4 py-3 font-semibold text-blue-700">Supervisi<br/><span className="font-normal text-xs text-gray-400">(rata-rata skor)</span></th>
                          <th className="text-center px-4 py-3 font-semibold text-emerald-700">Monitoring<br/><span className="font-normal text-xs text-gray-400">(rata-rata skor)</span></th>
                          <th className="text-center px-4 py-3 font-semibold text-amber-700">PKG<br/><span className="font-normal text-xs text-gray-400">(rata-rata kompetensi)</span></th>
                          <th className="text-center px-4 py-3 font-semibold text-purple-700">Evaluasi<br/><span className="font-normal text-xs text-gray-400">(rata-rata dimensi)</span></th>
                          <th className="text-center px-4 py-3 font-semibold text-gray-700">Kategori</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredEvalData.map((d, idx) => {
                          const scores = [d.supervisi, d.monitoring, d.pkg, d.evaluasi].filter(v => v !== null);
                          const overall = scores.length ? scores.reduce((a,b)=>a+b,0)/scores.length : null;
                          const cat = overall === null ? { label: '-', color: 'bg-gray-100 text-gray-500' }
                            : overall >= 85 ? { label: 'Sangat Baik', color: 'bg-emerald-100 text-emerald-700' }
                            : overall >= 75 ? { label: 'Baik', color: 'bg-blue-100 text-blue-700' }
                            : overall >= 65 ? { label: 'Cukup', color: 'bg-amber-100 text-amber-700' }
                            : { label: 'Perlu Pembinaan', color: 'bg-red-100 text-red-600' };
                          const renderScore = (val, count) => val !== null
                            ? (<><span className="font-bold">{val}</span><span className="text-xs text-gray-400 ml-1">({count}x)</span></>)
                            : (<span className="text-gray-300">-</span>);
                          return (
                            <tr key={idx} className="border-t border-gray-50 hover:bg-gray-50">
                              <td className="px-4 py-3 font-medium text-gray-800">{d.nama}</td>
                              <td className="px-4 py-3 text-center text-blue-600">{renderScore(d.supervisi, d.jmlSupervisi)}</td>
                              <td className="px-4 py-3 text-center text-emerald-600">{renderScore(d.monitoring, d.jmlMonitoring)}</td>
                              <td className="px-4 py-3 text-center text-amber-600">{renderScore(d.pkg, d.jmlPKG)}</td>
                              <td className="px-4 py-3 text-center text-purple-600">{renderScore(d.evaluasi, d.jmlEvaluasi)}</td>
                              <td className="px-4 py-3 text-center"><span className={`text-xs px-2 py-1 rounded-full font-semibold ${cat.color}`}>{cat.label}</span></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}
    </div>
  );
}