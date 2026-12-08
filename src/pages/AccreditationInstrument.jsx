import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/ui/PageHeader';
import { Plus, Pencil, Trash2, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const statusConfig = {
  Terpenuhi: { color: 'bg-green-100 text-green-700', icon: CheckCircle },
  Belum: { color: 'bg-red-100 text-red-700', icon: AlertCircle },
  'Dalam Proses': { color: 'bg-amber-100 text-amber-700', icon: Clock },
};

export default function AccreditationInstrument() {
  const { canEdit, canDelete } = usePageLock('accreditation_instrument');
  const { schoolWord } = useSchoolTerminology();
  const [instruments, setInstruments] = useState([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ butir: '', standar: '', indikator: '', bobot: 1, status: 'Belum', catatan: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const data = await base44.entities.AccreditationInstrument.list();
    setInstruments(data);
  };

  const openForm = (item = null) => {
    if (item) {
      setEditId(item.id);
      setForm({ butir: item.butir, standar: item.standar, indikator: item.indikator, bobot: item.bobot, status: item.status, catatan: item.catatan || '' });
    } else {
      setEditId(null);
      setForm({ butir: '', standar: '', indikator: '', bobot: 1, status: 'Belum', catatan: '' });
    }
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.butir || !form.standar) return;
    if (editId) {
      await base44.entities.AccreditationInstrument.update(editId, form);
    } else {
      await base44.entities.AccreditationInstrument.create(form);
    }
    setOpen(false);
    loadData();
  };

  const handleDelete = async () => {
    await base44.entities.AccreditationInstrument.delete(deleteId);
    setDeleteId(null);
    loadData();
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Instrumen Akreditasi" description={`Kelola butir-butir instrumen akreditasi ${schoolWord.toLowerCase()}`} actions={canEdit && <Button onClick={() => openForm()} size="sm"><Plus className="w-4 h-4 mr-1" /> Tambah Butir</Button>} />

      <div className="space-y-2">
        {instruments.map(item => {
          const config = statusConfig[item.status] || statusConfig.Belum;
          const Icon = config.icon;
          return (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground font-mono">{item.butir}</span>
                      <Badge variant="outline" className="text-xs">{item.standar}</Badge>
                      <Badge className={config.color}><Icon className="w-3 h-3 mr-1" />{item.status}</Badge>
                    </div>
                    <p className="text-sm">{item.indikator}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Bobot: {item.bobot}</span>
                      {item.catatan && <span>• {item.catatan}</span>}
                    </div>
                  </div>
                  <div className="flex gap-1 ml-2">
                    {canEdit && <Button variant="ghost" size="sm" onClick={() => openForm(item)}><Pencil className="w-3 h-3" /></Button>}
                    {canDelete && <Button variant="ghost" size="sm" className="text-red-500" onClick={() => setDeleteId(item.id)}><Trash2 className="w-3 h-3" /></Button>}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {instruments.length === 0 && <p className="text-muted-foreground text-center py-8">Belum ada butir instrumen</p>}
      </div>

      <DeleteConfirmDialog open={!!deleteId} onOpenChange={(v) => { if (!v) setDeleteId(null); }} onConfirm={handleDelete} title="Hapus Butir Instrumen" description="Butir yang dihapus tidak dapat dikembalikan. Lanjutkan?" />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? 'Edit' : 'Tambah'} Butir Instrumen</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nomor Butir</Label><Input value={form.butir} onChange={e => setForm({ ...form, butir: e.target.value })} placeholder="1.1.1" /></div>
            <div>
              <Label>Standar</Label>
              <Select value={form.standar} onValueChange={v => setForm({ ...form, standar: v })}>
                <SelectTrigger><SelectValue placeholder="Pilih standar..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Standar Isi">Standar Isi</SelectItem>
                  <SelectItem value="Standar Proses">Standar Proses</SelectItem>
                  <SelectItem value="Standar Kompetensi Lulusan">Standar Kompetensi Lulusan</SelectItem>
                  <SelectItem value="Standar Pendidik & Tenaga Kependidikan">Standar Pendidik & Tenaga Kependidikan</SelectItem>
                  <SelectItem value="Standar Sarana & Prasarana">Standar Sarana & Prasarana</SelectItem>
                  <SelectItem value="Standar Pengelolaan">Standar Pengelolaan</SelectItem>
                  <SelectItem value="Standar Pembiayaan">Standar Pembiayaan</SelectItem>
                  <SelectItem value="Standar Penilaian">Standar Penilaian</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Indikator</Label><Input value={form.indikator} onChange={e => setForm({ ...form, indikator: e.target.value })} placeholder="Deskripsi indikator..." /></div>
            <div><Label>Bobot</Label><Input type="number" value={form.bobot} onChange={e => setForm({ ...form, bobot: parseInt(e.target.value) || 1 })} /></div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Terpenuhi">Terpenuhi</SelectItem>
                  <SelectItem value="Belum">Belum</SelectItem>
                  <SelectItem value="Dalam Proses">Dalam Proses</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Catatan</Label><Input value={form.catatan} onChange={e => setForm({ ...form, catatan: e.target.value })} placeholder="Catatan tambahan..." /></div>
          </div>
          <DialogFooter><Button onClick={handleSave}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}