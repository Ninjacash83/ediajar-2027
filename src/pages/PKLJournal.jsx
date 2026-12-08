import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/ui/PageHeader';
import { Plus, Pencil, Trash2, Calendar, Clock, Printer } from 'lucide-react';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';

export default function PKLJournal() {
  const { canEdit, canDelete } = usePageLock('pkl_journal');
  const [data, setData] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ placement_id: '', siswa_nama: '', tanggal: '', kegiatan: '', jam_mulai: '', jam_selesai: '', keterangan: '' });
  const [schoolProfile, setSchoolProfile] = useState(null);

  useEffect(() => { loadData(); loadPlacements(); loadProfile(); }, []);
  const loadProfile = async () => {
    const profiles = await base44.entities.SchoolProfile.list();
    if (profiles[0]) setSchoolProfile(profiles[0]);
  };
  const loadData = async () => { const d = await base44.entities.PKLJournal.list('-tanggal'); setData(d); };
  const loadPlacements = async () => { const p = await base44.entities.PKLPlacement.list(); setPlacements(p); };

  const openForm = (item = null) => {
    if (item) {
      setEditId(item.id);
      setForm({ placement_id: item.placement_id, siswa_nama: item.siswa_nama, tanggal: item.tanggal || '', kegiatan: item.kegiatan, jam_mulai: item.jam_mulai || '', jam_selesai: item.jam_selesai || '', keterangan: item.keterangan || '' });
    } else {
      setEditId(null);
      setForm({ placement_id: '', siswa_nama: '', tanggal: new Date().toISOString().split('T')[0], kegiatan: '', jam_mulai: '', jam_selesai: '', keterangan: '' });
    }
    setOpen(true);
  };

  const handlePlacementSelect = (id) => {
    const p = placements.find(pl => pl.id === id);
    setForm({ ...form, placement_id: id, siswa_nama: p?.siswa_nama || '' });
  };

  const handleSave = async () => {
    if (!form.placement_id || !form.tanggal || !form.kegiatan) return;
    editId ? await base44.entities.PKLJournal.update(editId, form) : await base44.entities.PKLJournal.create(form);
    setOpen(false); loadData();
  };

  const handlePrint = () => {
    const headers = ['No', 'Siswa', 'Mitra', 'Tanggal', 'Jam Mulai', 'Jam Selesai', 'Kegiatan', 'Keterangan'];
    const rows = data.map((b, i) => {
      const p = placements.find(pl => pl.id === b.placement_id);
      return [
        i + 1,
        b.siswa_nama || '-',
        p?.mitra_nama || '-',
        b.tanggal || '-',
        b.jam_mulai || '-',
        b.jam_selesai || '-',
        b.kegiatan || '-',
        b.keterangan || '-',
      ];
    });
    exportTableToPDF('Laporan Jurnal PKL', headers, rows, '', '', schoolProfile);
  };

  const handleDelete = async () => {
    await base44.entities.PKLJournal.delete(deleteId);
    setDeleteId(null); loadData();
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Jurnal PKL" description="Catatan kegiatan harian siswa selama PKL" actions={<div className="flex gap-2"><Button onClick={handlePrint} variant="outline" size="sm"><Printer className="w-4 h-4 mr-1" /> Cetak PDF</Button>{canEdit && <Button onClick={() => openForm()} size="sm"><Plus className="w-4 h-4 mr-1" /> Tambah Jurnal</Button>}</div>} />

      <div className="space-y-2">
        {data.map(item => (
          <Card key={item.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{item.siswa_nama}</span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" />{item.tanggal}</span>
                  </div>
                  <p className="text-sm">{item.kegiatan}</p>
                  {(item.jam_mulai || item.jam_selesai) && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="w-3 h-3" />{item.jam_mulai || '--'} – {item.jam_selesai || '--'}</div>
                  )}
                  {item.keterangan && <p className="text-xs text-muted-foreground italic">{item.keterangan}</p>}
                </div>
                <div className="flex gap-1 ml-2">
                  {canEdit && <Button variant="ghost" size="sm" onClick={() => openForm(item)}><Pencil className="w-3 h-3" /></Button>}
                  {canDelete && <Button variant="ghost" size="sm" className="text-red-500" onClick={() => setDeleteId(item.id)}><Trash2 className="w-3 h-3" /></Button>}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {data.length === 0 && <p className="text-muted-foreground text-center py-8">Belum ada jurnal PKL</p>}
      </div>

      <DeleteConfirmDialog open={!!deleteId} onOpenChange={v => { if (!v) setDeleteId(null); }} onConfirm={handleDelete} title="Hapus Jurnal PKL" description="Jurnal yang dihapus tidak dapat dikembalikan. Lanjutkan?" />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? 'Edit' : 'Tambah'} Jurnal PKL</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Siswa / Penempatan</Label>
              <Select value={form.placement_id} onValueChange={handlePlacementSelect}>
                <SelectTrigger><SelectValue placeholder="Pilih penempatan PKL..." /></SelectTrigger>
                <SelectContent>
                  {placements.map(p => <SelectItem key={p.id} value={p.id}>{p.siswa_nama} — {p.mitra_nama}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label>Tanggal</Label><Input type="date" value={form.tanggal} onChange={e => setForm({ ...form, tanggal: e.target.value })} /></div>
              <div><Label>Jam Mulai</Label><Input type="time" value={form.jam_mulai} onChange={e => setForm({ ...form, jam_mulai: e.target.value })} /></div>
              <div><Label>Jam Selesai</Label><Input type="time" value={form.jam_selesai} onChange={e => setForm({ ...form, jam_selesai: e.target.value })} /></div>
            </div>
            <div><Label>Kegiatan</Label><Input value={form.kegiatan} onChange={e => setForm({ ...form, kegiatan: e.target.value })} placeholder="Deskripsi kegiatan hari ini" /></div>
            <div><Label>Keterangan</Label><Input value={form.keterangan} onChange={e => setForm({ ...form, keterangan: e.target.value })} placeholder="Keterangan tambahan (opsional)" /></div>
          </div>
          <DialogFooter><Button onClick={handleSave}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}