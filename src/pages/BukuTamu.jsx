import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Printer, Users, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function BukuTamu() {
  const { canCreate, canEdit, canDelete } = usePageLock('buku_tamu');
  const { schoolWord } = useSchoolTerminology();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ tanggal: format(new Date(), 'yyyy-MM-dd'), jam_datang: '', jam_keluar: '', nama_tamu: '', instansi: '', keperluan: '', yang_dituju: '', nomor_hp: '', keterangan: '' });

  const { data: guests = [], isLoading } = useQuery({ queryKey: ['guestBook'], queryFn: () => base44.entities.GuestBook.list('-tanggal', 200) });
  const { data: schoolProfile } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; } });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const filtered = guests.filter(g => {
    const ms = (g.nama_tamu || '').toLowerCase().includes(search.toLowerCase()) || (g.instansi || '').toLowerCase().includes(search.toLowerCase());
    const md = !filterDate || g.tanggal === filterDate;
    return ms && md;
  });

  const openAdd = () => { setForm({ tanggal: format(new Date(), 'yyyy-MM-dd'), jam_datang: '', jam_keluar: '', nama_tamu: '', instansi: '', keperluan: '', yang_dituju: '', nomor_hp: '', keterangan: '' }); setEditing(null); setShowForm(true); };
  const openEdit = (g) => { setForm({ ...g }); setEditing(g); setShowForm(true); };

  const saveMutation = useMutation({
    mutationFn: async (data) => editing ? base44.entities.GuestBook.update(editing.id, data) : base44.entities.GuestBook.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['guestBook'] }); setShowForm(false); }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.GuestBook.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guestBook'] })
  });

  const handlePrint = () => {
    const headers = ['No', 'Tanggal', 'Jam Datang', 'Jam Keluar', 'Nama Tamu', 'Instansi', 'Keperluan', 'Yang Dituju', 'No. HP'];
    const rows = filtered.map((g, i) => [
      i + 1,
      g.tanggal ? format(new Date(g.tanggal), 'dd/MM/yyyy') : '-',
      g.jam_datang || '-', g.jam_keluar || '-', g.nama_tamu || '-',
      g.instansi || '-', g.keperluan || '-', g.yang_dituju || '-', g.nomor_hp || '-'
    ]);
    exportTableToPDF('Buku Tamu', headers, rows, '', '', schoolProfile);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><Users className="w-6 h-6 text-orange-600" />Buku Tamu</h1>
          <p className="text-gray-500 text-sm mt-1">Catatan kunjungan tamu ke sekolah</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
          {canCreate && <Button onClick={openAdd} className="bg-orange-600 hover:bg-orange-700"><Plus className="w-4 h-4 mr-2" />Catat Tamu</Button>}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><Input className="pl-9" placeholder="Cari nama tamu atau instansi..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        <Input type="date" className="w-44" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
        {filterDate && <Button variant="ghost" size="sm" onClick={() => setFilterDate('')}>Reset</Button>}
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>{['No', 'Tanggal', 'Jam Datang', 'Jam Keluar', 'Nama Tamu', 'Instansi', 'Keperluan', 'Yang Dituju', 'No. HP', 'Aksi'].map(h => <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600 text-xs">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? <tr><td colSpan={10} className="text-center py-10 text-gray-400">Memuat...</td></tr>
              : filtered.length === 0 ? <tr><td colSpan={10} className="text-center py-10 text-gray-400">Belum ada data tamu</td></tr>
              : filtered.map((g, i) => (
                <tr key={g.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                  <td className="px-4 py-3 text-sm">{g.tanggal ? format(new Date(g.tanggal), 'dd/MM/yyyy') : '-'}</td>
                  <td className="px-4 py-3 text-sm">{g.jam_datang || '-'}</td>
                  <td className="px-4 py-3 text-sm">{g.jam_keluar || <Badge variant="outline" className="text-xs text-orange-600">Masih di sini</Badge>}</td>
                  <td className="px-4 py-3 font-semibold">{g.nama_tamu}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">{g.instansi || '-'}</td>
                  <td className="px-4 py-3 text-xs">{g.keperluan}</td>
                  <td className="px-4 py-3 text-xs">{g.yang_dituju || '-'}</td>
                  <td className="px-4 py-3 text-xs">{g.nomor_hp || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {canEdit && <Button size="sm" variant="ghost" onClick={() => openEdit(g)}><Edit className="w-3.5 h-3.5" /></Button>}
                      {canDelete && <Button size="sm" variant="ghost" className="text-red-500" onClick={() => { if (confirm('Hapus data tamu ini?')) deleteMutation.mutate(g.id); }}><Trash2 className="w-3.5 h-3.5" /></Button>}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-gray-500">Total: {filtered.length} kunjungan</p>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit Data Tamu' : 'Catat Tamu Baru'}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div><Label className="text-xs mb-1 block">Tanggal</Label><Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-2 col-span-2 sm:col-span-1">
              <div><Label className="text-xs mb-1 block">Jam Datang</Label><Input placeholder="08.00" value={form.jam_datang} onChange={e => set('jam_datang', e.target.value)} /></div>
              <div><Label className="text-xs mb-1 block">Jam Keluar</Label><Input placeholder="09.00" value={form.jam_keluar} onChange={e => set('jam_keluar', e.target.value)} /></div>
            </div>
            <div className="col-span-2"><Label className="text-xs mb-1 block">Nama Tamu</Label><Input value={form.nama_tamu} onChange={e => set('nama_tamu', e.target.value)} /></div>
            <div className="col-span-2"><Label className="text-xs mb-1 block">Instansi / Asal</Label><Input value={form.instansi} onChange={e => set('instansi', e.target.value)} /></div>
            <div className="col-span-2"><Label className="text-xs mb-1 block">Keperluan</Label><Input value={form.keperluan} onChange={e => set('keperluan', e.target.value)} /></div>
            <div><Label className="text-xs mb-1 block">Yang Dituju</Label><Input value={form.yang_dituju} onChange={e => set('yang_dituju', e.target.value)} /></div>
            <div><Label className="text-xs mb-1 block">Nomor HP</Label><Input value={form.nomor_hp} onChange={e => set('nomor_hp', e.target.value)} /></div>
            <div className="col-span-2"><Label className="text-xs mb-1 block">Keterangan</Label><Textarea rows={2} value={form.keterangan} onChange={e => set('keterangan', e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
            <Button onClick={() => saveMutation.mutate(form)} className="bg-orange-600 hover:bg-orange-700">Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}