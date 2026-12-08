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
import { Plus, Pencil, Trash2, Building2, MapPin, User, Printer } from 'lucide-react';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';

const statusConfig = {
  Ditempatkan: 'bg-blue-100 text-blue-700',
  'Sedang PKL': 'bg-amber-100 text-amber-700',
  Selesai: 'bg-green-100 text-green-700',
  Dibatalkan: 'bg-red-100 text-red-700',
};

export default function PKLPlacement() {
  const { canEdit, canDelete } = usePageLock('pkl_placement');
  const [data, setData] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [schoolProfile, setSchoolProfile] = useState(null);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [form, setForm] = useState({
    siswa_nama: '', siswa_id: '', kelas: '', mitra_nama: '', mitra_alamat: '', mitra_kontak: '',
    pembimbing_mitra: '', pembimbing_sekolah: '', tanggal_mulai: '', tanggal_selesai: '', status: 'Ditempatkan', catatan: ''
  });

  useEffect(() => { loadData(); loadClasses(); loadProfile(); }, []);
  const loadProfile = async () => {
    const profiles = await base44.entities.SchoolProfile.list();
    if (profiles[0]) setSchoolProfile(profiles[0]);
  };

  useEffect(() => {
    if (selectedClassId) loadStudents(selectedClassId);
    else setStudents([]);
  }, [selectedClassId]);

  const loadData = async () => { const d = await base44.entities.PKLPlacement.list(); setData(d); };
  const loadClasses = async () => { const c = await base44.entities.Class.list(); setClasses(c); };
  const loadStudents = async (classId) => { const s = await base44.entities.Student.filter({ kelas_id: classId }); setStudents(s); };

  const resetForm = () => {
    setSelectedClassId('');
    setStudents([]);
    setForm({ siswa_nama: '', siswa_id: '', kelas: '', mitra_nama: '', mitra_alamat: '', mitra_kontak: '',
      pembimbing_mitra: '', pembimbing_sekolah: '', tanggal_mulai: '', tanggal_selesai: '', status: 'Ditempatkan', catatan: '' });
  };

  const openForm = (item = null) => {
    if (item) {
      setEditId(item.id);
      setForm({
        siswa_nama: item.siswa_nama, siswa_id: item.siswa_id, kelas: item.kelas || '', mitra_nama: item.mitra_nama,
        mitra_alamat: item.mitra_alamat || '', mitra_kontak: item.mitra_kontak || '', pembimbing_mitra: item.pembimbing_mitra || '',
        pembimbing_sekolah: item.pembimbing_sekolah || '', tanggal_mulai: item.tanggal_mulai || '', tanggal_selesai: item.tanggal_selesai || '',
        status: item.status, catatan: item.catatan || ''
      });
      setSelectedClassId('');
      setStudents([]);
    } else {
      setEditId(null);
      resetForm();
    }
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.siswa_nama || !form.siswa_id || !form.kelas || !form.mitra_nama) return;
    editId ? await base44.entities.PKLPlacement.update(editId, form) : await base44.entities.PKLPlacement.create(form);
    setOpen(false); loadData();
  };

  const handlePrint = () => {
    const headers = ['No', 'Siswa', 'Kelas', 'Mitra', 'Alamat', 'Kontak', 'Pembimbing Mitra', 'Pembimbing Sekolah', 'Tgl Mulai', 'Tgl Selesai', 'Status'];
    const rows = data.map((b, i) => [
      i + 1,
      b.siswa_nama || '-',
      b.kelas || '-',
      b.mitra_nama || '-',
      b.mitra_alamat || '-',
      b.mitra_kontak || '-',
      b.pembimbing_mitra || '-',
      b.pembimbing_sekolah || '-',
      b.tanggal_mulai || '-',
      b.tanggal_selesai || '-',
      b.status || '-',
    ]);
    exportTableToPDF('Laporan Penempatan PKL', headers, rows, '', '', schoolProfile);
  };

  const handleDelete = async () => {
    await base44.entities.PKLPlacement.delete(deleteId);
    setDeleteId(null); loadData();
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Penempatan PKL" description="Kelola data penempatan Praktik Kerja Lapangan siswa" actions={<div className="flex gap-2"><Button onClick={handlePrint} variant="outline" size="sm"><Printer className="w-4 h-4 mr-1" /> Cetak PDF</Button>{canEdit && <Button onClick={() => openForm()} size="sm"><Plus className="w-4 h-4 mr-1" /> Tambah Penempatan</Button>}</div>} />

      <div className="space-y-2">
        {data.map(item => (
          <Card key={item.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">{item.siswa_nama}</span>
                    {item.kelas && <span className="text-xs text-muted-foreground">({item.kelas})</span>}
                    <Badge className={statusConfig[item.status]}>{item.status}</Badge>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground"><Building2 className="w-3 h-3" /><span>{item.mitra_nama}</span></div>
                  {item.mitra_alamat && <div className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="w-3 h-3" /><span>{item.mitra_alamat}</span></div>}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{item.tanggal_mulai} – {item.tanggal_selesai}</span>
                    {item.pembimbing_sekolah && <span className="flex items-center gap-1"><User className="w-3 h-3" />{item.pembimbing_sekolah}</span>}
                  </div>
                </div>
                <div className="flex gap-1 ml-2">
                  {canEdit && <Button variant="ghost" size="sm" onClick={() => openForm(item)}><Pencil className="w-3 h-3" /></Button>}
                  {canDelete && <Button variant="ghost" size="sm" className="text-red-500" onClick={() => setDeleteId(item.id)}><Trash2 className="w-3 h-3" /></Button>}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {data.length === 0 && <p className="text-muted-foreground text-center py-8">Belum ada data penempatan PKL</p>}
      </div>

      <DeleteConfirmDialog open={!!deleteId} onOpenChange={v => { if (!v) setDeleteId(null); }} onConfirm={handleDelete} title="Hapus Penempatan PKL" description="Data penempatan yang dihapus tidak dapat dikembalikan. Lanjutkan?" />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editId ? 'Edit' : 'Tambah'} Penempatan PKL</DialogTitle></DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Kelas</Label>
                <Select value={selectedClassId} onValueChange={v => {
                  setSelectedClassId(v);
                  setForm({ ...form, siswa_nama: '', siswa_id: '', kelas: '' });
                }}>
                  <SelectTrigger><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
                  <SelectContent>
                    {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Nama Siswa</Label>
                <Select value={form.siswa_id} onValueChange={v => {
                  const s = students.find(st => st.id === v);
                  if (s) {
                    const cls = classes.find(c => c.id === selectedClassId);
                    setForm({ ...form, siswa_id: s.id, siswa_nama: s.nama, kelas: cls?.nama_kelas || '' });
                  }
                }}>
                  <SelectTrigger><SelectValue placeholder={selectedClassId ? 'Pilih siswa' : 'Pilih kelas dulu'} /></SelectTrigger>
                  <SelectContent>
                    {students.map(s => <SelectItem key={s.id} value={s.id}>{s.nama}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Nama Mitra Industri</Label><Input value={form.mitra_nama} onChange={e => setForm({ ...form, mitra_nama: e.target.value })} placeholder="Nama perusahaan/industri" /></div>
            <div><Label>Alamat Mitra</Label><Input value={form.mitra_alamat} onChange={e => setForm({ ...form, mitra_alamat: e.target.value })} placeholder="Alamat mitra" /></div>
            <div><Label>Kontak Mitra</Label><Input value={form.mitra_kontak} onChange={e => setForm({ ...form, mitra_kontak: e.target.value })} placeholder="Nomor telepon/email" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Pembimbing Mitra</Label><Input value={form.pembimbing_mitra} onChange={e => setForm({ ...form, pembimbing_mitra: e.target.value })} placeholder="Pembimbing dari mitra" /></div>
              <div><Label>Pembimbing Sekolah</Label><Input value={form.pembimbing_sekolah} onChange={e => setForm({ ...form, pembimbing_sekolah: e.target.value })} placeholder="Guru pembimbing" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Tanggal Mulai</Label><Input type="date" value={form.tanggal_mulai} onChange={e => setForm({ ...form, tanggal_mulai: e.target.value })} /></div>
              <div><Label>Tanggal Selesai</Label><Input type="date" value={form.tanggal_selesai} onChange={e => setForm({ ...form, tanggal_selesai: e.target.value })} /></div>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ditempatkan">Ditempatkan</SelectItem>
                  <SelectItem value="Sedang PKL">Sedang PKL</SelectItem>
                  <SelectItem value="Selesai">Selesai</SelectItem>
                  <SelectItem value="Dibatalkan">Dibatalkan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Catatan</Label><Input value={form.catatan} onChange={e => setForm({ ...form, catatan: e.target.value })} placeholder="Catatan tambahan" /></div>
          </div>
          <DialogFooter><Button onClick={handleSave}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}