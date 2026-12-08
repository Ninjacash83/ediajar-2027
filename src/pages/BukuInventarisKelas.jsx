import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer, Pencil, Search, Package } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { buildKopSuratHTML, KOP_CSS } from '@/components/utils/kopSuratHTML';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const KONDISI = ['Baik', 'Rusak Ringan', 'Rusak Berat'];
const INIT = { nama_barang: '', jumlah: 1, satuan: 'Unit', kondisi: 'Baik', kelas_id: '', keterangan: '', tahun_perolehan: new Date().getFullYear().toString() };

export default function BukuInventarisKelas() {
  const { isViewOnly } = usePageLock('buku_inventaris_kelas');
  const { classWord } = useSchoolTerminology();
  const [isOpen, setIsOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(INIT);
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterKondisi, setFilterKondisi] = useState('all');
  const [search, setSearch] = useState('');
  const qc = useQueryClient();

  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: items = [], isLoading } = useQuery({ queryKey: ['inventoryItems'], queryFn: () => base44.entities.InventoryItem.list() });
  const { data: school } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || {}; } });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const create = useMutation({ mutationFn: d => base44.entities.InventoryItem.create(d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['inventoryItems'] }); toast.success('Item ditambahkan'); setIsOpen(false); } });
  const update = useMutation({ mutationFn: ({ id, d }) => base44.entities.InventoryItem.update(id, d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['inventoryItems'] }); toast.success('Diperbarui'); setIsOpen(false); } });

  const openAdd = () => { setEditData(null); setForm(INIT); setIsOpen(true); };
  const openEdit = (row) => { setEditData(row); setForm({ ...INIT, ...row }); setIsOpen(true); };
  const handleSubmit = (e) => { e.preventDefault(); editData ? update.mutate({ id: editData.id, d: form }) : create.mutate(form); };

  const filtered = items.filter(it => {
    const mK = filterKelas === 'all' || it.kelas_id === filterKelas;
    const mKondisi = filterKondisi === 'all' || it.kondisi === filterKondisi;
    const mS = !search || (it.nama_barang || it.nama || '').toLowerCase().includes(search.toLowerCase());
    return mK && mKondisi && mS;
  });

  const kondisiColor = { 'Baik': 'bg-green-100 text-green-700', 'Rusak Ringan': 'bg-yellow-100 text-yellow-700', 'Rusak Berat': 'bg-red-100 text-red-700' };

  const printPDF = () => {
    const rows = filtered.map((m, i) => {
      const k = classes.find(c => c.id === m.kelas_id);
      return `<tr><td>${i+1}</td><td>${m.nama_barang||m.nama||'-'}</td><td>${k?.nama_kelas||'-'}</td><td>${m.jumlah||1}</td><td>${m.satuan||'-'}</td><td>${m.kondisi||'-'}</td><td>${m.tahun_perolehan||'-'}</td><td>${m.keterangan||'-'}</td></tr>`;
    }).join('');
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Inventaris ${classWord}</title><style>${KOP_CSS}</style></head><body>
    ${buildKopSuratHTML(school)}
    <h2>BUKU DATA INVENTARIS ${classWord.toUpperCase()}</h2>
    <p class="sub">Dicetak: ${format(new Date(),'dd MMMM yyyy')}</p>
    <table><thead><tr><th>No</th><th>Nama Barang</th><th>${classWord}</th><th>Jumlah</th><th>Satuan</th><th>Kondisi</th><th>Thn Perolehan</th><th>Ket</th></tr></thead><tbody>${rows}</tbody></table>
    </body></html>`);
    w.document.close(); w.print();
  };

  const sortedClasses = [...classes].sort((a, b) => a.nama_kelas?.localeCompare(b.nama_kelas));
  const baik = items.filter(i => i.kondisi === 'Baik').length;
  const rusak = items.filter(i => i.kondisi !== 'Baik').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800">Buku Inventaris {classWord}</h1><p className="text-gray-500 text-sm">{items.length} item inventaris</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={printPDF}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
          {!isViewOnly && <Button onClick={openAdd} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="w-4 h-4 mr-2" />Tambah</Button>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-blue-50 border-blue-200"><CardContent className="p-3 text-center"><p className="text-xs text-blue-500">Total Item</p><p className="text-2xl font-bold text-blue-700">{items.length}</p></CardContent></Card>
        <Card className="bg-green-50 border-green-200"><CardContent className="p-3 text-center"><p className="text-xs text-green-500">Kondisi Baik</p><p className="text-2xl font-bold text-green-700">{baik}</p></CardContent></Card>
        <Card className="bg-red-50 border-red-200"><CardContent className="p-3 text-center"><p className="text-xs text-red-500">Perlu Perhatian</p><p className="text-2xl font-bold text-red-700">{rusak}</p></CardContent></Card>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-9" placeholder="Cari nama barang..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={filterKelas} onValueChange={setFilterKelas}>
          <SelectTrigger className="w-40"><SelectValue placeholder={`Filter ${classWord}`} /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua {classWord}</SelectItem>{sortedClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={filterKondisi} onValueChange={setFilterKondisi}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Filter Kondisi" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua Kondisi</SelectItem>{KONDISI.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <Card><CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader><TableRow className="bg-gray-50">
            <TableHead className="w-10">No</TableHead><TableHead>Nama Barang</TableHead><TableHead>{classWord}</TableHead><TableHead>Jumlah</TableHead><TableHead>Satuan</TableHead><TableHead>Kondisi</TableHead><TableHead>Thn Perolehan</TableHead><TableHead>Keterangan</TableHead><TableHead className="w-20">Aksi</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={9} className="text-center py-10">Loading...</TableCell></TableRow>
            : filtered.length === 0 ? <TableRow><TableCell colSpan={9} className="text-center py-12"><Package className="w-10 h-10 text-gray-300 mx-auto mb-2" /><p className="text-gray-400">Belum ada data inventaris</p></TableCell></TableRow>
            : filtered.map((m, i) => {
              const k = classes.find(c => c.id === m.kelas_id);
              return <TableRow key={m.id}>
                <TableCell className="text-center text-sm text-gray-500">{i+1}</TableCell>
                <TableCell className="font-medium text-sm">{m.nama_barang || m.nama || '-'}</TableCell>
                <TableCell className="text-sm">{k?.nama_kelas || '-'}</TableCell>
                <TableCell className="text-sm text-center">{m.jumlah || 1}</TableCell>
                <TableCell className="text-sm">{m.satuan || '-'}</TableCell>
                <TableCell><Badge className={kondisiColor[m.kondisi] || 'bg-gray-100 text-gray-600'}>{m.kondisi || '-'}</Badge></TableCell>
                <TableCell className="text-sm">{m.tahun_perolehan || '-'}</TableCell>
                <TableCell className="text-sm text-gray-500">{m.keterangan || '-'}</TableCell>
                {!isViewOnly && <TableCell>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(m)}><Pencil className="w-3.5 h-3.5 text-blue-600" /></Button>
                </TableCell>}
              </TableRow>;
            })}
          </TableBody>
        </Table>
      </CardContent></Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent><DialogHeader><DialogTitle>{editData ? 'Edit' : 'Tambah'} Inventaris {classWord}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div><Label>Nama Barang *</Label><Input value={form.nama_barang} onChange={e=>set('nama_barang',e.target.value)} required /></div>
            <div><Label>{classWord}</Label>
              <Select value={form.kelas_id || ''} onValueChange={v=>set('kelas_id',v)}>
                <SelectTrigger><SelectValue placeholder={`Pilih ${classWord.toLowerCase()}...`} /></SelectTrigger>
                <SelectContent><SelectItem value={null}>Tidak ada / Umum</SelectItem>{sortedClasses.map(c=><SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label>Jumlah</Label><Input type="number" value={form.jumlah} onChange={e=>set('jumlah',parseInt(e.target.value)||1)} min={1} /></div>
              <div><Label>Satuan</Label><Input value={form.satuan} onChange={e=>set('satuan',e.target.value)} /></div>
              <div><Label>Kondisi</Label>
                <Select value={form.kondisi} onValueChange={v=>set('kondisi',v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{KONDISI.map(k=><SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Tahun Perolehan</Label><Input value={form.tahun_perolehan} onChange={e=>set('tahun_perolehan',e.target.value)} placeholder="2024" /></div>
            <div><Label>Keterangan</Label><Input value={form.keterangan} onChange={e=>set('keterangan',e.target.value)} /></div>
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