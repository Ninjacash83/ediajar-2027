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

const KONDISI = ['Baik', 'Rusak Ringan', 'Rusak Berat'];
const KATEGORI = ['Tanah', 'Bangunan', 'Kendaraan', 'Peralatan', 'Perlengkapan', 'Komputer/IT', 'Olahraga', 'Laboratorium', 'Perpustakaan', 'Lainnya'];
const INIT = { nama: '', kode_barang: '', kategori: 'Peralatan', jumlah: 1, satuan: 'Unit', kondisi: 'Baik', nilai: '', tahun_perolehan: new Date().getFullYear().toString(), lokasi: '', keterangan: '' };

export default function BukuDataAset() {
  const { isViewOnly } = usePageLock('buku_data_aset');
  const [isOpen, setIsOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(INIT);
  const [search, setSearch] = useState('');
  const [filterKondisi, setFilterKondisi] = useState('all');
  const [filterKategori, setFilterKategori] = useState('all');
  const qc = useQueryClient();

  const { data: items = [], isLoading } = useQuery({ queryKey: ['facilities'], queryFn: () => base44.entities.Facility.list() });
  const { data: school } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || {}; } });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const create = useMutation({ mutationFn: d => base44.entities.Facility.create(d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['facilities'] }); toast.success('Aset ditambahkan'); setIsOpen(false); } });
  const update = useMutation({ mutationFn: ({ id, d }) => base44.entities.Facility.update(id, d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['facilities'] }); toast.success('Diperbarui'); setIsOpen(false); } });

  const openAdd = () => { setEditData(null); setForm(INIT); setIsOpen(true); };
  const openEdit = (row) => { setEditData(row); setForm({ ...INIT, ...row }); setIsOpen(true); };
  const handleSubmit = (e) => { e.preventDefault(); editData ? update.mutate({ id: editData.id, d: form }) : create.mutate(form); };

  const filtered = items.filter(m => {
    const mSearch = !search || (m.nama||m.nama_fasilitas||'').toLowerCase().includes(search.toLowerCase()) || (m.kode_barang||'').toLowerCase().includes(search.toLowerCase());
    const mKondisi = filterKondisi === 'all' || m.kondisi === filterKondisi;
    const mKat = filterKategori === 'all' || m.kategori === filterKategori;
    return mSearch && mKondisi && mKat;
  });

  const kondisiColor = { 'Baik': 'bg-green-100 text-green-700', 'Rusak Ringan': 'bg-yellow-100 text-yellow-700', 'Rusak Berat': 'bg-red-100 text-red-700' };
  const fmt = n => n ? new Intl.NumberFormat('id-ID').format(n) : '-';

  const print = () => {
    const rows = filtered.map((m, i) => `<tr><td>${i+1}</td><td>${m.kode_barang||'-'}</td><td>${m.nama||m.nama_fasilitas||'-'}</td><td>${m.kategori||'-'}</td><td>${m.jumlah||1} ${m.satuan||''}</td><td>${m.kondisi||'-'}</td><td>${m.tahun_perolehan||'-'}</td><td style="text-align:right">${fmt(m.nilai)}</td><td>${m.lokasi||'-'}</td></tr>`).join('');
    const totalNilai = filtered.reduce((s, m) => s + (parseFloat(m.nilai)||0), 0);
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Buku Data Aset</title><style>${KOP_CSS} .total{font-weight:bold;background:#e8f5e9;}</style></head><body>
    ${buildKopSuratHTML(school)}
    <h2>BUKU DATA ASET / BMN</h2>
    <p class="sub">Dicetak: ${format(new Date(),'dd MMMM yyyy')}</p>
    <table><thead><tr><th>No</th><th>Kode</th><th>Nama Aset</th><th>Kategori</th><th>Jumlah</th><th>Kondisi</th><th>Thn</th><th>Nilai (Rp)</th><th>Lokasi</th></tr></thead>
    <tbody>${rows}<tr class="total"><td colspan="7">TOTAL NILAI ASET</td><td style="text-align:right">${fmt(totalNilai)}</td><td></td></tr></tbody></table>
    </body></html>`);
    w.document.close(); w.print();
  };

  const totalNilai = filtered.reduce((s, m) => s + (parseFloat(m.nilai)||0), 0);
  const baik = items.filter(i => i.kondisi === 'Baik').length;
  const rusak = items.filter(i => i.kondisi !== 'Baik').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800">Buku Data Aset / BMN</h1><p className="text-gray-500 text-sm">{items.length} item aset</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={print}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
          {!isViewOnly && <Button onClick={openAdd} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="w-4 h-4 mr-2" />Tambah Aset</Button>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-blue-50 border-blue-200"><CardContent className="p-4"><p className="text-xs text-blue-500">Total Nilai Aset</p><p className="text-lg font-bold text-blue-700">Rp {fmt(totalNilai)}</p></CardContent></Card>
        <Card className="bg-green-50 border-green-200"><CardContent className="p-4"><p className="text-xs text-green-500">Kondisi Baik</p><p className="text-2xl font-bold text-green-700">{baik}</p></CardContent></Card>
        <Card className="bg-red-50 border-red-200"><CardContent className="p-4"><p className="text-xs text-red-500">Perlu Perhatian</p><p className="text-2xl font-bold text-red-700">{rusak}</p></CardContent></Card>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-9" placeholder="Cari nama atau kode aset..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <Select value={filterKategori} onValueChange={setFilterKategori}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Kategori" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua Kategori</SelectItem>{KATEGORI.map(k=><SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={filterKondisi} onValueChange={setFilterKondisi}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Kondisi" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua Kondisi</SelectItem>{KONDISI.map(k=><SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <Card><CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader><TableRow className="bg-gray-50">
            <TableHead className="w-10">No</TableHead><TableHead>Kode</TableHead><TableHead>Nama Aset</TableHead><TableHead>Kategori</TableHead><TableHead>Jumlah</TableHead><TableHead>Kondisi</TableHead><TableHead>Thn Perolehan</TableHead><TableHead className="text-right">Nilai (Rp)</TableHead><TableHead>Lokasi</TableHead><TableHead className="w-20">Aksi</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={10} className="text-center py-10">Loading...</TableCell></TableRow>
            : filtered.length === 0 ? <TableRow><TableCell colSpan={10} className="text-center py-12"><Package className="w-10 h-10 text-gray-300 mx-auto mb-2" /><p className="text-gray-400">Belum ada data aset</p></TableCell></TableRow>
            : filtered.map((m, i) => (
              <TableRow key={m.id}>
                <TableCell className="text-center text-sm text-gray-500">{i+1}</TableCell>
                <TableCell className="text-xs">{m.kode_barang||'-'}</TableCell>
                <TableCell className="font-medium text-sm">{m.nama || m.nama_fasilitas || '-'}</TableCell>
                <TableCell><Badge className="bg-blue-100 text-blue-700 text-xs">{m.kategori||'-'}</Badge></TableCell>
                <TableCell className="text-sm">{m.jumlah||1} {m.satuan||''}</TableCell>
                <TableCell><Badge className={kondisiColor[m.kondisi]||'bg-gray-100'}>{m.kondisi||'-'}</Badge></TableCell>
                <TableCell className="text-sm">{m.tahun_perolehan||'-'}</TableCell>
                <TableCell className="text-right text-sm font-medium">{fmt(m.nilai)}</TableCell>
                <TableCell className="text-sm">{m.lokasi||'-'}</TableCell>
                {!isViewOnly && <TableCell>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(m)}><Pencil className="w-3.5 h-3.5 text-blue-600" /></Button>
                </TableCell>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editData ? 'Edit' : 'Tambah'} Data Aset</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Nama Aset *</Label><Input value={form.nama} onChange={e=>set('nama',e.target.value)} required /></div>
              <div><Label>Kode Barang</Label><Input value={form.kode_barang} onChange={e=>set('kode_barang',e.target.value)} /></div>
            </div>
            <div><Label>Kategori</Label>
              <Select value={form.kategori} onValueChange={v=>set('kategori',v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{KATEGORI.map(k=><SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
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
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Nilai (Rp)</Label><Input type="number" value={form.nilai} onChange={e=>set('nilai',e.target.value)} min={0} /></div>
              <div><Label>Tahun Perolehan</Label><Input value={form.tahun_perolehan} onChange={e=>set('tahun_perolehan',e.target.value)} /></div>
            </div>
            <div><Label>Lokasi</Label><Input value={form.lokasi} onChange={e=>set('lokasi',e.target.value)} placeholder="mis. Ruang Kelas, Lab, Gudang..." /></div>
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