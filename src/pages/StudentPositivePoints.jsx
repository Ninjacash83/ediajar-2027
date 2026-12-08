import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Star, Trophy, TrendingUp, Sparkles, Trash2, BookOpen } from 'lucide-react';
import { format } from 'date-fns';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { id as localeId } from 'date-fns/locale';

const POIN_PERINGKAT_RULES = [
  { label: 'Peringkat 1', peringkat: 1, poin: 50 },
  { label: 'Peringkat 2', peringkat: 2, poin: 40 },
  { label: 'Peringkat 3', peringkat: 3, poin: 30 },
];

const POIN_TINGKAT = {
  'Internasional': 50,
  'Nasional': 40,
  'Provinsi': 30,
  'Kabupaten/Kota': 20,
  'Kecamatan': 10,
  'Sekolah': 5,
};

export default function StudentPositivePoints() {
  const queryClient = useQueryClient();
  const { isViewOnly } = usePageLock('student_positive_points');
  const { studentWord, classWord } = useSchoolTerminology();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterJenis, setFilterJenis] = useState('all');
  const [selectedImportSemester, setSelectedImportSemester] = useState('Ganjil');
  const [selectedImportTahun, setSelectedImportTahun] = useState('');
  const [form, setForm] = useState({
    siswa_id: '',
    jenis_prestasi: 'Perilaku Positif',
    nama_prestasi: '',
    tingkat: 'Sekolah',
    peringkat: '',
    poin_prestasi: 5,
    sumber_poin: 'Manual',
    tanggal_lomba: format(new Date(), 'yyyy-MM-dd'),
    keterangan: '',
  });

  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: achievements = [] } = useQuery({ queryKey: ['achievements'], queryFn: () => base44.entities.StudentAchievement.list() });
  const { data: grades = [] } = useQuery({ queryKey: ['studentGrades'], queryFn: () => base44.entities.StudentGrade.list() });
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.StudentAchievement.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['achievements'] }); setDialogOpen(false); resetForm(); }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.StudentAchievement.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['achievements'] })
  });

  const bulkCreateMutation = useMutation({
    mutationFn: (dataArr) => base44.entities.StudentAchievement.bulkCreate(dataArr),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['achievements'] }); setImportDialogOpen(false); }
  });

  const resetForm = () => setForm({
    siswa_id: '', jenis_prestasi: 'Perilaku Positif', nama_prestasi: '', tingkat: 'Sekolah',
    peringkat: '', poin_prestasi: 5, sumber_poin: 'Manual',
    tanggal_lomba: format(new Date(), 'yyyy-MM-dd'), keterangan: '',
  });

  const handleSubmit = () => {
    if (!form.siswa_id || !form.nama_prestasi) return;
    createMutation.mutate({ ...form, poin_prestasi: Number(form.poin_prestasi) });
  };

  const calculateFinalGrade = (grade) => {
    const allScores = [];
    ['tugas1','tugas2','tugas3','tugas4','tugas5','tugas6'].forEach(k => { if (grade[k] > 0) allScores.push(grade[k]); });
    ['uh1','uh2','uh3','uh4','uh5','uh6'].forEach(k => { if (grade[k] > 0) allScores.push(grade[k]); });
    ['praktek1','praktek2','praktek3','praktek4','praktek5','praktek6'].forEach(k => { if (grade[k] > 0) allScores.push(grade[k]); });
    if (grade.nilai_asts > 0) allScores.push(grade.nilai_asts);
    if (grade.nilai_asas > 0) allScores.push(grade.nilai_asas);
    if (grade.nilai_asat > 0) allScores.push(grade.nilai_asat);
    if (allScores.length === 0) return 0;
    return allScores.reduce((a, b) => a + b, 0) / allScores.length;
  };

  // Hitung peringkat siswa per kelas berdasarkan rata-rata semua mapel
  const getStudentRankingsByClass = (kelasId, semester, tahunAjaran) => {
    const kelasStudents = students.filter(s => !s.tanggal_keluar && !s.alasan_keluar && s.kelas_id === kelasId);
    const studentAverages = kelasStudents.map(student => {
      const studentGrades = grades.filter(g =>
        g.siswa_id === student.id && g.kelas_id === kelasId &&
        g.semester === semester && g.tahun_ajaran === tahunAjaran
      );
      if (studentGrades.length === 0) return { student, average: 0, hasData: false };
      const subjectScores = subjects.map(subject => {
        const grade = studentGrades.find(g => g.mapel_id === subject.id);
        if (!grade) return null;
        const finalGrade = calculateFinalGrade(grade);
        return finalGrade;
      }).filter(s => s !== null && parseFloat(s) > 0);
      const average = subjectScores.length > 0
        ? subjectScores.reduce((a, b) => a + parseFloat(b), 0) / subjectScores.length
        : 0;
      return { student, average, hasData: subjectScores.length > 0 };
    });
    return studentAverages
      .filter(s => s.hasData)
      .sort((a, b) => b.average - a.average)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));
  };

  const getPoinForRank = (rank) => {
    if (rank === 1) return POIN_PERINGKAT_RULES[0].poin;
    if (rank === 2) return POIN_PERINGKAT_RULES[1].poin;
    if (rank === 3) return POIN_PERINGKAT_RULES[2].poin;
    return 0;
  };

  const handleImportDariNilai = async () => {
    const tahunAjaran = selectedImportTahun;
    if (!tahunAjaran) { alert('Pilih tahun ajaran terlebih dahulu.'); return; }

    // Hapus data lama dari nilai rapor untuk semester & tahun ajaran yang sama
    const oldAchievements = achievements.filter(a =>
      a.sumber_poin === 'Dari Nilai Rapor' &&
      a.keterangan?.includes(tahunAjaran) &&
      a.keterangan?.includes(selectedImportSemester)
    );
    await Promise.all(oldAchievements.map(a => base44.entities.StudentAchievement.delete(a.id)));

    const toCreate = [];
    classes.forEach(kelas => {
      const rankings = getStudentRankingsByClass(kelas.id, selectedImportSemester, tahunAjaran);
      rankings.forEach(({ student, rank, average }) => {
        const poin = getPoinForRank(rank);
        if (poin === 0) return;
        toCreate.push({
          siswa_id: student.id,
          jenis_prestasi: 'Akademik',
          nama_prestasi: `Peringkat ${rank} Kelas - Semester ${selectedImportSemester}`,
          tingkat: 'Sekolah',
          peringkat: `${rank}`,
          poin_prestasi: poin,
          sumber_poin: 'Dari Nilai Rapor',
          tanggal_lomba: format(new Date(), 'yyyy-MM-dd'),
          keterangan: `Peringkat ${rank} di ${kelas.nama_kelas} | Rata-rata: ${average.toFixed(1)} | Semester ${selectedImportSemester} ${tahunAjaran}`,
        });
      });
    });

    if (toCreate.length === 0) {
      queryClient.invalidateQueries({ queryKey: ['achievements'] });
      setImportDialogOpen(false);
      return;
    }
    bulkCreateMutation.mutate(toCreate);
  };

  // Filter & statistik
  const filteredAchievements = achievements.filter(a => {
    const student = students.find(s => s.id === a.siswa_id);
    if (!student) return false;
    if (student.tanggal_keluar || student.alasan_keluar) return false;
    if (filterKelas !== 'all' && student.kelas_id !== filterKelas) return false;
    if (filterJenis !== 'all' && a.jenis_prestasi !== filterJenis) return false;
    return true;
  });

  // Agregasi per siswa
  const siswaStats = students.filter(s => !s.tanggal_keluar && !s.alasan_keluar).map(student => {
    const kelas = classes.find(c => c.id === student.kelas_id);
    const achievs = achievements.filter(a => a.siswa_id === student.id);
    const totalPoin = achievs.reduce((sum, a) => sum + (a.poin_prestasi || 0), 0);
    return { ...student, namaKelas: kelas?.nama_kelas || '-', totalPoin, jumlahPrestasi: achievs.length };
  }).filter(s => s.totalPoin > 0).sort((a, b) => b.totalPoin - a.totalPoin);

  const totalPoinKeseluruhan = achievements.reduce((s, a) => s + (a.poin_prestasi || 0), 0);

  const jenisColors = {
    'Akademik': 'bg-blue-100 text-blue-700',
    'Non-Akademik': 'bg-green-100 text-green-700',
    'Olahraga': 'bg-orange-100 text-orange-700',
    'Seni': 'bg-pink-100 text-pink-700',
    'Keagamaan': 'bg-purple-100 text-purple-700',
    'Perilaku Positif': 'bg-emerald-100 text-emerald-700',
    'Lainnya': 'bg-gray-100 text-gray-700',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="⭐ Poin Prestasi & Perilaku Positif"
          description={`Catat dan kelola poin prestasi ${studentWord.toLowerCase()} sebagai penyeimbang poin pelanggaran`}
          actions={
            <div className="flex gap-2">
              {!isViewOnly && (
                <>
                  <Button variant="outline" onClick={() => setImportDialogOpen(true)} className="border-blue-400 text-blue-600">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Import dari Nilai
                  </Button>
                  <Button onClick={() => setDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Tambah Poin Prestasi
                  </Button>
                </>
              )}
            </div>
          }
        />

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="border-0 shadow-md bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
            <CardContent className="p-4">
              <p className="text-emerald-100 text-xs">Total Poin Prestasi</p>
              <p className="text-3xl font-bold mt-1">{totalPoinKeseluruhan}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4">
              <p className="text-blue-100 text-xs">{studentWord} Berprestasi</p>
              <p className="text-3xl font-bold mt-1">{siswaStats.length}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-amber-500 to-amber-600 text-white">
            <CardContent className="p-4">
              <p className="text-amber-100 text-xs">Total Catatan Prestasi</p>
              <p className="text-3xl font-bold mt-1">{achievements.length}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4">
              <p className="text-purple-100 text-xs">Poin Tertinggi</p>
              <p className="text-3xl font-bold mt-1">{siswaStats[0]?.totalPoin || 0}</p>
            </CardContent>
          </Card>
        </div>

        {/* Top 3 Siswa */}
        {siswaStats.length > 0 && (
          <Card className="shadow-md border-0 mb-6 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Trophy className="w-5 h-5 text-amber-500" />🏆 Top {studentWord} Berprestasi</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                {siswaStats.slice(0, 3).map((s, i) => (
                  <div key={s.id} className={`flex items-center gap-3 p-3 rounded-xl shadow-sm ${i === 0 ? 'bg-amber-100 border-2 border-amber-400' : i === 1 ? 'bg-gray-100 border border-gray-300' : 'bg-orange-50 border border-orange-200'}`}>
                    <span className="text-2xl">{i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</span>
                    <div>
                      <p className="font-bold text-sm">{s.nama}</p>
                      <p className="text-xs text-gray-500">{s.namaKelas}</p>
                      <p className="text-sm font-bold text-emerald-600">{s.totalPoin} poin</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Tabel Ringkasan Per Siswa */}
          <Card className="shadow-md border-0">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-5 h-5 text-emerald-600" />Ringkasan Poin Per {studentWord}</CardTitle>
               <Select value={filterKelas} onValueChange={setFilterKelas}>
                 <SelectTrigger className="w-44 h-8 text-sm">
                   <SelectValue placeholder={`Filter ${classWord}`} />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">Semua {classWord}</SelectItem>
                  {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
                </SelectContent>
              </Select>
            </CardHeader>
            <CardContent className="p-0 max-h-[480px] overflow-y-auto">
              {siswaStats.filter(s => filterKelas === 'all' || s.kelas_id === filterKelas).length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                  <Star className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                  <p>Belum ada data poin prestasi</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-emerald-50 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-gray-600">No</th>
                        <th className="px-4 py-3 text-left text-gray-600">Nama</th>
                        <th className="px-4 py-3 text-left text-gray-600">{classWord}</th>
                        <th className="px-4 py-3 text-center text-gray-600">Prestasi</th>
                        <th className="px-4 py-3 text-center text-gray-600">Total Poin</th>
                      </tr>
                    </thead>
                    <tbody>
                      {siswaStats.filter(s => filterKelas === 'all' || s.kelas_id === filterKelas).map((s, i) => (
                        <tr key={s.id} className="border-b hover:bg-emerald-50">
                          <td className="px-4 py-2 text-gray-500">{i + 1}</td>
                          <td className="px-4 py-2 font-semibold">{s.nama}</td>
                          <td className="px-4 py-2 text-gray-600">{s.namaKelas}</td>
                          <td className="px-4 py-2 text-center">{s.jumlahPrestasi}</td>
                          <td className="px-4 py-2 text-center font-bold text-emerald-600 text-base">{s.totalPoin}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Daftar Semua Catatan Prestasi */}
          <Card className="shadow-md border-0 flex flex-col">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2"><Sparkles className="w-5 h-5 text-amber-500" />Riwayat Poin Prestasi</CardTitle>
              <Select value={filterJenis} onValueChange={setFilterJenis}>
                <SelectTrigger className="w-44 h-8 text-sm">
                  <SelectValue placeholder="Filter Jenis" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Jenis</SelectItem>
                  {['Akademik','Non-Akademik','Olahraga','Seni','Keagamaan','Perilaku Positif','Lainnya'].map(j => (
                    <SelectItem key={j} value={j}>{j}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardHeader>
            <CardContent className="p-0 max-h-[480px] overflow-y-auto">
              {filteredAchievements.length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                  <Sparkles className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                  <p>Belum ada catatan prestasi</p>
                </div>
              ) : (
                <div className="divide-y">
                  {filteredAchievements.slice().reverse().map(a => {
                    const student = students.find(s => s.id === a.siswa_id);
                    const kelas = classes.find(c => c.id === student?.kelas_id);
                    return (
                      <div key={a.id} className="flex items-center justify-between p-3 hover:bg-gray-50">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm">{student?.nama || '-'}</span>
                            <Badge className={`text-xs ${jenisColors[a.jenis_prestasi] || 'bg-gray-100 text-gray-700'}`}>{a.jenis_prestasi}</Badge>
                            {a.sumber_poin === 'Dari Nilai Rapor' && <Badge className="text-xs bg-blue-50 text-blue-600 border border-blue-200">📚 Nilai Rapor</Badge>}
                          </div>
                          <p className="text-xs text-gray-500 truncate">{a.nama_prestasi}</p>
                          {a.keterangan && <p className="text-xs text-gray-400 truncate">{a.keterangan}</p>}
                          <p className="text-xs text-gray-400">{kelas?.nama_kelas} • {a.tanggal_lomba ? format(new Date(a.tanggal_lomba), 'dd MMM yyyy', { locale: localeId }) : '-'}</p>
                        </div>
                        <div className="flex items-center gap-2 ml-2 flex-shrink-0">
                           <span className="font-bold text-emerald-600 text-base">+{a.poin_prestasi || 0}</span>
                           {!isViewOnly && (
                             <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(a.id)} className="text-red-400 hover:text-red-600 h-7 w-7 p-0">
                               <Trash2 className="w-3 h-3" />
                             </Button>
                           )}
                         </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialog Tambah Poin */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Tambah Poin Prestasi</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">{studentWord} *</Label>
              <Select value={form.siswa_id} onValueChange={v => setForm(f => ({ ...f, siswa_id: v }))}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder={`Pilih ${studentWord}`} />
                </SelectTrigger>
                <SelectContent>
                  {students.filter(s => !s.tanggal_keluar && !s.alasan_keluar).map(s => {
                    const kls = classes.find(c => c.id === s.kelas_id);
                    return <SelectItem key={s.id} value={s.id}>{s.nama} ({kls?.nama_kelas || '-'})</SelectItem>;
                  })}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Jenis Prestasi *</Label>
              <Select value={form.jenis_prestasi} onValueChange={v => setForm(f => ({ ...f, jenis_prestasi: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['Akademik','Non-Akademik','Olahraga','Seni','Keagamaan','Perilaku Positif','Lainnya'].map(j => (
                    <SelectItem key={j} value={j}>{j}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Nama Prestasi / Deskripsi *</Label>
              <Input value={form.nama_prestasi} onChange={e => setForm(f => ({ ...f, nama_prestasi: e.target.value }))} placeholder="Contoh: Juara 1 Olimpiade Matematika" className="h-9 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Tingkat</Label>
                <Select value={form.tingkat} onValueChange={v => setForm(f => ({ ...f, tingkat: v, poin_prestasi: POIN_TINGKAT[v] || 5 }))}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.keys(POIN_TINGKAT).map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Poin Prestasi</Label>
                <Input type="number" value={form.poin_prestasi} onChange={e => setForm(f => ({ ...f, poin_prestasi: e.target.value }))} className="h-9 text-sm" min={1} />
              </div>
            </div>
            <div>
              <Label className="text-xs">Tanggal</Label>
              <Input type="date" value={form.tanggal_lomba} onChange={e => setForm(f => ({ ...f, tanggal_lomba: e.target.value }))} className="h-9 text-sm" />
            </div>
            <div>
              <Label className="text-xs">Keterangan</Label>
              <Textarea value={form.keterangan} onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))} className="text-sm h-16" placeholder="Keterangan tambahan..." />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSubmit} disabled={createMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700">
              {createMutation.isPending ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Import dari Nilai */}
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>📚 Import Poin dari Nilai Rapor</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="p-3 bg-blue-50 rounded-lg text-xs text-blue-700 space-y-1">
              <p className="font-semibold">Aturan Poin Berdasarkan Peringkat Kelas:</p>
              {POIN_PERINGKAT_RULES.map(r => <p key={r.peringkat}>• {r.label} → +{r.poin} poin</p>)}
            </div>
            <div className="p-3 bg-amber-50 rounded-lg text-xs text-amber-700">
              <p>Peringkat dihitung dari rata-rata semua mata pelajaran per kelas berdasarkan <strong>nilai asli</strong> (tanpa katrol). Hanya peringkat 1–3 yang mendapat poin.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Semester</Label>
                <Select value={selectedImportSemester} onValueChange={setSelectedImportSemester}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ganjil">Ganjil</SelectItem>
                    <SelectItem value="Genap">Genap</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Tahun Ajaran</Label>
                <Select value={selectedImportTahun} onValueChange={setSelectedImportTahun}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Pilih tahun ajaran" /></SelectTrigger>
                  <SelectContent>
                    {[...new Set(grades.map(g => g.tahun_ajaran).filter(Boolean))].sort().reverse().map(ta => (
                      <SelectItem key={ta} value={ta}>{ta}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="text-xs text-gray-500">Sistem akan otomatis melewati siswa yang sudah pernah diimpor untuk semester yang sama.</p>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setImportDialogOpen(false)}>Batal</Button>
            <Button onClick={handleImportDariNilai} disabled={bulkCreateMutation.isPending} className="bg-blue-600 hover:bg-blue-700">
              {bulkCreateMutation.isPending ? 'Memproses...' : 'Import Sekarang'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}