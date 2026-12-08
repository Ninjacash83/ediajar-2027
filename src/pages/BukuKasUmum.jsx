import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer, TrendingUp, TrendingDown, Wallet, Search } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const today = format(new Date(), 'yyyy-MM-dd');
const INIT_IN = { tanggal: today, sumber: '', keterangan: '', jumlah: '' };
const INIT_OUT = { tanggal: today, kategori: '', keterangan: '', jumlah: '' };

export default function BukuKasUmum() {
  const { isViewOnly } = usePageLock('buku_kas_umum');
  const { schoolWord } = useSchoolType();
  const [isOpen, setIsOpen] = useState(false);
  const [jenisForm, setJenisForm] = useState('masuk');
  const [formIn, setFormIn] = useState(INIT_IN);
  const [formOut, setFormOut] = useState(INIT_OUT);
  const [search, setSearch] = useState('');
  const [filterBulan, setFilterBulan] = useState(format(new Date(), 'yyyy-MM'));
  const qc = useQueryClient();

  const { data: incomes = [], isLoading: li } = useQuery({ queryKey: ['income'], queryFn: () => base44.entities.Income.list('-tanggal') });
  const { data: expenses = [], isLoading: le } = useQuery({ queryKey: ['expenses'], queryFn: () => base44.entities.Expense.list('-tanggal') });
  const { data: school } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || {}; } });

  const createIncome = useMutation({ mutationFn: d => base44.entities.Income.create(d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['income'] }); toast.success('Pemasukan dicatat'); setIsOpen(false); } });
  const createExpense = useMutation({ mutationFn: d => base44.entities.Expense.create(d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['expenses'] }); toast.success('Pengeluaran dicatat'); setIsOpen(false); } });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (jenisForm === 'masuk') createIncome.mutate({ ...formIn, jumlah: parseFloat(formIn.jumlah) || 0 });
    else createExpense.mutate({ ...formOut, jumlah: parseFloat(formOut.jumlah) || 0 });
  };

  const openAdd = (jenis) => { setJenisForm(jenis); setIsOpen(true); };

  // Combine & sort
  const allItems = [
    ...incomes.map(i => ({ ...i, jenis: 'Masuk', label: i.sumber || i.keterangan || '-' })),
    ...expenses.map(e => ({ ...e, jenis: 'Keluar', label: e.kategori || e.keterangan || '-' })),
  ].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

  const filteredItems = allItems.filter(m => {
    const mBulan = !filterBulan || m.tanggal?.startsWith(filterBulan);
    const mSearch = !search || m.label?.toLowerCase().includes(search.toLowerCase()) || m.keterangan?.toLowerCase().includes(search.toLowerCase());
    return mBulan && mSearch;
  });

  const totalMasuk = filteredItems.filter(i => i.jenis === 'Masuk').reduce((s, i) => s + (i.jumlah || 0), 0);
  const totalKeluar = filteredItems.filter(i => i.jenis === 'Keluar').reduce((s, i) => s + (i.jumlah || 0), 0);
  const saldo = totalMasuk - totalKeluar;

  const fmt = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0);

  // Running saldo calculation (sorted ascending for saldo calculation)
  const sortedAsc = [...filteredItems].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));
  let running = 0;
  const withSaldo = sortedAsc.map(m => { running += m.jenis === 'Masuk' ? (m.jumlah||0) : -(m.jumlah||0); return { ...m, saldo_berjalan: running }; });
  const displayItems = [...withSaldo].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

  const print = () => {
    const rows = [...withSaldo].map((m, i) => `<tr><td>${i+1}</td><td>${m.tanggal ? format(new Date(m.tanggal),'dd/MM/yyyy') : '-'}</td><td>${m.label||'-'}</td><td>${m.keterangan||'-'}</td><td style="text-align:right">${m.jenis==='Masuk' ? fmt(m.jumlah) : '-'}</td><td style="text-align:right">${m.jenis==='Keluar' ? fmt(m.jumlah) : '-'}</td><td style="text-align:right">${fmt(m.saldo_berjalan)}</td></tr>`).join('');
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Buku Kas Umum</title><style>body{font-family:Arial;font-size:11px;margin:20px}h2,h3,p{text-align:center;margin:2px}table{width:100%;border-collapse:collapse;margin-top:15px}th,td{border:1px solid #333;padding:5px;text-align:left}th{background:#f0f0f0}.total{font-weight:bold;background:#e8f5e9}</style></head><body>
    <h3>${school?.nama_sekolah||'SEKOLAH'}</h3><p>${school?.alamat||''}</p><br/><h2>BUKU KAS UMUM / KEUANGAN ${schoolWord.toUpperCase()}</h2><p>Periode: ${filterBulan||'Semua'}</p>
    <table><thead><tr><th>No</th><th>Tanggal</th><th>Uraian</th><th>Keterangan</th><th>Debit (Masuk)</th><th>Kredit (Keluar)</th><th>Saldo</th></tr></thead><tbody>${rows}
    <tr class="total"><td colspan="4" style="text-align:right">TOTAL</td><td style="text-align:right">${fmt(totalMasuk)}</td><td style="text-align:right">${fmt(totalKeluar)}</td><td style="text-align:right">${fmt(saldo)}</td></tr>
    </tbody></table></body></html>`);
    w.document.close(); w.print();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800">Buku Kas Umum / Keuangan {schoolWord}</h1><p className="text-gray-500 text-sm">Rekap pemasukan dan pengeluaran</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={print}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
          {!isViewOnly && <Button onClick={() => openAdd('masuk')} className="bg-green-600 hover:bg-green-700"><Plus className="w-4 h-4 mr-1" />Masuk</Button>}
          {!isViewOnly && <Button onClick={() => openAdd('keluar')} className="bg-red-600 hover:bg-red-700"><Plus className="w-4 h-4 mr-1" />Keluar</Button>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-green-50 border-green-200"><CardContent className="p-4 flex items-center gap-3"><TrendingUp className="w-8 h-8 text-green-600 shrink-0" /><div><p className="text-xs text-green-500">Total Pemasukan</p><p className="text-lg font-bold text-green-700">{fmt(totalMasuk)}</p></div></CardContent></Card>
        <Card className="bg-red-50 border-red-200"><CardContent className="p-4 flex items-center gap-3"><TrendingDown className="w-8 h-8 text-red-600 shrink-0" /><div><p className="text-xs text-red-500">Total Pengeluaran</p><p className="text-lg font-bold text-red-700">{fmt(totalKeluar)}</p></div></CardContent></Card>
        <Card className={`${saldo >= 0 ? 'bg-blue-50 border-blue-200' : 'bg-orange-50 border-orange-200'}`}><CardContent className="p-4 flex items-center gap-3"><Wallet className={`w-8 h-8 shrink-0 ${saldo >= 0 ? 'text-blue-600' : 'text-orange-600'}`} /><div><p className={`text-xs ${saldo >= 0 ? 'text-blue-500' : 'text-orange-500'}`}>Saldo</p><p className={`text-lg font-bold ${saldo >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>{fmt(saldo)}</p></div></CardContent></Card>
      </div>

      <div className="flex gap-3 flex-wrap">
        <Input type="month" value={filterBulan} onChange={e=>setFilterBulan(e.target.value)} className="w-40" />
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-9" placeholder="Cari uraian..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
      </div>

      <Card><CardContent className="p-0 overflow-x-auto">
        <Table>
          <TableHeader><TableRow className="bg-gray-50">
            <TableHead className="w-10">No</TableHead><TableHead>Tanggal</TableHead><TableHead>Uraian</TableHead><TableHead>Keterangan</TableHead><TableHead>Jenis</TableHead><TableHead className="text-right">Jumlah (Rp)</TableHead><TableHead className="text-right">Saldo (Rp)</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {(li||le) ? <TableRow><TableCell colSpan={8} className="text-center py-10">Loading...</TableCell></TableRow>
            : displayItems.length === 0 ? <TableRow><TableCell colSpan={8} className="text-center py-12"><Wallet className="w-10 h-10 text-gray-300 mx-auto mb-2" /><p className="text-gray-400">Belum ada transaksi</p></TableCell></TableRow>
            : displayItems.map((m, i) => (
              <TableRow key={`${m.jenis}-${m.id}`} className={m.jenis === 'Masuk' ? 'bg-green-50/30' : 'bg-red-50/30'}>
                <TableCell className="text-center text-sm text-gray-500">{i+1}</TableCell>
                <TableCell className="text-sm">{m.tanggal ? format(new Date(m.tanggal),'dd/MM/yyyy') : '-'}</TableCell>
                <TableCell className="font-medium text-sm">{m.label}</TableCell>
                <TableCell className="text-sm text-gray-500">{m.keterangan||'-'}</TableCell>
                <TableCell><Badge className={m.jenis==='Masuk' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>{m.jenis}</Badge></TableCell>
                <TableCell className={`text-right font-medium text-sm ${m.jenis==='Masuk'?'text-green-700':'text-red-700'}`}>{fmt(m.jumlah)}</TableCell>
                <TableCell className={`text-right font-medium text-sm ${m.saldo_berjalan>=0?'text-blue-700':'text-orange-700'}`}>{fmt(m.saldo_berjalan)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent><DialogHeader><DialogTitle>Tambah {jenisForm === 'masuk' ? 'Pemasukan' : 'Pengeluaran'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            {jenisForm === 'masuk' ? <>
              <div><Label>Tanggal *</Label><Input type="date" value={formIn.tanggal} onChange={e=>setFormIn(f=>({...f,tanggal:e.target.value}))} required /></div>
              <div><Label>Sumber / Uraian *</Label><Input value={formIn.sumber} onChange={e=>setFormIn(f=>({...f,sumber:e.target.value}))} required /></div>
              <div><Label>Keterangan</Label><Input value={formIn.keterangan} onChange={e=>setFormIn(f=>({...f,keterangan:e.target.value}))} /></div>
              <div><Label>Jumlah (Rp) *</Label><Input type="number" value={formIn.jumlah} onChange={e=>setFormIn(f=>({...f,jumlah:e.target.value}))} min={0} required /></div>
            </> : <>
              <div><Label>Tanggal *</Label><Input type="date" value={formOut.tanggal} onChange={e=>setFormOut(f=>({...f,tanggal:e.target.value}))} required /></div>
              <div><Label>Kategori / Uraian *</Label><Input value={formOut.kategori} onChange={e=>setFormOut(f=>({...f,kategori:e.target.value}))} required /></div>
              <div><Label>Keterangan</Label><Input value={formOut.keterangan} onChange={e=>setFormOut(f=>({...f,keterangan:e.target.value}))} /></div>
              <div><Label>Jumlah (Rp) *</Label><Input type="number" value={formOut.jumlah} onChange={e=>setFormOut(f=>({...f,jumlah:e.target.value}))} min={0} required /></div>
            </>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={()=>setIsOpen(false)}>Batal</Button>
              <Button type="submit" className={jenisForm==='masuk'?'bg-green-600 hover:bg-green-700':'bg-red-600 hover:bg-red-700'}>Simpan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}