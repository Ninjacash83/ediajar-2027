import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import PageHeader from '@/components/ui/PageHeader';
import { Plus, Pencil, Trash2, Clock } from 'lucide-react';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';

export default function ServiceManager() {
  const { canEdit, canDelete } = usePageLock('service_manager');
  const [services, setServices] = useState([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ nama: '', kode: '', deskripsi: '', estimasi_durasi: 5, urutan: 0, aktif: true });
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    loadServices();
    const unsub = base44.entities.QueueService.subscribe(() => loadServices());
    return () => unsub();
  }, []);

  const loadServices = () => base44.entities.QueueService.list('urutan').then(setServices);

  const openForm = (s = null) => {
    if (s) {
      setEditId(s.id);
      setForm({ nama: s.nama, kode: s.kode, deskripsi: s.deskripsi || '', estimasi_durasi: s.estimasi_durasi || 5, urutan: s.urutan || 0, aktif: s.aktif });
    } else {
      setEditId(null);
      setForm({ nama: '', kode: '', deskripsi: '', estimasi_durasi: 5, urutan: 0, aktif: true });
    }
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.nama || !form.kode) return;
    if (editId) {
      await base44.entities.QueueService.update(editId, form);
    } else {
      await base44.entities.QueueService.create(form);
    }
    setOpen(false);
    loadServices();
  };

  const handleDelete = async () => {
    await base44.entities.QueueService.delete(deleteId);
    setDeleteId(null);
    loadServices();
  };

  const toggleAktif = async (s) => {
    await base44.entities.QueueService.update(s.id, { aktif: !s.aktif });
    loadServices();
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Jenis Layanan" description="Kelola kategori layanan antrian" actions={canEdit && <Button onClick={() => openForm()} size="sm"><Plus className="w-4 h-4 mr-1" /> Tambah</Button>} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {services.map(s => (
          <Card key={s.id} className={!s.aktif ? 'opacity-60' : ''}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge className="text-xs font-bold">{s.kode}</Badge>
                    <span className="font-semibold">{s.nama}</span>
                  </div>
                  {s.deskripsi && <p className="text-xs text-muted-foreground mt-1">{s.deskripsi}</p>}
                </div>
                <Switch checked={s.aktif} onCheckedChange={() => toggleAktif(s)} disabled={!canEdit} />
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" /> ±{s.estimasi_durasi} menit
              </div>
              <div className="flex gap-1">
                {canEdit && <Button variant="ghost" size="sm" onClick={() => openForm(s)}><Pencil className="w-3 h-3" /></Button>}
                {canDelete && <Button variant="ghost" size="sm" className="text-red-500" onClick={() => setDeleteId(s.id)}><Trash2 className="w-3 h-3" /></Button>}
              </div>
            </CardContent>
          </Card>
        ))}
        {services.length === 0 && (
          <p className="text-muted-foreground col-span-full text-center py-8">Belum ada jenis layanan</p>
        )}
      </div>

      <DeleteConfirmDialog open={!!deleteId} onOpenChange={(v) => { if (!v) setDeleteId(null); }} onConfirm={handleDelete} title="Hapus Jenis Layanan" description="Layanan yang dihapus tidak dapat dikembalikan. Lanjutkan?" />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? 'Edit' : 'Tambah'} Jenis Layanan</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Kode Prefix</Label><Input value={form.kode} onChange={e => setForm({ ...form, kode: e.target.value.toUpperCase() })} placeholder="A" maxLength={3} /></div>
            <div><Label>Nama Layanan</Label><Input value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} placeholder="Administrasi" /></div>
            <div><Label>Deskripsi</Label><Input value={form.deskripsi} onChange={e => setForm({ ...form, deskripsi: e.target.value })} placeholder="Deskripsi singkat" /></div>
            <div><Label>Estimasi Durasi (menit)</Label><Input type="number" value={form.estimasi_durasi} onChange={e => setForm({ ...form, estimasi_durasi: parseInt(e.target.value) || 5 })} /></div>
            <div><Label>Urutan</Label><Input type="number" value={form.urutan} onChange={e => setForm({ ...form, urutan: parseInt(e.target.value) || 0 })} /></div>
          </div>
          <DialogFooter><Button onClick={handleSave}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}