import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Printer, Archive, Edit, Trash2, CheckCircle2, Clock, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import ImportIjazahDialog from '@/components/ijazah/ImportIjazahDialog';

export default function ArsipIjazah() {
  const { canCreate, canEdit, canDelete } = usePageLock('arsip_ijazah');
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterTahun, setFilterTahun] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nama_siswa: '', nis: '', nisn: '', nomor_ijazah: '', nomor_shun: '', tahun_lulus: '', tanggal_terbit: '', nilai_rata_rata: '', status_pengambilan: 'Belum Diambil', tanggal_pengambilan: '', yang_mengambil: '', scan_url: '', keterangan: '' });

  const { data: arsip = [], isLoading } = useQuery({ queryKey: ['ijazahArchive'], queryFn: () => base44.entities.IjazahArchive.list('-tahun_lulus', 500) });
  const { data: schoolProfile } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; } });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const tahunList = [...new Set(arsip.map(a => a.tahun_lulus).filter(Boolean))].sort().reverse();

  const filtered = arsip.filter(a => {
    const ms = (a.nama_siswa || '').toLowerCase().includes(search.toLowerCase()) || (a.nis || '').includes(search) || (a.nomor_ijazah || '').includes(search);
    const mst = filterStatus === 'all' || a.status_pengambilan === filterStatus;
    const mt = filterTahun === 'all' || a.tahun_lulus === filterTahun;
    return ms && mst && mt;
  });

  const openAdd = () => { setForm({ nama_siswa: '', nis: '', nisn: '', nomor_ijazah: '', nomor_shun: '', tahun_lulus: new Date().getFullYear().toString(), tanggal_terbit: '', nilai_rata_rata: '', status_pengambilan: 'Belum Diambil', tanggal_pengambilan: '', yang_mengambil: '', scan_url: '', keterangan: '' }); setEditing(null); setShowForm(true); };
  const openEdit = (a) => { setForm({ ...a }); setEditing(a); setShowForm(true); };

  const saveMutation = useMutation({
    mutationFn: async (data) => editing ? base44.entities.IjazahArchive.update(editing.id, data) : base44.entities.IjazahArchive.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['ijazahArchive'] }); setShowForm(false); }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.IjazahArchive.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ijazahArchive'] })
  });

  const handlePrint = () => {
    const headers = ['No', 'Nama Siswa', 'NIS', 'NISN', 'No. Ijazah', 'Tahun Lulus', 'Nilai Rata-rata', 'Status', 'Tgl Ambil', 'Yang Mengambil'];
    const rows = filtered.map((a, i) => [
      i + 1, a.nama_siswa || '-', a.nis || '-', a.nisn || '-', a.nomor_ijazah || '-',
      a.tahun_lulus || '-', a.nilai_rata_rata || '-', a.status_pengambilan || '-',
      a.tanggal_pengambilan ? format(new Date(a.tanggal_pengambilan), 'dd/MM/yyyy') : '-',
      a.yang_mengambil || '-'
    ]);
    exportTableToPDF('Arsip Ijazah Siswa', headers, rows, '', '', schoolProfile);
  };

  const belumDiambil = arsip.filter(a => a.status_pengambilan === 'Belum Diambil').length;
  const sudahDiambil = arsip.filter(a => a.status_pengambilan === 'Sudah Diambil').length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><Archive className="w-6 h-6 text-red-600" />Arsip Ijazah</h1>
          <p className="text-gray-500 text-sm mt-1">Manajemen arsip dan pengambilan ijazah siswa</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
          {canCreate && <Button variant="outline" onClick={() => setShowImport(true)} className="border-green-600 text-green-700 hover:bg-green-50"><Upload className="w-4 h-4 mr-2" />Import Excel</Button>}
          {canCreate && <Button onClick={openAdd} className="bg-red-600 hover:bg-red-700"><Plus className="w-4 h-4 mr-2" />Tambah Arsip</Button>}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Arsip', value: arsip.length, color: 'bg-blue-50 text-blue-700', icon: <Archive className="w-5 h-5" /> },
          { label: 'Belum Diambil', value: belumDiambil, color: 'bg-yellow-50 text-yellow-700', icon: <Clock className="w-5 h-5" /> },
          { label: 'Sudah Diambil', value: sudahDiambil, color: 'bg-green-50 text-green-700', icon: <CheckCircle2 className="w-5 h-5" /> },
          { label: 'Tahun Tercatat', value: tahunList.length, color: 'bg-purple-50 text-purple-700', icon: <Archive className="w-5 h-5" /> },
        ].map(s => (
          <div key={s.label} className={`rounded-xl p-4 flex items-center gap-3 ${s.color}`}>
            {s.icon}
            <div><p className="text-2xl font-bold">{s.value}</p><p className="text-xs font-medium">{s.label}</p></div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><Input className="pl-9" placeholder="Cari nama, NIS, no. ijazah..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        <Select value={filterTahun} onValueChange={setFilterTahun}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Semua Tahun" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua Tahun</SelectItem>{tahunList.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-44"><SelectValue placeholder="Semua Status" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua Status</SelectItem><SelectItem value="Belum Diambil">Belum Diambil</SelectItem><SelectItem value="Sudah Diambil">Sudah Diambil</SelectItem></SelectContent>
        </Select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>{['No', 'Nama Siswa', 'NIS', 'No. Ijazah', 'Tahun Lulus', 'Nilai Rata-rata', 'Status', 'Yang Mengambil', 'Tgl Ambil', 'Aksi'].map(h => <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600 text-xs">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? <tr><td colSpan={10} className="text-center py-10 text-gray-400">Memuat...</td></tr>
              : filtered.length === 0 ? <tr><td colSpan={10} className="text-center py-10 text-gray-400">Belum ada data arsip ijazah</td></tr>
              : filtered.map((a, i) => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                  <td className="px-4 py-3 font-semibold">{a.nama_siswa}</td>
                  <td className="px-4 py-3 font-mono text-xs">{a.nis || '-'}</td>
                  <td className="px-4 py-3 font-mono text-xs">{a.nomor_ijazah}</td>
                  <td className="px-4 py-3 text-center"><Badge variant="outline">{a.tahun_lulus}</Badge></td>
                  <td className="px-4 py-3 text-center">{a.nilai_rata_rata || '-'}</td>
                  <td className="px-4 py-3">
                    <Badge className={a.status_pengambilan === 'Sudah Diambil' ? 'bg-green-100 text-green-700 text-xs' : 'bg-yellow-100 text-yellow-700 text-xs'}>
                      {a.status_pengambilan}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs">{a.yang_mengambil || '-'}</td>
                  <td className="px-4 py-3 text-xs">{a.tanggal_pengambilan ? format(new Date(a.tanggal_pengambilan), 'dd/MM/yyyy') : '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {canEdit && <Button size="sm" variant="ghost" onClick={() => openEdit(a)}><Edit className="w-3.5 h-3.5" /></Button>}
                      {canDelete && <Button size="sm" variant="ghost" className="text-red-500" onClick={() => { if (confirm('Hapus arsip ijazah ini?')) deleteMutation.mutate(a.id); }}><Trash2 className="w-3.5 h-3.5" /></Button>}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-gray-500">Total: {filtered.length} arsip</p>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit Arsip Ijazah' : 'Tambah Arsip Ijazah'}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="col-span-2"><Label className="text-xs mb-1 block">Nama Siswa</Label><Input value={form.nama_siswa} onChange={e => set('nama_siswa', e.target.value)} /></div>
            {[['nis', 'NIS'], ['nisn', 'NISN'], ['nomor_ijazah', 'Nomor Ijazah'], ['nomor_shun', 'Nomor SHUN / SKL'], ['tahun_lulus', 'Tahun Lulus']].map(([k, lbl]) => (
              <div key={k}><Label className="text-xs mb-1 block">{lbl}</Label><Input value={form[k] || ''} onChange={e => set(k, e.target.value)} /></div>
            ))}
            <div><Label className="text-xs mb-1 block">Tanggal Terbit</Label><Input type="date" value={form.tanggal_terbit || ''} onChange={e => set('tanggal_terbit', e.target.value)} /></div>
            <div><Label className="text-xs mb-1 block">Nilai Rata-rata</Label><Input type="number" step="0.01" value={form.nilai_rata_rata || ''} onChange={e => set('nilai_rata_rata', e.target.value)} /></div>
            <div><Label className="text-xs mb-1 block">Status Pengambilan</Label>
              <Select value={form.status_pengambilan} onValueChange={v => set('status_pengambilan', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Belum Diambil">Belum Diambil</SelectItem><SelectItem value="Sudah Diambil">Sudah Diambil</SelectItem></SelectContent>
              </Select>
            </div>
            {form.status_pengambilan === 'Sudah Diambil' && <>
              <div><Label className="text-xs mb-1 block">Tanggal Pengambilan</Label><Input type="date" value={form.tanggal_pengambilan || ''} onChange={e => set('tanggal_pengambilan', e.target.value)} /></div>
              <div><Label className="text-xs mb-1 block">Yang Mengambil</Label><Input value={form.yang_mengambil || ''} onChange={e => set('yang_mengambil', e.target.value)} /></div>
            </>}
            <div className="col-span-2"><Label className="text-xs mb-1 block">URL Scan Ijazah (opsional)</Label><Input placeholder="https://..." value={form.scan_url || ''} onChange={e => set('scan_url', e.target.value)} /></div>
            <div className="col-span-2"><Label className="text-xs mb-1 block">Keterangan</Label><Input value={form.keterangan || ''} onChange={e => set('keterangan', e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
            <Button onClick={() => saveMutation.mutate(form)} className="bg-red-600 hover:bg-red-700">Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ImportIjazahDialog open={showImport} onOpenChange={setShowImport} />
    </div>
  );
}