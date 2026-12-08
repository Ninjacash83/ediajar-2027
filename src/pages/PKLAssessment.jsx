import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/ui/PageHeader';
import { Plus, Pencil, Trash2, TrendingUp, Printer } from 'lucide-react';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';

const nilaiConfig = [
  { min: 85, color: 'bg-green-100 text-green-700', label: 'Sangat Baik' },
  { min: 70, color: 'bg-blue-100 text-blue-700', label: 'Baik' },
  { min: 55, color: 'bg-amber-100 text-amber-700', label: 'Cukup' },
  { min: 0, color: 'bg-red-100 text-red-700', label: 'Kurang' },
];

const getNilaiColor = (nilai) => (nilaiConfig.find(c => nilai >= c.min) || nilaiConfig[nilaiConfig.length - 1]).color;

export default function PKLAssessment() {
  const { canEdit, canDelete } = usePageLock('pkl_assessment');
  const [data, setData] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ placement_id: '', siswa_nama: '', aspek_penilaian: '', nilai: 75, penilai: '', catatan: '' });
  const [schoolProfile, setSchoolProfile] = useState(null);

  useEffect(() => { loadData(); loadPlacements(); loadProfile(); }, []);
  const loadProfile = async () => {
    const profiles = await base44.entities.SchoolProfile.list();
    if (profiles[0]) setSchoolProfile(profiles[0]);
  };
  const loadData = async () => { const d = await base44.entities.PKLAssessment.list(); setData(d); };
  const loadPlacements = async () => { const p = await base44.entities.PKLPlacement.list(); setPlacements(p); };

  const openForm = (item = null) => {
    if (item) {
      setEditId(item.id);
      setForm({ placement_id: item.placement_id, siswa_nama: item.siswa_nama, aspek_penilaian: item.aspek_penilaian, nilai: item.nilai, penilai: item.penilai || '', catatan: item.catatan || '' });
    } else {
      setEditId(null);
      setForm({ placement_id: '', siswa_nama: '', aspek_penilaian: '', nilai: 75, penilai: '', catatan: '' });
    }
    setOpen(true);
  };

  const handlePlacementSelect = (id) => {
    const p = placements.find(pl => pl.id === id);
    setForm({ ...form, placement_id: id, siswa_nama: p?.siswa_nama || '' });
  };

  const handleSave = async () => {
    if (!form.placement_id || !form.aspek_penilaian) return;
    editId ? await base44.entities.PKLAssessment.update(editId, form) : await base44.entities.PKLAssessment.create(form);
    setOpen(false); loadData();
  };

  const handlePrint = () => {
    const headers = ['No', 'Siswa', 'Aspek Penilaian', 'Nilai', 'Penilai', 'Catatan'];
    const rows = data.map((b, i) => [
      i + 1,
      b.siswa_nama || '-',
      b.aspek_penilaian || '-',
      b.nilai ?? '-',
      b.penilai || '-',
      b.catatan || '-',
    ]);
    exportTableToPDF('Laporan Penilaian PKL', headers, rows, '', '', schoolProfile);
  };

  const handleDelete = async () => {
    await base44.entities.PKLAssessment.delete(deleteId);
    setDeleteId(null); loadData();
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Penilaian PKL" description="Kelola penilaian kinerja siswa selama PKL" actions={<div className="flex gap-2"><Button onClick={handlePrint} variant="outline" size="sm"><Printer className="w-4 h-4 mr-1" /> Cetak PDF</Button>{canEdit && <Button onClick={() => openForm()} size="sm"><Plus className="w-4 h-4 mr-1" /> Tambah Penilaian</Button>}</div>} />

      <div className="space-y-2">
        {data.map(item => (
          <Card key={item.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{item.siswa_nama}</span>
                    <Badge variant="outline" className="text-xs">{item.aspek_penilaian}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-muted-foreground" />
                      <Badge className={getNilaiColor(item.nilai)}>{item.nilai}</Badge>
                    </div>
                    {item.penilai && <span className="text-xs text-muted-foreground">Penilai: {item.penilai}</span>}
                  </div>
                  {item.catatan && <p className="text-xs text-muted-foreground italic">{item.catatan}</p>}
                </div>
                <div className="flex gap-1 ml-2">
                  {canEdit && <Button variant="ghost" size="sm" onClick={() => openForm(item)}><Pencil className="w-3 h-3" /></Button>}
                  {canDelete && <Button variant="ghost" size="sm" className="text-red-500" onClick={() => setDeleteId(item.id)}><Trash2 className="w-3 h-3" /></Button>}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {data.length === 0 && <p className="text-muted-foreground text-center py-8">Belum ada data penilaian PKL</p>}
      </div>

      <DeleteConfirmDialog open={!!deleteId} onOpenChange={v => { if (!v) setDeleteId(null); }} onConfirm={handleDelete} title="Hapus Penilaian PKL" description="Penilaian yang dihapus tidak dapat dikembalikan. Lanjutkan?" />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? 'Edit' : 'Tambah'} Penilaian PKL</DialogTitle></DialogHeader>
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
            <div>
              <Label>Aspek Penilaian</Label>
              <Select value={form.aspek_penilaian} onValueChange={v => setForm({ ...form, aspek_penilaian: v })}>
                <SelectTrigger><SelectValue placeholder="Pilih aspek" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Kedisiplinan">Kedisiplinan</SelectItem>
                  <SelectItem value="Keterampilan">Keterampilan</SelectItem>
                  <SelectItem value="Sikap & Etika">Sikap & Etika</SelectItem>
                  <SelectItem value="Kerjasama Tim">Kerjasama Tim</SelectItem>
                  <SelectItem value="Inisiatif">Inisiatif</SelectItem>
                  <SelectItem value="Kualitas Kerja">Kualitas Kerja</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Nilai (0–100)</Label><Input type="number" min="0" max="100" value={form.nilai} onChange={e => setForm({ ...form, nilai: parseInt(e.target.value) || 0 })} /></div>
            <div><Label>Penilai</Label><Input value={form.penilai} onChange={e => setForm({ ...form, penilai: e.target.value })} placeholder="Nama penilai" /></div>
            <div><Label>Catatan</Label><Input value={form.catatan} onChange={e => setForm({ ...form, catatan: e.target.value })} placeholder="Catatan penilaian (opsional)" /></div>
          </div>
          <DialogFooter><Button onClick={handleSave}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}