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
import { Plus, Printer, Pencil, Search, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { buildKopSuratHTML, KOP_CSS } from '@/components/utils/kopSuratHTML';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const today = format(new Date(), 'yyyy-MM-dd');
const JENIS = ['Akademik', 'Sosial', 'Pribadi', 'Karir', 'Keluarga', 'Pelanggaran', 'Lainnya'];
const TINDAK = ['Konseling Individual', 'Konseling Kelompok', 'Home Visit', 'Mediasi', 'Referal', 'Lainnya'];
const INIT = { siswa_id: '', tanggal: today, jenis_masalah: '', uraian_masalah: '', solusi: '', konselor: '', tindak_lanjut: '', status: 'Dalam Proses' };

export default function BukuCatatanBK() {
  const { isViewOnly } = usePageLock('buku_catatan_bk');
  const { studentWord, classWord, teacherWord, bimbinganKonseling } = useSchoolTerminology();
  const [isOpen, setIsOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(INIT);
  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState('all');
  const [selected, setSelected] = useState(null);
  const qc = useQueryClient();

  const { data: items = [], isLoading } = useQuery({ queryKey: ['counseling'], queryFn: () => base44.entities.Counseling.list('-tanggal') });
  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: school } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || {}; } });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const create = useMutation({ mutationFn: d => base44.entities.Counseling.create(d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['counseling'] }); toast.success('Catatan BK ditambahkan'); setIsOpen(false); } });
  const update = useMutation({ mutationFn: ({ id, d }) => base44.entities.Counseling.update(id, d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['counseling'] }); toast.success('Diperbarui'); setIsOpen(false); } });

  const openAdd = () => { setEditData(null); setForm(INIT); setIsOpen(true); };
  const openEdit = (row) => { setEditData(row); setForm({ ...INIT, ...row }); setIsOpen(true); };
  const handleSubmit = (e) => { e.preventDefault(); editData ? update.mutate({ id: editData.id, d: form }) : create.mutate(form); };

  const filtered = items.filter(m => {
    const s = students.find(t => t.id === m.siswa_id);
    const mSearch = !search || s?.nama?.toLowerCase().includes(search.toLowerCase()) || m.jenis_masalah?.toLowerCase().includes(search.toLowerCase());
    const mJenis = filterJenis === 'all' || m.jenis_masalah === filterJenis;
    return mSearch && mJenis;
  });

  const jenisColor = { 'Akademik': 'bg-blue-100 text-blue-700', 'Sosial': 'bg-purple-100 text-purple-700', 'Pribadi': 'bg-pink-100 text-pink-700', 'Karir': 'bg-green-100 text-green-700', 'Keluarga': 'bg-orange-100 text-orange-700', 'Pelanggaran': 'bg-red-100 text-red-700', 'Lainnya': 'bg-gray-100 text-gray-600' };

  const print = () => {
    const rows = filtered.map((m, i) => {
      const s = students.find(t => t.id === m.siswa_id);
      const k = classes.find(c => c.id === s?.kelas_id);
      return `<tr><td>${i+1}</td><td>${s?.nama||m.nama_siswa||'-'}</td><td>${k?.nama_kelas||'-'}</td><td>${m.tanggal ? format(new Date(m.tanggal),'dd/MM/yyyy') : '-'}</td><td>${m.jenis_masalah||m.jenis||'-'}</td><td>${m.konselor||'-'}</td><td>${m.status||'-'}</td></tr>`;
    }).join('');
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Catatan ${bimbinganKonseling}</title><style>${KOP_CSS}</style></head><body>
    ${buildKopSuratHTML(school)}
    <h2>BUKU CATATAN ${bimbinganKonseling.toUpperCase()}</h2>
    <table><thead><tr><th>No</th><th>Nama ${studentWord}</th><th>${classWord}</th><th>Tanggal</th><th>Jenis Masalah</th><th>Konselor</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
    </body></html>`);
    w.document.close(); w.print();
  };

  const sortedStudents = [...students].sort((a, b) => a.nama?.localeCompare(b.nama));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800">Buku Catatan {bimbinganKonseling}</h1><p className="text-gray-500 text-sm">{items.length} catatan {bimbinganKonseling.toLowerCase()}</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={print}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
          {!isViewOnly && <Button onClick={openAdd} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="w-4 h-4 mr-2" />Tambah Catatan</Button>}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {Object.entries(JENIS.reduce((acc, j) => { acc[j] = items.filter(i => i.jenis_masalah === j).length; return acc; }, {})).slice(0,4).map(([j, c]) => (
          <Card key={j} className="bg-gray-50"><CardContent className="p-3 text-center"><p className="text-xs text-gray-500">{j}</p><p className="text-xl font-bold text-gray-700">{c}</p></CardContent></Card>
        ))}
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-9" placeholder={`Cari nama ${studentWord.toLowerCase()} atau jenis masalah...`} value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <Select value={filterJenis} onValueChange={setFilterJenis}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Jenis Masalah" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua Jenis</SelectItem>{JENIS.map(j=><SelectItem key={j} value={j}>{j}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <Card><CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader><TableRow className="bg-gray-50">
            <TableHead className="w-10">No</TableHead><TableHead>Tanggal</TableHead><TableHead>Nama {studentWord}</TableHead><TableHead>{classWord}</TableHead><TableHead>Jenis Masalah</TableHead><TableHead>Konselor</TableHead><TableHead>Status</TableHead><TableHead className="w-20">Aksi</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={8} className="text-center py-10">Loading...</TableCell></TableRow>
            : filtered.length === 0 ? <TableRow><TableCell colSpan={8} className="text-center py-12"><Heart className="w-10 h-10 text-gray-300 mx-auto mb-2" /><p className="text-gray-400">Belum ada catatan konseling</p></TableCell></TableRow>
            : filtered.map((m, i) => {
              const s = students.find(t => t.id === m.siswa_id);
              const k = classes.find(c => c.id === s?.kelas_id);
              return <TableRow key={m.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelected(m)}>
                <TableCell className="text-center text-sm text-gray-500">{i+1}</TableCell>
                <TableCell className="text-sm">{m.tanggal ? format(new Date(m.tanggal),'dd/MM/yyyy') : '-'}</TableCell>
                <TableCell className="font-medium text-sm">{s?.nama || m.nama_siswa || '-'}</TableCell>
                <TableCell className="text-sm">{k?.nama_kelas || '-'}</TableCell>
                <TableCell><Badge className={jenisColor[m.jenis_masalah || m.jenis] || 'bg-gray-100 text-gray-600'}>{m.jenis_masalah || m.jenis || '-'}</Badge></TableCell>
                <TableCell className="text-sm">{m.konselor || '-'}</TableCell>
                <TableCell><Badge className={m.status === 'Selesai' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}>{m.status || 'Dalam Proses'}</Badge></TableCell>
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
          <DialogHeader><DialogTitle>Detail Catatan {bimbinganKonseling}</DialogTitle></DialogHeader>
          {selected && (() => {
            const s = students.find(t => t.id === selected.siswa_id);
            const k = classes.find(c => c.id === s?.kelas_id);
            return <div className="space-y-3 text-sm">
              <div className="bg-gray-50 rounded-lg p-3 grid grid-cols-2 gap-2">
                <div><span className="text-xs text-gray-500">{studentWord}</span><p className="font-medium">{s?.nama||'-'}</p></div>
                <div><span className="text-xs text-gray-500">{classWord}</span><p className="font-medium">{k?.nama_kelas||'-'}</p></div>
                <div><span className="text-xs text-gray-500">Tanggal</span><p className="font-medium">{selected.tanggal ? format(new Date(selected.tanggal),'dd MMMM yyyy') : '-'}</p></div>
                <div><span className="text-xs text-gray-500">Konselor</span><p className="font-medium">{selected.konselor||'-'}</p></div>
                <div><span className="text-xs text-gray-500">Jenis Masalah</span><Badge className={jenisColor[selected.jenis_masalah||selected.jenis]||''}>{selected.jenis_masalah||selected.jenis||'-'}</Badge></div>
                <div><span className="text-xs text-gray-500">Status</span><Badge className={selected.status==='Selesai'?'bg-green-100 text-green-700':'bg-yellow-100 text-yellow-700'}>{selected.status||'Dalam Proses'}</Badge></div>
              </div>
              {[['Uraian Masalah', selected.uraian_masalah], ['Solusi / Tindakan', selected.solusi], ['Tindak Lanjut', selected.tindak_lanjut]].map(([k,v]) => v ? <div key={k}><p className="font-semibold text-gray-700">{k}:</p><p className="text-gray-600 bg-gray-50 rounded p-2 whitespace-pre-line">{v}</p></div> : null)}
            </div>;
          })()}
          <DialogFooter><Button onClick={() => setSelected(null)}>Tutup</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Form */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editData ? 'Edit' : 'Tambah'} Catatan {bimbinganKonseling}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div><Label>{studentWord} *</Label>
              <Select value={form.siswa_id} onValueChange={v=>set('siswa_id',v)}>
                <SelectTrigger><SelectValue placeholder={`Pilih ${studentWord.toLowerCase()}...`} /></SelectTrigger>
                <SelectContent>{sortedStudents.map(s=><SelectItem key={s.id} value={s.id}>{s.nama}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Tanggal *</Label><Input type="date" value={form.tanggal} onChange={e=>set('tanggal',e.target.value)} required /></div>
              <div><Label>Jenis Masalah</Label>
                <Select value={form.jenis_masalah} onValueChange={v=>set('jenis_masalah',v)}>
                  <SelectTrigger><SelectValue placeholder="Jenis..." /></SelectTrigger>
                  <SelectContent>{JENIS.map(j=><SelectItem key={j} value={j}>{j}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Uraian Masalah</Label><Textarea rows={3} value={form.uraian_masalah} onChange={e=>set('uraian_masalah',e.target.value)} /></div>
            <div><Label>Solusi / Tindakan</Label><Textarea rows={2} value={form.solusi} onChange={e=>set('solusi',e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Konselor</Label><Input value={form.konselor} onChange={e=>set('konselor',e.target.value)} placeholder={`Nama ${teacherWord.toLowerCase()} BK...`} /></div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={v=>set('status',v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="Dalam Proses">Dalam Proses</SelectItem><SelectItem value="Selesai">Selesai</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Tindak Lanjut</Label><Textarea rows={2} value={form.tindak_lanjut} onChange={e=>set('tindak_lanjut',e.target.value)} /></div>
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