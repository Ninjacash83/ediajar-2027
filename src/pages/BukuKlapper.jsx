import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Printer, BookOpen } from 'lucide-react';
import { format } from 'date-fns';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const ALFABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function BukuKlapper() {
  usePageLock('buku_klapper');
  const { studentWord, classWord } = useSchoolTerminology();
  const [search, setSearch] = useState('');
  const [huruf, setHuruf] = useState('A');
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterStatus, setFilterStatus] = useState('aktif'); // 'aktif' | 'keluar' | 'all'

  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: schoolProfile } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; } });

  const getClass = (id) => classes.find(c => c.id === id);

  const isStudentActive = (s) => !(s.tanggal_keluar || s.alasan_keluar);

  const filtered = students.filter(s => {
    const nama = s.nama || '';
    const matchHuruf = nama.toUpperCase().startsWith(huruf);
    const matchSearch = nama.toLowerCase().includes(search.toLowerCase()) || (s.nis || '').includes(search);
    const matchKelas = filterKelas === 'all' || s.kelas_id === filterKelas;
    const matchStatus = filterStatus === 'all' || (filterStatus === 'aktif' && isStudentActive(s)) || (filterStatus === 'keluar' && !isStudentActive(s));
    return matchHuruf && matchSearch && matchKelas && matchStatus;
  }).sort((a, b) => (a.nama || '').localeCompare(b.nama || ''));

  const handlePrint = () => {
    const headers = ['No', 'Nama Lengkap', 'NIS', 'NISN', 'TTL', 'Kelas', 'Nama Ayah'];
    const rows = filtered.map((s, i) => {
      const kls = getClass(s.kelas_id);
      return [
        i + 1, s.nama || '-', s.nis || '-', s.nisn || '-',
        `${s.tempat_lahir || '-'}, ${s.tanggal_lahir ? format(new Date(s.tanggal_lahir), 'dd/MM/yyyy') : '-'}`,
        kls?.nama_kelas || '-', s.nama_ayah || '-'
      ];
    });
    exportTableToPDF(`Buku Klapper ${studentWord} — Huruf "${huruf}"`, headers, rows, '', '', schoolProfile);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><BookOpen className="w-6 h-6 text-green-600" />Buku Klapper</h1>
          <p className="text-gray-500 text-sm mt-1">Daftar {studentWord.toLowerCase()} berdasarkan urutan abjad nama</p>
        </div>
        <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-2" />Cetak Huruf "{huruf}"</Button>
      </div>

      {/* Alfabet Selector */}
      <div className="flex flex-wrap gap-1">
        {ALFABET.map(h => (
          <button key={h} onClick={() => setHuruf(h)} className={`w-8 h-8 rounded text-sm font-bold border transition-colors ${huruf === h ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 border-gray-300 hover:bg-green-50'}`}>{h}</button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><Input className="pl-9" placeholder="Cari nama atau NIS..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        <Select value={filterKelas} onValueChange={setFilterKelas}>
          <SelectTrigger className="w-44"><SelectValue placeholder={`Semua ${classWord}`} /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua {classWord}</SelectItem>{classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-44"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="aktif">Aktif</SelectItem>
            <SelectItem value="keluar">Tidak Aktif / Lulus</SelectItem>
            <SelectItem value="all">Semua Status</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
        <div className="px-4 py-3 bg-green-50 border-b flex items-center gap-2">
          <span className="text-2xl font-bold text-green-700">{huruf}</span>
          <span className="text-sm text-gray-500">— {filtered.length} {studentWord.toLowerCase()}</span>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>{['No', 'Nama Lengkap', 'NIS', 'NISN', 'TTL', 'Kelas', 'Nama Ayah'].map(h => <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600 text-xs">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y">
            {filtered.length === 0 ? <tr><td colSpan={7} className="text-center py-10 text-gray-400">Tidak ada {studentWord.toLowerCase()} dengan huruf "{huruf}"</td></tr>
              : filtered.map((s, i) => {
                const kls = getClass(s.kelas_id);
                return (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                    <td className="px-4 py-3 font-semibold">{s.nama}</td>
                    <td className="px-4 py-3 font-mono text-xs">{s.nis || '-'}</td>
                    <td className="px-4 py-3 font-mono text-xs">{s.nisn || '-'}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{s.tempat_lahir}, {s.tanggal_lahir ? format(new Date(s.tanggal_lahir), 'dd/MM/yyyy') : ''}</td>
                    <td className="px-4 py-3"><Badge className="bg-green-100 text-green-700 text-xs">{kls?.nama_kelas || '-'}</Badge></td>
                    <td className="px-4 py-3 text-xs">{s.nama_ayah || '-'}</td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}