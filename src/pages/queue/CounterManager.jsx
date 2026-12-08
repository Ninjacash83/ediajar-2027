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
import { Plus, Pencil, Trash2, Monitor, Power, PowerOff, Coffee } from 'lucide-react';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';

const statusConfig = {
  Aktif: { color: 'bg-green-100 text-green-700', icon: Power },
  Istirahat: { color: 'bg-amber-100 text-amber-700', icon: Coffee },
  Tutup: { color: 'bg-red-100 text-red-700', icon: PowerOff },
};

export default function CounterManager() {
  const { canEdit, canDelete } = usePageLock('counter_manager');
  const [counters, setCounters] = useState([]);
  const [services, setServices] = useState([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ kode: '', nama: '', petugas: '', jenis_layanan_id: '', status: 'Aktif' });
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    loadData();
    const unsubCounter = base44.entities.QueueCounter.subscribe(() => loadData());
    const unsubService = base44.entities.QueueService.subscribe(() => loadData());
    return () => { unsubCounter(); unsubService(); };
  }, []);

  const loadData = async () => {
    const [c, s] = await Promise.all([base44.entities.QueueCounter.list(), base44.entities.QueueService.filter({ aktif: true })]);
    setCounters(c);
    setServices(s);
  };

  const openForm = (c = null) => {
    if (c) {
      setEditId(c.id);
      setForm({ kode: c.kode, nama: c.nama, petugas: c.petugas || '', jenis_layanan_id: c.jenis_layanan_id, status: c.status });
    } else {
      setEditId(null);
      setForm({ kode: '', nama: '', petugas: '', jenis_layanan_id: '', status: 'Aktif' });
    }
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.kode || !form.nama || !form.jenis_layanan_id) return;
    if (editId) {
      await base44.entities.QueueCounter.update(editId, form);
    } else {
      await base44.entities.QueueCounter.create(form);
    }
    setOpen(false);
    loadData();
  };

  const toggleStatus = async (c, newStatus) => {
    await base44.entities.QueueCounter.update(c.id, { status: newStatus });
    loadData();
  };

  const handleDelete = async () => {
    await base44.entities.QueueCounter.delete(deleteId);
    setDeleteId(null);
    loadData();
  };

  const getServiceName = (id) => services.find(s => s.id === id)?.nama || '-';

  return (
    <div className="space-y-4">
      <PageHeader title="Manajemen Loket" description="Kelola loket pelayanan antrian" actions={canEdit && <Button onClick={() => openForm()} size="sm"><Plus className="w-4 h-4 mr-1" /> Tambah Loket</Button>} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {counters.map(c => {
          const config = statusConfig[c.status] || statusConfig.Tutup;
          const Icon = config.icon;
          return (
            <Card key={c.id} className={c.status === 'Tutup' ? 'opacity-60' : ''}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-muted-foreground" />
                      <span className="font-bold text-lg">{c.kode}</span>
                    </div>
                    <p className="font-semibold mt-1">{c.nama}</p>
                  </div>
                  <Badge className={config.color}>{c.status}</Badge>
                </div>
                <div className="text-sm space-y-1">
                  <p><span className="text-muted-foreground">Layanan:</span> {getServiceName(c.jenis_layanan_id)}</p>
                  <p><span className="text-muted-foreground">Petugas:</span> {c.petugas || '-'}</p>
                  {c.nomor_saat_ini && <p><span className="text-muted-foreground">Melayani:</span> <Badge variant="outline" className="text-xs">{c.nomor_saat_ini}</Badge></p>}
                </div>
                <div className="flex gap-1 flex-wrap">
                  {canEdit && c.status !== 'Aktif' && <Button variant="outline" size="sm" onClick={() => toggleStatus(c, 'Aktif')}><Power className="w-3 h-3 mr-1" /> Buka</Button>}
                  {canEdit && c.status === 'Aktif' && <Button variant="outline" size="sm" onClick={() => toggleStatus(c, 'Istirahat')}><Coffee className="w-3 h-3 mr-1" /> Istirahat</Button>}
                  {canEdit && c.status !== 'Tutup' && <Button variant="outline" size="sm" className="text-red-500" onClick={() => toggleStatus(c, 'Tutup')}><PowerOff className="w-3 h-3 mr-1" /> Tutup</Button>}
                  {canEdit && <Button variant="ghost" size="sm" onClick={() => openForm(c)}><Pencil className="w-3 h-3" /></Button>}
                  {canDelete && <Button variant="ghost" size="sm" className="text-red-500" onClick={() => setDeleteId(c.id)}><Trash2 className="w-3 h-3" /></Button>}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {counters.length === 0 && (
          <p className="text-muted-foreground col-span-full text-center py-8">Belum ada loket terdaftar</p>
        )}
      </div>

      <DeleteConfirmDialog open={!!deleteId} onOpenChange={(v) => { if (!v) setDeleteId(null); }} onConfirm={handleDelete} title="Hapus Loket" description="Loket yang dihapus tidak dapat dikembalikan. Lanjutkan?" />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? 'Edit' : 'Tambah'} Loket</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Kode Loket</Label><Input value={form.kode} onChange={e => setForm({ ...form, kode: e.target.value })} placeholder="L1" /></div>
            <div><Label>Nama Loket</Label><Input value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} placeholder="Loket 1" /></div>
            <div><Label>Nama Petugas</Label><Input value={form.petugas} onChange={e => setForm({ ...form, petugas: e.target.value })} placeholder="Nama petugas" /></div>
            <div>
              <Label>Jenis Layanan</Label>
              <Select value={form.jenis_layanan_id} onValueChange={v => setForm({ ...form, jenis_layanan_id: v })}>
                <SelectTrigger><SelectValue placeholder="Pilih layanan..." /></SelectTrigger>
                <SelectContent>{services.map(s => <SelectItem key={s.id} value={s.id}>{s.nama}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button onClick={handleSave}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}