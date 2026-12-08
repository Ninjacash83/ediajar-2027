import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Cell, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { TrendingUp, Users, BookOpen, ClipboardCheck, Award, AlertCircle, Printer, AlertTriangle, BarChart2, Filter } from 'lucide-react';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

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

const TABS = [
  { id: 'overview', label: 'Ikhtisar', icon: BarChart2 },
  { id: 'comparison', label: 'Perbandingan Kelas', icon: Users },
  { id: 'risk', label: 'Siswa Berisiko', icon: AlertTriangle },
  { id: 'gap', label: 'Kesenjangan Belajar', icon: BookOpen },
];

export default function AdvancedAnalytics() {
  const { isViewOnly } = usePageLock('advanced_analytics');
  const { t } = useSchoolTerminology();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedKelas, setSelectedKelas] = useState('all');
  const [selectedSiswa, setSelectedSiswa] = useState('all');
  const [selectedSemester, setSelectedSemester] = useState('Ganjil');
  const [selectedGender, setSelectedGender] = useState('all');

  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });
  const { data: grades = [] } = useQuery({ queryKey: ['grades'], queryFn: () => base44.entities.StudentGrade.list() });
  const { data: attendance = [] } = useQuery({ queryKey: ['allAttendance'], queryFn: () => base44.entities.StudentAttendance.list() });
  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0]; }
  });

  const tahunAjaran = schoolProfile?.tahun_ajaran;

  // Filter students by class + gender
  const filteredStudents = useMemo(() => {
    let list = students.filter(s => !s.tanggal_keluar && !s.alasan_keluar);
    if (selectedKelas !== 'all') list = list.filter(s => s.kelas_id === selectedKelas);
    if (selectedGender !== 'all') list = list.filter(s => s.jenis_kelamin === selectedGender);
    return list;
  }, [students, selectedKelas, selectedGender]);

  const activeStudent = useMemo(() => {
    if (selectedSiswa === 'all') return null;
    return students.find(s => s.id === selectedSiswa) || null;
  }, [selectedSiswa, students]);

  // ---- DATA: Summary Stats ----
  const summaryStats = useMemo(() => {
    const targetStudents = activeStudent ? [activeStudent] : filteredStudents;
    const targetIds = new Set(targetStudents.map(s => s.id));
    const allScores = targetStudents.flatMap(student =>
      grades.filter(g => g.siswa_id === student.id && g.semester === selectedSemester && (!tahunAjaran || g.tahun_ajaran === tahunAjaran))
        .map(g => calculateFinalGrade(g)).filter(v => v > 0)
    );
    const avgNilai = allScores.length ? allScores.reduce((a, b) => a + b, 0) / allScores.length : 0;
    const targetAttendance = attendance.filter(a => targetIds.has(a.siswa_id));
    const hadirCount = targetAttendance.filter(a => a.status === 'Hadir').length;
    const totalCount = targetAttendance.length;
    const pctHadir = totalCount ? (hadirCount / totalCount * 100) : 0;
    const alpaCount = targetAttendance.filter(a => a.status === 'Alpa').length;
    return { avgNilai: avgNilai.toFixed(1), pctHadir: pctHadir.toFixed(1), alpaCount, studentCount: targetStudents.length };
  }, [filteredStudents, activeStudent, grades, attendance, selectedSemester, tahunAjaran]);

  // ---- DATA: Radar per Mapel ----
  const subjectPerformanceData = useMemo(() => {
    const targetStudents = activeStudent ? [activeStudent] : filteredStudents;
    return subjects.map(subj => {
      const scores = targetStudents.map(student => {
        const g = grades.find(gr => gr.siswa_id === student.id && gr.mapel_id === subj.id && gr.semester === selectedSemester && (!tahunAjaran || gr.tahun_ajaran === tahunAjaran));
        return g ? calculateFinalGrade(g) : null;
      }).filter(v => v !== null && v > 0);
      const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      return { subject: subj.nama_mapel.length > 10 ? subj.nama_mapel.slice(0, 10) + '…' : subj.nama_mapel, fullName: subj.nama_mapel, rata: parseFloat(avg.toFixed(1)) };
    }).filter(d => d.rata > 0);
  }, [subjects, grades, filteredStudents, activeStudent, selectedSemester, tahunAjaran]);

  const subjectRankingData = useMemo(() => [...subjectPerformanceData].sort((a, b) => b.rata - a.rata), [subjectPerformanceData]);

  // ---- DATA: Tren Kehadiran per Bulan ----
  const attendanceTrendData = useMemo(() => {
    const targetStudentIds = new Set((activeStudent ? [activeStudent] : filteredStudents).map(s => s.id));
    const byMonth = {};
    attendance.filter(a => targetStudentIds.has(a.siswa_id)).forEach(a => {
      const month = a.tanggal ? a.tanggal.slice(0, 7) : null;
      if (!month) return;
      if (!byMonth[month]) byMonth[month] = { month, Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0 };
      byMonth[month][a.status] = (byMonth[month][a.status] || 0) + 1;
    });
    return Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month)).slice(-6).map(d => ({ ...d, month: d.month.replace('-', '/') }));
  }, [attendance, filteredStudents, activeStudent]);

  // ---- DATA: Tren Nilai per Semester ----
  const gradeTrendData = useMemo(() => {
    const targetStudents = activeStudent ? [activeStudent] : filteredStudents;
    return ['Ganjil', 'Genap'].map(sem => {
      const allScores = targetStudents.flatMap(student =>
        grades.filter(g => g.siswa_id === student.id && g.semester === sem && (!tahunAjaran || g.tahun_ajaran === tahunAjaran))
          .map(g => calculateFinalGrade(g)).filter(v => v > 0)
      );
      const avg = allScores.length ? allScores.reduce((a, b) => a + b, 0) / allScores.length : 0;
      return { semester: sem, 'Rata-rata Nilai': parseFloat(avg.toFixed(1)) };
    });
  }, [grades, filteredStudents, activeStudent, tahunAjaran]);

  // ---- DATA: Distribusi Nilai Pie ----
  const gradeDistData = useMemo(() => {
    const targetStudents = activeStudent ? [activeStudent] : filteredStudents;
    const allScores = targetStudents.flatMap(student =>
      grades.filter(g => g.siswa_id === student.id && g.semester === selectedSemester && (!tahunAjaran || g.tahun_ajaran === tahunAjaran))
        .map(g => calculateFinalGrade(g)).filter(v => v > 0)
    );
    const dist = { 'A (≥90)': 0, 'B (80-89)': 0, 'C (70-79)': 0, 'D (<70)': 0 };
    allScores.forEach(s => {
      if (s >= 90) dist['A (≥90)']++;
      else if (s >= 80) dist['B (80-89)']++;
      else if (s >= 70) dist['C (70-79)']++;
      else dist['D (<70)']++;
    });
    return Object.entries(dist).map(([name, value]) => ({ name, value })).filter(d => d.value > 0);
  }, [grades, filteredStudents, activeStudent, selectedSemester, tahunAjaran]);

  // ---- DATA: Perbandingan Antar Kelas ----
  const classComparisonData = useMemo(() => {
    return classes.map(cls => {
      const classStudents = students.filter(s => s.kelas_id === cls.id);
      const allScores = classStudents.flatMap(student =>
        grades.filter(g => g.siswa_id === student.id && g.semester === selectedSemester && (!tahunAjaran || g.tahun_ajaran === tahunAjaran))
          .map(g => calculateFinalGrade(g)).filter(v => v > 0)
      );
      const avg = allScores.length ? allScores.reduce((a, b) => a + b, 0) / allScores.length : 0;
      const classAttendance = attendance.filter(a => classStudents.some(s => s.id === a.siswa_id));
      const hadirCount = classAttendance.filter(a => a.status === 'Hadir').length;
      const pctHadir = classAttendance.length ? (hadirCount / classAttendance.length * 100) : 0;
      return { kelas: cls.nama_kelas, 'Rata-rata Nilai': parseFloat(avg.toFixed(1)), '% Kehadiran': parseFloat(pctHadir.toFixed(1)), jumlah_siswa: classStudents.length };
    }).filter(d => d['Rata-rata Nilai'] > 0 || d.jumlah_siswa > 0);
  }, [classes, students, grades, attendance, selectedSemester, tahunAjaran]);

  // ---- DATA: Siswa Berisiko ----
  const atRiskStudents = useMemo(() => {
    const targetStudents = activeStudent ? [activeStudent] : filteredStudents;
    return targetStudents.map(student => {
      const studentGrades = grades.filter(g => g.siswa_id === student.id && g.semester === selectedSemester && (!tahunAjaran || g.tahun_ajaran === tahunAjaran));
      const scores = studentGrades.map(g => calculateFinalGrade(g)).filter(v => v > 0);
      const avgNilai = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      const sa = attendance.filter(a => a.siswa_id === student.id);
      const hadir = sa.filter(a => a.status === 'Hadir').length;
      const alpa = sa.filter(a => a.status === 'Alpa').length;
      const pctHadir = sa.length ? (hadir / sa.length * 100) : 100;
      const riskLevel = (avgNilai < 70 && pctHadir < 75) ? 'Tinggi'
        : (avgNilai < 75 || pctHadir < 80) ? 'Sedang' : null;
      return { ...student, avgNilai: parseFloat(avgNilai.toFixed(1)), pctHadir: parseFloat(pctHadir.toFixed(1)), alpa, riskLevel };
    }).filter(s => s.riskLevel !== null).sort((a, b) => {
      const order = { 'Tinggi': 0, 'Sedang': 1 };
      return order[a.riskLevel] - order[b.riskLevel];
    });
  }, [filteredStudents, activeStudent, grades, attendance, selectedSemester, tahunAjaran]);

  // ---- DATA: Kesenjangan Belajar (mapel di bawah KKM) ----
  const learningGapData = useMemo(() => {
    const targetStudents = activeStudent ? [activeStudent] : filteredStudents;
    return subjects.map(subj => {
      const kkm = subj.kkm || 75;
      const studentScores = targetStudents.map(student => {
        const g = grades.find(gr => gr.siswa_id === student.id && gr.mapel_id === subj.id && gr.semester === selectedSemester && (!tahunAjaran || gr.tahun_ajaran === tahunAjaran));
        return g ? calculateFinalGrade(g) : null;
      }).filter(v => v !== null && v > 0);
      if (studentScores.length === 0) return null;
      const belowKKM = studentScores.filter(s => s < kkm).length;
      const aboveKKM = studentScores.filter(s => s >= kkm).length;
      const pctBelowKKM = (belowKKM / studentScores.length * 100);
      const avg = studentScores.reduce((a, b) => a + b, 0) / studentScores.length;
      return {
        mapel: subj.nama_mapel.length > 12 ? subj.nama_mapel.slice(0, 12) + '…' : subj.nama_mapel,
        fullName: subj.nama_mapel, kkm,
        avg: parseFloat(avg.toFixed(1)),
        belowKKM, aboveKKM, total: studentScores.length,
        pctBelowKKM: parseFloat(pctBelowKKM.toFixed(1)),
      };
    }).filter(d => d !== null).sort((a, b) => b.pctBelowKKM - a.pctBelowKKM);
  }, [subjects, grades, filteredStudents, activeStudent, selectedSemester, tahunAjaran]);

  const handleCetakPDF = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const namaSekolah = schoolProfile?.nama_sekolah || 'Sekolah';
    doc.setFontSize(14); doc.setFont('helvetica', 'bold');
    doc.text('ANALITIK & LAPORAN TINGKAT LANJUT', 105, 15, { align: 'center' });
    doc.setFontSize(11); doc.setFont('helvetica', 'normal');
    doc.text(namaSekolah, 105, 22, { align: 'center' });
    doc.setFontSize(9);
    doc.text(`Semester: ${selectedSemester} | Tahun Ajaran: ${tahunAjaran || '-'}`, 105, 28, { align: 'center' });
    doc.line(14, 31, 196, 31);

    doc.setFontSize(11); doc.setFont('helvetica', 'bold');
    doc.text('Ringkasan', 14, 38);
    autoTable(doc, {
      startY: 41,
      head: [['Rata-rata Nilai', '% Kehadiran', 'Total Alpa', 'Jumlah Siswa']],
      body: [[summaryStats.avgNilai, summaryStats.pctHadir + '%', summaryStats.alpaCount, summaryStats.studentCount]],
      theme: 'grid', headStyles: { fillColor: [99, 102, 241] }, styles: { fontSize: 9, halign: 'center' }
    });

    doc.setFontSize(11); doc.setFont('helvetica', 'bold');
    doc.text('Neraca Penguasaan Mata Pelajaran', 14, doc.lastAutoTable.finalY + 8);
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 11,
      head: [['#', 'Mata Pelajaran', 'Rata-rata', 'Kategori']],
      body: subjectRankingData.map((item, idx) => {
        const cat = item.rata >= 90 ? 'Sangat Baik' : item.rata >= 80 ? 'Baik' : item.rata >= 70 ? 'Cukup' : 'Perlu Peningkatan';
        return [idx + 1, item.fullName, item.rata, cat];
      }),
      theme: 'striped', headStyles: { fillColor: [99, 102, 241] }, styles: { fontSize: 9 }
    });

    if (atRiskStudents.length > 0) {
      doc.setFontSize(11); doc.setFont('helvetica', 'bold');
      doc.text('Siswa Berisiko', 14, doc.lastAutoTable.finalY + 8);
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 11,
        head: [['Nama Siswa', 'Rata-rata Nilai', '% Kehadiran', 'Alpa', 'Level Risiko']],
        body: atRiskStudents.map(s => [s.nama, s.avgNilai, s.pctHadir + '%', s.alpa, s.riskLevel]),
        theme: 'striped', headStyles: { fillColor: [239, 68, 68] }, styles: { fontSize: 8 }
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
        title="Analitik & Laporan Tingkat Lanjut"
        description={t('Visualisasi mendalam, perbandingan Kelas, identifikasi siswa berisiko, dan kesenjangan belajar')}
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
        <div className="flex-1 min-w-[140px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1">{t('Kelas')}</label>
          <Select value={selectedKelas} onValueChange={v => { setSelectedKelas(v); setSelectedSiswa('all'); }}>
            <SelectTrigger><SelectValue placeholder={t('Semua Kelas')} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('Semua Kelas')}</SelectItem>
              {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 min-w-[140px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1">{t('Siswa')}</label>
          <Select value={selectedSiswa} onValueChange={setSelectedSiswa}>
            <SelectTrigger><SelectValue placeholder={`Semua ${t('Siswa')}`} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua {t('Siswa')}</SelectItem>
              {filteredStudents.map(s => <SelectItem key={s.id} value={s.id}>{s.nama}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 min-w-[130px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1">Semester</label>
          <Select value={selectedSemester} onValueChange={setSelectedSemester}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Ganjil">Ganjil</SelectItem>
              <SelectItem value="Genap">Genap</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 min-w-[130px]">
          <label className="block text-xs font-semibold text-gray-500 mb-1">Gender</label>
          <Select value={selectedGender} onValueChange={setSelectedGender}>
            <SelectTrigger><SelectValue placeholder="Semua" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua</SelectItem>
              <SelectItem value="Laki-laki">Laki-laki</SelectItem>
              <SelectItem value="Perempuan">Perempuan</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {activeStudent && (
          <div className="flex items-end">
            <Badge className="bg-indigo-100 text-indigo-700 text-sm px-3 py-2">
              Menampilkan: {activeStudent.nama}
            </Badge>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center"><Award className="w-5 h-5 text-indigo-600" /></div>
              <div><p className="text-xs text-gray-500">Rata-rata Nilai</p><p className="text-2xl font-bold text-indigo-600">{summaryStats.avgNilai}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center"><ClipboardCheck className="w-5 h-5 text-emerald-600" /></div>
              <div><p className="text-xs text-gray-500">% Kehadiran</p><p className="text-2xl font-bold text-emerald-600">{summaryStats.pctHadir}%</p></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center"><AlertCircle className="w-5 h-5 text-red-500" /></div>
              <div><p className="text-xs text-gray-500">Total Alpa</p><p className="text-2xl font-bold text-red-500">{summaryStats.alpaCount}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-amber-500" /></div>
              <div><p className="text-xs text-gray-500">{t('Siswa')} Berisiko</p><p className="text-2xl font-bold text-amber-500">{atRiskStudents.length}</p></div>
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
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base"><ClipboardCheck className="w-4 h-4 text-emerald-600" />Tren Kehadiran per Bulan</CardTitle>
              </CardHeader>
              <CardContent>
                {attendanceTrendData.length === 0 ? <p className="text-center text-gray-400 py-10">Belum ada data kehadiran</p> : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={attendanceTrendData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} />
                      <Tooltip /><Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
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
                <CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="w-4 h-4 text-indigo-600" />Tren Nilai per Semester</CardTitle>
              </CardHeader>
              <CardContent>
                {gradeTrendData.every(d => d['Rata-rata Nilai'] === 0) ? <p className="text-center text-gray-400 py-10">Belum ada data nilai</p> : (
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={gradeTrendData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="semester" tick={{ fontSize: 12 }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip /><Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                      <Line type="monotone" dataKey="Rata-rata Nilai" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 5 }} activeDot={{ r: 7 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base"><BookOpen className="w-4 h-4 text-purple-600" />Kinerja per Mata Pelajaran</CardTitle>
              </CardHeader>
              <CardContent>
                {subjectPerformanceData.length === 0 ? <p className="text-center text-gray-400 py-10">Belum ada data nilai</p> : (
                  <ResponsiveContainer width="100%" height={280}>
                    <RadarChart data={subjectPerformanceData}>
                      <PolarGrid stroke="#e5e7eb" /><PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} />
                      <Radar name="Rata-rata" dataKey="rata" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                      <Tooltip formatter={(v, n, p) => [v, p.payload.fullName]} /><Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                    </RadarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base"><Award className="w-4 h-4 text-amber-600" />Distribusi Nilai (Semester {selectedSemester})</CardTitle>
              </CardHeader>
              <CardContent>
                {gradeDistData.length === 0 ? <p className="text-center text-gray-400 py-10">Belum ada data nilai</p> : (
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={gradeDistData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {gradeDistData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Urutan Mapel */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base"><BookOpen className="w-4 h-4 text-blue-600" />Urutan Mata Pelajaran Paling Dikuasai</CardTitle>
            </CardHeader>
            <CardContent>
              {subjectRankingData.length === 0 ? <p className="text-center text-gray-400 py-8">Belum ada data nilai</p> : (
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-indigo-50">
                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Peringkat</th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Mata Pelajaran</th>
                        <th className="text-right px-4 py-3 font-semibold text-gray-700">Rata-rata</th>
                        <th className="text-center px-4 py-3 font-semibold text-gray-700">Kategori</th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Progress</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subjectRankingData.map((item, idx) => {
                        const cat = item.rata >= 90 ? { label: 'Sangat Baik', color: 'bg-emerald-100 text-emerald-700' }
                          : item.rata >= 80 ? { label: 'Baik', color: 'bg-blue-100 text-blue-700' }
                          : item.rata >= 70 ? { label: 'Cukup', color: 'bg-amber-100 text-amber-700' }
                          : { label: 'Perlu Peningkatan', color: 'bg-red-100 text-red-600' };
                        return (
                          <tr key={idx} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3 font-bold text-gray-500">#{idx + 1}</td>
                            <td className="px-4 py-3 font-medium text-gray-800">{item.fullName}</td>
                            <td className="px-4 py-3 text-right font-bold text-indigo-600">{item.rata}</td>
                            <td className="px-4 py-3 text-center"><span className={`text-xs px-2 py-1 rounded-full font-semibold ${cat.color}`}>{cat.label}</span></td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 bg-gray-100 rounded-full h-2">
                                  <div className="h-2 rounded-full" style={{ width: `${item.rata}%`, backgroundColor: COLORS[idx % COLORS.length] }} />
                                </div>
                                <span className="text-xs text-gray-400 w-8">{item.rata}%</span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB: Perbandingan Kelas */}
      {activeTab === 'comparison' && (
        <div className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base"><Users className="w-4 h-4 text-indigo-600" />{t('Perbandingan Rata-rata Nilai Antar Kelas')}</CardTitle>
            </CardHeader>
            <CardContent>
              {classComparisonData.length === 0 ? <p className="text-center text-gray-400 py-10">Belum ada data</p> : (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={classComparisonData} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="kelas" tick={{ fontSize: 12 }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="Rata-rata Nilai" fill="#6366f1" radius={[4, 4, 0, 0]}>
                      {classComparisonData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base"><ClipboardCheck className="w-4 h-4 text-emerald-600" />{t('Perbandingan % Kehadiran Antar Kelas')}</CardTitle>
            </CardHeader>
            <CardContent>
              {classComparisonData.length === 0 ? <p className="text-center text-gray-400 py-10">Belum ada data</p> : (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={classComparisonData} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="kelas" tick={{ fontSize: 12 }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="% Kehadiran" fill="#22c55e" radius={[4, 4, 0, 0]}>
                      {classComparisonData.map((_, i) => <Cell key={i} fill={['#22c55e', '#06b6d4', '#8b5cf6', '#f59e0b', '#ef4444'][i % 5]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base"><BarChart2 className="w-4 h-4 text-blue-600" />{t('Tabel Perbandingan Kelas')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-blue-50">
                      <th className="text-left px-4 py-3 font-semibold text-gray-700">{t('Kelas')}</th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-700">Jml Siswa</th>
                      <th className="text-right px-4 py-3 font-semibold text-indigo-700">Rata-rata Nilai</th>
                      <th className="text-right px-4 py-3 font-semibold text-emerald-700">% Kehadiran</th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-700">Kategori</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...classComparisonData].sort((a, b) => b['Rata-rata Nilai'] - a['Rata-rata Nilai']).map((item, idx) => {
                      const cat = item['Rata-rata Nilai'] >= 85 ? { label: 'Unggul', color: 'bg-emerald-100 text-emerald-700' }
                        : item['Rata-rata Nilai'] >= 75 ? { label: 'Baik', color: 'bg-blue-100 text-blue-700' }
                        : item['Rata-rata Nilai'] >= 65 ? { label: 'Cukup', color: 'bg-amber-100 text-amber-700' }
                        : { label: 'Perlu Perhatian', color: 'bg-red-100 text-red-600' };
                      return (
                        <tr key={idx} className="border-t border-gray-50 hover:bg-gray-50">
                          <td className="px-4 py-3 font-semibold text-gray-800">{item.kelas}</td>
                          <td className="px-4 py-3 text-center text-gray-600">{item.jumlah_siswa}</td>
                          <td className="px-4 py-3 text-right font-bold text-indigo-600">{item['Rata-rata Nilai']}</td>
                          <td className="px-4 py-3 text-right font-bold text-emerald-600">{item['% Kehadiran']}%</td>
                          <td className="px-4 py-3 text-center"><span className={`text-xs px-2 py-1 rounded-full font-semibold ${cat.color}`}>{cat.label}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB: Siswa Berisiko */}
      {activeTab === 'risk' && (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-800">Identifikasi Dini Siswa Berisiko</p>
              <p className="text-sm text-amber-700 mt-1">Siswa dikategorikan <strong>Risiko Tinggi</strong> jika nilai &lt;70 dan kehadiran &lt;75%. <strong>Risiko Sedang</strong> jika nilai &lt;75 atau kehadiran &lt;80%.</p>
            </div>
          </div>

          {atRiskStudents.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-16 text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="w-8 h-8 text-emerald-600" />
                </div>
                <p className="text-lg font-semibold text-gray-700">Tidak ada siswa berisiko</p>
                <p className="text-gray-400 mt-1">Semua siswa memiliki performa yang baik pada semester ini</p>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Daftar Siswa Berisiko ({atRiskStudents.length} siswa)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-amber-50">
                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Nama Siswa</th>
                        <th className="text-right px-4 py-3 font-semibold text-indigo-700">Rata-rata Nilai</th>
                        <th className="text-right px-4 py-3 font-semibold text-emerald-700">% Kehadiran</th>
                        <th className="text-center px-4 py-3 font-semibold text-red-600">Alpa</th>
                        <th className="text-center px-4 py-3 font-semibold text-gray-700">Level Risiko</th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-700">Rekomendasi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {atRiskStudents.map((student, idx) => {
                        const isHigh = student.riskLevel === 'Tinggi';
                        const recs = [];
                        if (student.avgNilai < 70) recs.push('Remedial');
                        if (student.pctHadir < 75) recs.push('Pantau Kehadiran');
                        if (student.alpa >= 5) recs.push('Panggil Orang Tua');
                        return (
                          <tr key={idx} className={`border-t border-gray-50 hover:bg-gray-50 ${isHigh ? 'bg-red-50/30' : ''}`}>
                            <td className="px-4 py-3 font-medium text-gray-800">{student.nama}</td>
                            <td className={`px-4 py-3 text-right font-bold ${student.avgNilai < 70 ? 'text-red-600' : 'text-amber-600'}`}>{student.avgNilai}</td>
                            <td className={`px-4 py-3 text-right font-bold ${student.pctHadir < 75 ? 'text-red-600' : 'text-amber-600'}`}>{student.pctHadir}%</td>
                            <td className="px-4 py-3 text-center font-bold text-red-500">{student.alpa}</td>
                            <td className="px-4 py-3 text-center">
                              <span className={`text-xs px-2 py-1 rounded-full font-bold ${isHigh ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{student.riskLevel}</span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-1">
                                {recs.map((r, i) => <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{r}</span>)}
                              </div>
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

      {/* TAB: Kesenjangan Belajar */}
      {activeTab === 'gap' && (
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
            <BookOpen className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-blue-800">Analisis Kesenjangan Belajar per Mata Pelajaran</p>
              <p className="text-sm text-blue-700 mt-1">Menampilkan persentase siswa yang nilainya di bawah KKM per mata pelajaran untuk mengidentifikasi area yang memerlukan perhatian lebih.</p>
            </div>
          </div>

          {learningGapData.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-12 text-center text-gray-400">Belum ada data nilai</CardContent>
            </Card>
          ) : (
            <>
              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base"><AlertCircle className="w-4 h-4 text-red-500" />% Siswa di Bawah KKM per Mata Pelajaran</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={learningGapData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} tickFormatter={v => `${v}%`} />
                      <YAxis type="category" dataKey="mapel" tick={{ fontSize: 11 }} width={100} />
                      <Tooltip formatter={(v, n, p) => [`${v}% (${p.payload.belowKKM}/${p.payload.total} siswa)`, p.payload.fullName]} />
                      <Bar dataKey="pctBelowKKM" name="% di Bawah KKM" radius={[0, 4, 4, 0]}>
                        {learningGapData.map((item, i) => (
                          <Cell key={i} fill={item.pctBelowKKM >= 50 ? '#ef4444' : item.pctBelowKKM >= 30 ? '#f59e0b' : '#22c55e'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base"><BarChart2 className="w-4 h-4 text-blue-600" />Detail Kesenjangan per Mata Pelajaran</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto rounded-xl border border-gray-100">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-blue-50">
                          <th className="text-left px-4 py-3 font-semibold text-gray-700">Mata Pelajaran</th>
                          <th className="text-center px-4 py-3 font-semibold text-gray-700">KKM</th>
                          <th className="text-right px-4 py-3 font-semibold text-indigo-700">Rata-rata</th>
                          <th className="text-center px-4 py-3 font-semibold text-emerald-700">Di Atas KKM</th>
                          <th className="text-center px-4 py-3 font-semibold text-red-600">Di Bawah KKM</th>
                          <th className="text-center px-4 py-3 font-semibold text-gray-700">% Di Bawah KKM</th>
                          <th className="text-center px-4 py-3 font-semibold text-gray-700">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {learningGapData.map((item, idx) => {
                          const status = item.pctBelowKKM >= 50 ? { label: 'Kritis', color: 'bg-red-100 text-red-700' }
                            : item.pctBelowKKM >= 30 ? { label: 'Perhatian', color: 'bg-amber-100 text-amber-700' }
                            : { label: 'Baik', color: 'bg-emerald-100 text-emerald-700' };
                          return (
                            <tr key={idx} className="border-t border-gray-50 hover:bg-gray-50">
                              <td className="px-4 py-3 font-medium text-gray-800">{item.fullName}</td>
                              <td className="px-4 py-3 text-center text-gray-600">{item.kkm}</td>
                              <td className={`px-4 py-3 text-right font-bold ${item.avg < item.kkm ? 'text-red-600' : 'text-indigo-600'}`}>{item.avg}</td>
                              <td className="px-4 py-3 text-center font-semibold text-emerald-600">{item.aboveKKM}</td>
                              <td className="px-4 py-3 text-center font-semibold text-red-500">{item.belowKKM}</td>
                              <td className="px-4 py-3 text-center">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                                    <div className="h-2 rounded-full" style={{ width: `${item.pctBelowKKM}%`, backgroundColor: item.pctBelowKKM >= 50 ? '#ef4444' : item.pctBelowKKM >= 30 ? '#f59e0b' : '#22c55e' }} />
                                  </div>
                                  <span className="text-xs font-bold w-10 text-right">{item.pctBelowKKM}%</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-center"><span className={`text-xs px-2 py-1 rounded-full font-semibold ${status.color}`}>{status.label}</span></td>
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