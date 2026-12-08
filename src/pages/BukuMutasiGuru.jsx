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
import { Plus, Printer, Pencil, Trash2, Search, ArrowRightLeft } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { buildKopSuratHTML, KOP_CSS } from '@/components/utils/kopSuratHTML';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const today = format(new Date(), 'yyyy-MM-dd');
const JENIS = ['Masuk', 'Keluar', 'Promosi', 'Pindah Tugas', 'Pensiun'];
const INIT = { nama: '', nip: '', jabatan: '', jenis_mutasi: 'Masuk', tanggal: today, asal_instansi: '', tujuan_instansi: '', no_sk: '', tanggal_sk: '', keterangan: '' };

export default function BukuMutasiGuru() {
  const { isViewOnly } = usePageLock('buku_mutasi_guru');
  const { teacherWord } = useSchoolTerminology();
  const [isOpen, setIsOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(INIT);
  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState('all');
  const qc = useQueryClient();
  const ENTITY_KEY = 'mutasiGuru';

  // Store in StudentTransfer with tipe_mutasi='guru' to distinguish
  const { data: allMutasi = [], isLoading } = useQuery({
    queryKey: [ENTITY_KEY],
    queryFn: async () => {
      const all = await base44.entities.StudentTransfer.list('-tanggal');
      return all.filter(m => m.tipe === 'guru');
    }
  });
  const { data: school } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || {}; } });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const create = useMutation({ mutationFn: d => base44.entities.StudentTransfer.create({ ...d, tipe: 'guru' }), onSuccess: () => { qc.invalidateQueries({ queryKey: [ENTITY_KEY] }); toast.success('Data mutasi ditambahkan'); setIsOpen(false); } });
  const update = useMutation({ mutationFn: ({ id, d }) => base44.entities.StudentTransfer.update(id, { ...d, tipe: 'guru' }), onSuccess: () => { qc.invalidateQueries({ queryKey: [ENTITY_KEY] }); toast.success('Diperbarui'); setIsOpen(false); } });
  const del = useMutation({ mutationFn: id => base44.entities.StudentTransfer.delete(id), onSuccess: () => { qc.invalidateQueries({ queryKey: [ENTITY_KEY] }); toast.success('Dihapus'); } });

  const openAdd = () => { setEditData(null); setForm(INIT); setIsOpen(true); };
  const openEdit = (row) => { setEditData(row); setForm({ ...INIT, ...row }); setIsOpen(true); };
  const handleSubmit = (e) => { e.preventDefault(); editData ? update.mutate({ id: editData.id, d: form }) : create.mutate(form); };

  const filtered = allMutasi.filter(m => {
    const mSearch = !search || m.nama?.toLowerCase().includes(search.toLowerCase()) || m.nip?.includes(search);
    const mJenis = filterJenis === 'all' || m.jenis_mutasi === filterJenis;
    return mSearch && mJenis;
  });

  const jenisColor = { 'Masuk': 'bg-green-100 text-green-700', 'Keluar': 'bg-red-100 text-red-700', 'Promosi': 'bg-blue-100 text-blue-700', 'Pindah Tugas': 'bg-yellow-100 text-yellow-700', 'Pensiun': 'bg-gray-100 text-gray-600' };

  const print = () => {
    const rows = filtered.map((m, i) => `<tr><td>${i+1}</td><td>${m.nama||'-'}</td><td>${m.nip||'-'}</td><td>${m.jabatan||'-'}</td><td>${m.jenis_mutasi||'-'}</td><td>${m.tanggal ? format(new Date(m.tanggal),'dd/MM/yyyy') : '-'}</td><td>${m.asal_instansi||'-'}</td><td>${m.tujuan_instansi||'-'}</td><td>${m.no_sk||'-'}</td></tr>`).join('');
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Buku Mutasi ${teacherWord}</title><style>${KOP_CSS}</style></head><body>
    ${buildKopSuratHTML(school)}
    <h2>BUKU MUTASI ${teacherWord.toUpperCase()}</h2>
    <table><thead><tr><th>No</th><th>Nama</th><th>NIP</th><th>Jabatan</th><th>Jenis</th><th>Tanggal</th><th>Asal</th><th>Tujuan</th><th>No. SK</th></tr></thead><tbody>${rows}</tbody></table>
    </body></html>`);
    w.document.close(); w.print();
  };

  const counts = JENIS.reduce((acc, j) => { acc[j] = allMutasi.filter(m => m.jenis_mutasi === j).length; return acc; }, {});

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800">Buku Mutasi {teacherWord}</h1><p className="text-gray-500 text-sm">{allMutasi.length} catatan mutasi</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={print}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
          {!isViewOnly && <Button onClick={openAdd} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="w-4 h-4 mr-2" />Tambah</Button>}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {JENIS.map(j => <Card key={j} className="bg-gray-50"><CardContent className="p-3 text-center"><p className="text-xs text-gray-500">{j}</p><p className="text-xl font-bold text-gray-700">{counts[j]||0}</p></CardContent></Card>)}
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-9" placeholder="Cari nama atau NIP..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <Select value={filterJenis} onValueChange={setFilterJenis}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Jenis Mutasi" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua Jenis</SelectItem>{JENIS.map(j=><SelectItem key={j} value={j}>{j}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <Card><CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader><TableRow className="bg-gray-50">
            <TableHead className="w-10">No</TableHead><TableHead>Nama</TableHead><TableHead>NIP</TableHead><TableHead>Jabatan</TableHead><TableHead>Jenis Mutasi</TableHead><TableHead>Tanggal</TableHead><TableHead>Asal / Tujuan</TableHead><TableHead>No. SK</TableHead><TableHead className="w-20">Aksi</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={9} className="text-center py-10">Loading...</TableCell></TableRow>
            : filtered.length === 0 ? <TableRow><TableCell colSpan={9} className="text-center py-12"><ArrowRightLeft className="w-10 h-10 text-gray-300 mx-auto mb-2" /><p className="text-gray-400">Belum ada data mutasi {teacherWord.toLowerCase()}</p></TableCell></TableRow>
            : filtered.map((m, i) => (
              <TableRow key={m.id}>
                <TableCell className="text-center text-sm text-gray-500">{i+1}</TableCell>
                <TableCell className="font-medium text-sm">{m.nama||'-'}</TableCell>
                <TableCell className="text-sm">{m.nip||'-'}</TableCell>
                <TableCell className="text-sm">{m.jabatan||'-'}</TableCell>
                <TableCell><Badge className={jenisColor[m.jenis_mutasi]||'bg-gray-100'}>{m.jenis_mutasi||'-'}</Badge></TableCell>
                <TableCell className="text-sm">{m.tanggal ? format(new Date(m.tanggal),'dd/MM/yyyy') : '-'}</TableCell>
                <TableCell className="text-sm">{m.jenis_mutasi==='Masuk' ? m.asal_instansi : m.tujuan_instansi || '-'}</TableCell>
                <TableCell className="text-sm">{m.no_sk||'-'}</TableCell>
                <TableCell><div className="flex gap-1">
                  {!isViewOnly && <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(m)}><Pencil className="w-3.5 h-3.5 text-blue-600" /></Button>}
                  {!isViewOnly && <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { if(confirm('Hapus?')) del.mutate(m.id); }}><Trash2 className="w-3.5 h-3.5 text-red-600" /></Button>}
                </div></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editData ? 'Edit' : 'Tambah'} Data Mutasi {teacherWord}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Nama {teacherWord} *</Label><Input value={form.nama} onChange={e=>set('nama',e.target.value)} required /></div>
              <div><Label>NIP</Label><Input value={form.nip} onChange={e=>set('nip',e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Jabatan</Label><Input value={form.jabatan} onChange={e=>set('jabatan',e.target.value)} /></div>
              <div><Label>Jenis Mutasi</Label>
                <Select value={form.jenis_mutasi} onValueChange={v=>set('jenis_mutasi',v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{JENIS.map(j=><SelectItem key={j} value={j}>{j}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Tanggal Mutasi</Label><Input type="date" value={form.tanggal} onChange={e=>set('tanggal',e.target.value)} /></div>
              <div><Label>Tanggal SK</Label><Input type="date" value={form.tanggal_sk} onChange={e=>set('tanggal_sk',e.target.value)} /></div>
            </div>
            <div><Label>No. SK</Label><Input value={form.no_sk} onChange={e=>set('no_sk',e.target.value)} /></div>
            <div><Label>Asal Instansi</Label><Input value={form.asal_instansi} onChange={e=>set('asal_instansi',e.target.value)} /></div>
            <div><Label>Tujuan Instansi</Label><Input value={form.tujuan_instansi} onChange={e=>set('tujuan_instansi',e.target.value)} /></div>
            <div><Label>Keterangan</Label><Textarea rows={2} value={form.keterangan} onChange={e=>set('keterangan',e.target.value)} /></div>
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