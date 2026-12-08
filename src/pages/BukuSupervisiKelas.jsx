import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer, Pencil, Search, ClipboardCheck } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { buildKopSuratHTML, KOP_CSS } from '@/components/utils/kopSuratHTML';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const today = format(new Date(), 'yyyy-MM-dd');
const ASPEK = ['Perencanaan', 'Pelaksanaan', 'Penilaian', 'Pengelolaan Kelas'];
const INIT = { tanggal: today, guru_id: '', kelas_id: '', mata_pelajaran: '', supervisor: '', nilai_perencanaan: '', nilai_pelaksanaan: '', nilai_penilaian: '', nilai_pengelolaan: '', catatan: '', rekomendasi: '', tindak_lanjut: '' };

export default function BukuSupervisiKelas() {
  const { isViewOnly } = usePageLock('buku_supervisi_kelas');
  const { teacherWord, classWord } = useSchoolTerminology();
  const [isOpen, setIsOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(INIT);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const qc = useQueryClient();

  const { data: items = [], isLoading } = useQuery({ queryKey: ['teacherSupervision'], queryFn: () => base44.entities.TeacherSupervision.list('-tanggal') });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: async () => { const d = await base44.entities.Teacher.list(); return d.filter(t => t.status_aktif !== false).sort((a, b) => a.nama.localeCompare(b.nama)); } });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: school } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || {}; } });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const create = useMutation({ mutationFn: d => base44.entities.TeacherSupervision.create(d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['teacherSupervision'] }); toast.success('Supervisi ditambahkan'); setIsOpen(false); } });
  const update = useMutation({ mutationFn: ({ id, d }) => base44.entities.TeacherSupervision.update(id, d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['teacherSupervision'] }); toast.success('Diperbarui'); setIsOpen(false); } });

  const openAdd = () => { setEditData(null); setForm(INIT); setIsOpen(true); };
  const openEdit = (row) => { setEditData(row); setForm({ ...INIT, ...row }); setIsOpen(true); };
  const handleSubmit = (e) => { e.preventDefault(); editData ? update.mutate({ id: editData.id, d: form }) : create.mutate(form); };

  const avgNilai = (m) => {
    const vals = [m.nilai_perencanaan, m.nilai_pelaksanaan, m.nilai_penilaian, m.nilai_pengelolaan].filter(v => v && !isNaN(parseFloat(v)));
    if (!vals.length) return null;
    return (vals.reduce((s, v) => s + parseFloat(v), 0) / vals.length).toFixed(1);
  };

  const filtered = items.filter(m => {
    const g = teachers.find(t => t.id === m.guru_id);
    return !search || g?.nama?.toLowerCase().includes(search.toLowerCase()) || m.mata_pelajaran?.toLowerCase().includes(search.toLowerCase()) || m.supervisor?.toLowerCase().includes(search.toLowerCase());
  });

  const nilaiColor = (n) => { if (!n) return 'bg-gray-100 text-gray-500'; const v = parseFloat(n); return v >= 80 ? 'bg-green-100 text-green-700' : v >= 65 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'; };

  const print = () => {
    const rows = filtered.map((m, i) => {
      const g = teachers.find(t => t.id === m.guru_id);
      const k = classes.find(c => c.id === m.kelas_id);
      return `<tr><td>${i+1}</td><td>${m.tanggal ? format(new Date(m.tanggal),'dd/MM/yyyy') : '-'}</td><td>${g?.nama||'-'}</td><td>${k?.nama_kelas||'-'}</td><td>${m.mata_pelajaran||'-'}</td><td>${m.supervisor||'-'}</td><td style="text-align:center">${avgNilai(m)||'-'}</td></tr>`;
    }).join('');
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Supervisi ${classWord}</title><style>${KOP_CSS}</style></head><body>
    ${buildKopSuratHTML(school)}
    <h2>BUKU SUPERVISI ${classWord.toUpperCase()}</h2>
    <table><thead><tr><th>No</th><th>Tanggal</th><th>Nama ${teacherWord}</th><th>${classWord}</th><th>Mata Pelajaran</th><th>Supervisor</th><th>Rerata Nilai</th></tr></thead><tbody>${rows}</tbody></table>
    </body></html>`);
    w.document.close(); w.print();
  };

  const sortedTeachers = [...teachers].sort((a, b) => a.nama?.localeCompare(b.nama));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800">Buku Supervisi {classWord}</h1><p className="text-gray-500 text-sm">{items.length} catatan supervisi</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={print}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
          {!isViewOnly && <Button onClick={openAdd} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="w-4 h-4 mr-2" />Tambah</Button>}
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input className="pl-9" placeholder={`Cari nama ${teacherWord.toLowerCase()}, mata pelajaran, supervisor...`} value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <Card><CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader><TableRow className="bg-gray-50">
            <TableHead className="w-10">No</TableHead><TableHead>Tanggal</TableHead><TableHead>Nama {teacherWord}</TableHead><TableHead>{classWord}</TableHead><TableHead>Mata Pelajaran</TableHead><TableHead>Supervisor</TableHead><TableHead>Nilai Rata-rata</TableHead><TableHead className="w-20">Aksi</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={8} className="text-center py-10">Loading...</TableCell></TableRow>
            : filtered.length === 0 ? <TableRow><TableCell colSpan={8} className="text-center py-12"><ClipboardCheck className="w-10 h-10 text-gray-300 mx-auto mb-2" /><p className="text-gray-400">Belum ada data supervisi</p></TableCell></TableRow>
            : filtered.map((m, i) => {
              const g = teachers.find(t => t.id === m.guru_id);
              const k = classes.find(c => c.id === m.kelas_id);
              const avg = avgNilai(m);
              return <TableRow key={m.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelected(m)}>
                <TableCell className="text-center text-sm text-gray-500">{i+1}</TableCell>
                <TableCell className="text-sm">{m.tanggal ? format(new Date(m.tanggal),'dd/MM/yyyy') : '-'}</TableCell>
                <TableCell className="font-medium text-sm">{g?.nama || '-'}</TableCell>
                <TableCell className="text-sm">{k?.nama_kelas || '-'}</TableCell>
                <TableCell className="text-sm">{m.mata_pelajaran || '-'}</TableCell>
                <TableCell className="text-sm">{m.supervisor || '-'}</TableCell>
                <TableCell>{avg ? <Badge className={nilaiColor(avg)}>{avg}</Badge> : <span className="text-gray-400 text-xs">-</span>}</TableCell>
                {!isViewOnly && <TableCell onClick={e=>e.stopPropagation()}>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(m)}><Pencil className="w-3.5 h-3.5 text-blue-600" /></Button>
                </TableCell>}
              </TableRow>;
            })}
          </TableBody>
        </Table>
      </CardContent></Card>

      {/* Detail */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Detail Supervisi Kelas</DialogTitle></DialogHeader>
          {selected && (() => {
            const g = teachers.find(t => t.id === selected.guru_id);
            const k = classes.find(c => c.id === selected.kelas_id);
            return <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2 bg-gray-50 rounded-lg p-3">
                {[[teacherWord, g?.nama||'-'], [classWord, k?.nama_kelas||'-'], ['Mata Pelajaran', selected.mata_pelajaran||'-'], ['Supervisor', selected.supervisor||'-'], ['Tanggal', selected.tanggal ? format(new Date(selected.tanggal),'dd MMMM yyyy') : '-']].map(([k,v]) => <div key={k}><span className="text-xs text-gray-500">{k}</span><p className="font-medium">{v}</p></div>)}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[['Perencanaan', selected.nilai_perencanaan], ['Pelaksanaan', selected.nilai_pelaksanaan], ['Penilaian', selected.nilai_penilaian], ['Pengelolaan Kelas', selected.nilai_pengelolaan]].map(([k,v]) => <div key={k} className="bg-blue-50 rounded p-2 text-center"><p className="text-xs text-gray-500">{k}</p><p className="text-xl font-bold text-blue-700">{v||'-'}</p></div>)}
              </div>
              {[['Catatan', selected.catatan], ['Rekomendasi', selected.rekomendasi], ['Tindak Lanjut', selected.tindak_lanjut]].map(([k,v]) => v ? <div key={k}><p className="font-semibold text-gray-700">{k}:</p><p className="text-gray-600 bg-gray-50 rounded p-2">{v}</p></div> : null)}
            </div>;
          })()}
          <DialogFooter><Button onClick={() => setSelected(null)}>Tutup</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Form */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editData ? 'Edit' : 'Tambah'} Supervisi {classWord}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div><Label>Tanggal *</Label><Input type="date" value={form.tanggal} onChange={e=>set('tanggal',e.target.value)} required /></div>
            <div><Label>{teacherWord} *</Label>
              <Select value={form.guru_id} onValueChange={v=>set('guru_id',v)}>
                <SelectTrigger><SelectValue placeholder={`Pilih ${teacherWord.toLowerCase()}...`} /></SelectTrigger>
                <SelectContent>{sortedTeachers.map(t=><SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>{classWord}</Label>
                <Select value={form.kelas_id} onValueChange={v=>set('kelas_id',v)}>
                  <SelectTrigger><SelectValue placeholder={`Pilih ${classWord.toLowerCase()}...`} /></SelectTrigger>
                  <SelectContent>{classes.map(c=><SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Mata Pelajaran</Label><Input value={form.mata_pelajaran} onChange={e=>set('mata_pelajaran',e.target.value)} /></div>
            </div>
            <div><Label>Supervisor</Label><Input value={form.supervisor} onChange={e=>set('supervisor',e.target.value)} /></div>
            <p className="text-xs font-semibold text-gray-500 pt-1">NILAI SUPERVISI (0-100)</p>
            <div className="grid grid-cols-2 gap-3">
              {[['nilai_perencanaan','Perencanaan'],['nilai_pelaksanaan','Pelaksanaan'],['nilai_penilaian','Penilaian'],['nilai_pengelolaan','Pengelolaan Kelas']].map(([k,l])=>(
                <div key={k}><Label>{l}</Label><Input type="number" min={0} max={100} value={form[k]} onChange={e=>set(k,e.target.value)} /></div>
              ))}
            </div>
            <div><Label>Catatan</Label><Textarea rows={2} value={form.catatan} onChange={e=>set('catatan',e.target.value)} /></div>
            <div><Label>Rekomendasi</Label><Textarea rows={2} value={form.rekomendasi} onChange={e=>set('rekomendasi',e.target.value)} /></div>
            <div><Label>Tindak Lanjut</Label><Input value={form.tindak_lanjut} onChange={e=>set('tindak_lanjut',e.target.value)} /></div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={()=>setIsOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">Simpan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}