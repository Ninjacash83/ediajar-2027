import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, X } from 'lucide-react';

export const EMPTY_EXAM_FILTERS = { q: '', subject: 'all', kelas: 'all', status: 'all', tanggal: '' };

export const applyExamFilters = (exams, f) =>
  exams.filter(e => {
    if (f.q && !(e.judul_ujian || '').toLowerCase().includes(f.q.toLowerCase())) return false;
    if (f.subject !== 'all' && e.mata_pelajaran_id !== f.subject) return false;
    if (f.kelas !== 'all' && e.kelas_id !== f.kelas) return false;
    if (f.status !== 'all' && e.status !== f.status) return false;
    if (f.tanggal && !(e.tanggal_mulai || '').startsWith(f.tanggal)) return false;
    return true;
  });

export default function ExamListFilters({ filters, onChange, subjects, classes, classWord }) {
  const set = (k, v) => onChange({ ...filters, [k]: v });
  const active = JSON.stringify(filters) !== JSON.stringify(EMPTY_EXAM_FILTERS);
  return (
    <div className="bg-white rounded-xl shadow p-4 mb-4 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
      <div className="relative lg:col-span-2">
        <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
        <Input className="pl-9" placeholder="Cari judul ujian..." value={filters.q} onChange={e => set('q', e.target.value)} />
      </div>
      <Select value={filters.subject} onValueChange={v => set('subject', v)}>
        <SelectTrigger><SelectValue placeholder="Mata Pelajaran" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua Mata Pelajaran</SelectItem>
          {subjects.map(s => <SelectItem key={s.id} value={s.id}>{s.nama_mapel}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.kelas} onValueChange={v => set('kelas', v)}>
        <SelectTrigger><SelectValue placeholder={classWord} /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua {classWord}</SelectItem>
          {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.status} onValueChange={v => set('status', v)}>
        <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua Status</SelectItem>
          {['Draft', 'Aktif', 'Selesai', 'Ditutup'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
        </SelectContent>
      </Select>
      <div className="flex gap-2">
        <Input type="date" value={filters.tanggal} onChange={e => set('tanggal', e.target.value)} />
        {active && (
          <Button variant="outline" size="icon" onClick={() => onChange(EMPTY_EXAM_FILTERS)} title="Reset filter">
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}