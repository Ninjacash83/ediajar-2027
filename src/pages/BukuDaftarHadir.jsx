import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Printer, Search, ClipboardList, Users, UserCheck } from 'lucide-react';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { buildKopSuratHTML, KOP_CSS } from '@/components/utils/kopSuratHTML';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function BukuDaftarHadir() {
  const { isViewOnly } = usePageLock('buku_daftar_hadir');
  const { teacherWord, studentWord, classWord } = useSchoolTerminology();
  const [activeTab, setActiveTab] = useState('guru');
  const [filterDate, setFilterDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [filterBulan, setFilterBulan] = useState(format(new Date(), 'yyyy-MM'));
  const [viewMode, setViewMode] = useState('harian');
  const [filterKelas, setFilterKelas] = useState('all');
  const [search, setSearch] = useState('');

  const { data: ta = [] } = useQuery({ queryKey: ['teacherAttendance'], queryFn: () => base44.entities.TeacherAttendance.list('-tanggal') });
  const { data: sa = [] } = useQuery({ queryKey: ['studentAttendance'], queryFn: () => base44.entities.StudentAttendance.list('-tanggal') });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });
  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: school } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || {}; } });

  const statusColor = { 'Hadir': 'bg-green-100 text-green-700', 'Sakit': 'bg-yellow-100 text-yellow-700', 'Izin': 'bg-blue-100 text-blue-700', 'Alpha': 'bg-red-100 text-red-700', 'Alpa': 'bg-red-100 text-red-700', 'Terlambat': 'bg-orange-100 text-orange-700', 'Tidak Hadir': 'bg-red-100 text-red-700' };

  // Filter data
  const filteredTA = ta.filter(a => {
    if (viewMode === 'harian') return a.tanggal === filterDate;
    return a.tanggal?.startsWith(filterBulan);
  });

  const filteredSA = sa.filter(a => {
    const student = students.find(s => s.id === a.siswa_id);
    const matchKelas = filterKelas === 'all' || student?.kelas_id === filterKelas;
    const matchSearch = !search || student?.nama?.toLowerCase().includes(search.toLowerCase());
    if (viewMode === 'harian') return a.tanggal === filterDate && matchKelas && matchSearch;
    return a.tanggal?.startsWith(filterBulan) && matchKelas && matchSearch;
  });

  const dataGuru = filteredTA.filter(a => {
    const g = teachers.find(t => t.id === a.guru_id);
    return !search || g?.nama?.toLowerCase().includes(search.toLowerCase());
  });
  const dataSiswa = filteredSA;

  // Stats
  const isAlpha = (status) => status === 'Alpha' || status === 'Alpa' || status === 'Tidak Hadir' || status === 'Tanpa Keterangan';
  const statsGuru = { hadir: dataGuru.filter(a => a.status === 'Hadir').length, sakit: dataGuru.filter(a => a.status === 'Sakit').length, izin: dataGuru.filter(a => a.status === 'Izin').length, alpha: dataGuru.filter(a => isAlpha(a.status)).length };
  const statsSiswa = { hadir: dataSiswa.filter(a => a.status === 'Hadir').length, sakit: dataSiswa.filter(a => a.status === 'Sakit').length, izin: dataSiswa.filter(a => a.status === 'Izin').length, alpha: dataSiswa.filter(a => isAlpha(a.status)).length };
  const stats = activeTab === 'guru' ? statsGuru : statsSiswa;
  const data = activeTab === 'guru' ? dataGuru : dataSiswa;

  const print = () => {
    const title = activeTab === 'guru' ? `DAFTAR HADIR ${teacherWord.toUpperCase()} - ${viewMode === 'harian' ? filterDate : filterBulan}` : `DAFTAR HADIR ${studentWord.toUpperCase()} - ${viewMode === 'harian' ? filterDate : filterBulan}`;
    const rows = data.map((a, i) => {
      if (activeTab === 'guru') {
        const g = teachers.find(t => t.id === a.guru_id);
        return `<tr><td>${i+1}</td><td>${g?.nama||'-'}</td><td>${a.tanggal||'-'}</td><td>${a.status||'-'}</td><td>${a.jam_masuk||'-'}</td><td>${a.keterangan||'-'}</td></tr>`;
      }
      const s = students.find(t => t.id === a.siswa_id);
      const k = classes.find(c => c.id === s?.kelas_id);
      return `<tr><td>${i+1}</td><td>${s?.nama||'-'}</td><td>${k?.nama_kelas||'-'}</td><td>${a.tanggal||'-'}</td><td>${a.status||'-'}</td><td>${a.keterangan||'-'}</td></tr>`;
    }).join('');
    const headers = activeTab === 'guru'
      ? `<th>No</th><th>Nama ${teacherWord}</th><th>Tanggal</th><th>Status</th><th>Jam Masuk</th><th>Keterangan</th>`
      : `<th>No</th><th>Nama ${studentWord}</th><th>${classWord}</th><th>Tanggal</th><th>Status</th><th>Keterangan</th>`;
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>${title}</title><style>${KOP_CSS}</style></head><body>
    ${buildKopSuratHTML(school)}
    <h2>${title}</h2>
    <table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>
    <br/><p class="sub">Hadir: ${stats.hadir} | Sakit: ${stats.sakit} | Izin: ${stats.izin} | Alpha/Tidak Hadir: ${stats.alpha}</p>
    </body></html>`);
    w.document.close(); w.print();
  };

  const sortedClasses = [...classes].sort((a, b) => a.nama_kelas?.localeCompare(b.nama_kelas));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800">Buku Daftar Hadir</h1><p className="text-gray-500 text-sm">Rekap kehadiran {teacherWord.toLowerCase()} dan {studentWord.toLowerCase()} harian</p></div>
        <Button variant="outline" onClick={print}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[['Hadir', stats.hadir, 'bg-green-50 border-green-200 text-green-700'], ['Sakit', stats.sakit, 'bg-yellow-50 border-yellow-200 text-yellow-700'], ['Izin', stats.izin, 'bg-blue-50 border-blue-200 text-blue-700'], ['Alpha', stats.alpha, 'bg-red-50 border-red-200 text-red-700']].map(([label, val, cls]) => (
          <Card key={label} className={cls}><CardContent className="p-3 text-center"><p className="text-xs">{label}</p><p className="text-2xl font-bold">{val}</p></CardContent></Card>
        ))}
      </div>

      {/* Controls */}
      <div className="flex gap-2 flex-wrap items-center">
        <div className="flex rounded-lg border overflow-hidden">
          <button onClick={() => setActiveTab('guru')} className={`px-4 py-2 text-sm font-medium flex items-center gap-1 transition-colors ${activeTab==='guru' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}><UserCheck className="w-4 h-4" />{teacherWord}</button>
          <button onClick={() => setActiveTab('siswa')} className={`px-4 py-2 text-sm font-medium flex items-center gap-1 transition-colors ${activeTab==='siswa' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}><Users className="w-4 h-4" />{studentWord}</button>
        </div>
        <div className="flex rounded-lg border overflow-hidden">
          <button onClick={() => setViewMode('harian')} className={`px-3 py-2 text-sm transition-colors ${viewMode==='harian' ? 'bg-gray-700 text-white' : 'bg-white text-gray-600'}`}>Harian</button>
          <button onClick={() => setViewMode('bulanan')} className={`px-3 py-2 text-sm transition-colors ${viewMode==='bulanan' ? 'bg-gray-700 text-white' : 'bg-white text-gray-600'}`}>Bulanan</button>
        </div>
        {viewMode === 'harian'
          ? <Input type="date" value={filterDate} onChange={e=>setFilterDate(e.target.value)} className="w-40" />
          : <Input type="month" value={filterBulan} onChange={e=>setFilterBulan(e.target.value)} className="w-40" />
        }
        {activeTab === 'siswa' && <Select value={filterKelas} onValueChange={setFilterKelas}>
          <SelectTrigger className="w-36"><SelectValue placeholder={classWord} /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua {classWord}</SelectItem>{sortedClasses.map(c=><SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}</SelectContent>
        </Select>}
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-9" placeholder="Cari nama..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <Card><CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader><TableRow className="bg-gray-50">
            <TableHead className="w-10">No</TableHead>
            <TableHead>Nama {activeTab === 'guru' ? teacherWord : studentWord}</TableHead>
            {activeTab === 'siswa' && <TableHead>{classWord}</TableHead>}
            {viewMode === 'bulanan' && <TableHead>Tanggal</TableHead>}
            {activeTab === 'guru' && <TableHead>Jam Masuk</TableHead>}
            <TableHead>Status</TableHead>
            <TableHead>Keterangan</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-12">
                <ClipboardList className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-400">Tidak ada data kehadiran</p>
              </TableCell></TableRow>
            ) : data.map((a, i) => {
              const person = activeTab === 'guru' ? teachers.find(t => t.id === a.guru_id) : students.find(t => t.id === a.siswa_id);
              const kelas = activeTab === 'siswa' ? classes.find(c => c.id === person?.kelas_id) : null;
              return <TableRow key={a.id}>
                <TableCell className="text-center text-sm text-gray-500">{i+1}</TableCell>
                <TableCell className="font-medium text-sm">{person?.nama || '-'}</TableCell>
                {activeTab === 'siswa' && <TableCell className="text-sm">{kelas?.nama_kelas || '-'}</TableCell>}
                {viewMode === 'bulanan' && <TableCell className="text-sm">{a.tanggal ? format(new Date(a.tanggal), 'dd/MM/yyyy') : '-'}</TableCell>}
                {activeTab === 'guru' && <TableCell className="text-sm">{a.jam_masuk || '-'}</TableCell>}
                <TableCell><Badge className={statusColor[a.status] || 'bg-gray-100 text-gray-600'}>{a.status || '-'}</Badge></TableCell>
                <TableCell className="text-sm text-gray-500">{a.keterangan || '-'}</TableCell>
              </TableRow>;
            })}
          </TableBody>
        </Table>
      </CardContent></Card>
    </div>
  );
}