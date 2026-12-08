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
import { Upload, Trash2, FileText, ExternalLink } from 'lucide-react';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import UploadSizeHint from '@/components/ui/UploadSizeHint';

export default function AccreditationEvidence() {
  const { canEdit, canDelete } = usePageLock('accreditation_evidence');
  const [evidences, setEvidences] = useState([]);
  const [instruments, setInstruments] = useState([]);
  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ instrument_id: '', judul: '', deskripsi: '', file_url: '', link_url: '' });
  const [uploading, setUploading] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [e, i] = await Promise.all([base44.entities.AccreditationEvidence.list(), base44.entities.AccreditationInstrument.list()]);
    setEvidences(e);
    setInstruments(i);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm({ ...form, file_url });
    setUploading(false);
  };

  const handleSave = async () => {
    if (!form.instrument_id || !form.judul) return;
    await base44.entities.AccreditationEvidence.create(form);
    setOpen(false);
    setForm({ instrument_id: '', judul: '', deskripsi: '', file_url: '', link_url: '' });
    loadData();
  };

  const handleDelete = async () => {
    await base44.entities.AccreditationEvidence.delete(deleteId);
    setDeleteId(null);
    loadData();
  };

  const getButirLabel = (id) => {
    const item = instruments.find(i => i.id === id);
    return item ? `${item.butir} - ${item.indikator?.slice(0, 40)}...` : '-';
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Upload Bukti Akreditasi" description="Upload dokumen bukti pemenuhan butir akreditasi" actions={canEdit && <Button onClick={() => setOpen(true)} size="sm"><Upload className="w-4 h-4 mr-1" /> Upload Bukti</Button>} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {evidences.map(ev => (
          <Card key={ev.id}>
            <CardContent className="p-4 space-y-2">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-1">
                  <h3 className="font-semibold text-sm">{ev.judul}</h3>
                  <Badge variant="outline" className="text-xs">{getButirLabel(ev.instrument_id)}</Badge>
                  {ev.deskripsi && <p className="text-xs text-muted-foreground">{ev.deskripsi}</p>}
                  <div className="flex items-center gap-2">
                    {ev.file_url && (
                      <a href={ev.file_url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 flex items-center gap-1 hover:underline">
                        <FileText className="w-3 h-3" /> Lihat File
                      </a>
                    )}
                    {ev.link_url && (
                      <a href={ev.link_url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 flex items-center gap-1 hover:underline">
                        <ExternalLink className="w-3 h-3" /> Link
                      </a>
                    )}
                  </div>
                </div>
                {canDelete && <Button variant="ghost" size="sm" className="text-red-500" onClick={() => setDeleteId(ev.id)}><Trash2 className="w-3 h-3" /></Button>}
              </div>
            </CardContent>
          </Card>
        ))}
        {evidences.length === 0 && <p className="text-muted-foreground col-span-full text-center py-8">Belum ada bukti terupload</p>}
      </div>

      <DeleteConfirmDialog open={!!deleteId} onOpenChange={(v) => { if (!v) setDeleteId(null); }} onConfirm={handleDelete} title="Hapus Bukti" description="Bukti yang dihapus tidak dapat dikembalikan. Lanjutkan?" />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Upload Bukti Akreditasi</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Butir Instrumen</Label>
              <Select value={form.instrument_id} onValueChange={v => setForm({ ...form, instrument_id: v })}>
                <SelectTrigger><SelectValue placeholder="Pilih butir..." /></SelectTrigger>
                <SelectContent>
                  {instruments.map(i => <SelectItem key={i.id} value={i.id}>{i.butir} - {i.indikator?.slice(0, 50)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Judul Bukti</Label><Input value={form.judul} onChange={e => setForm({ ...form, judul: e.target.value })} placeholder="Judul atau nama bukti" /></div>
            <div><Label>Deskripsi</Label><Input value={form.deskripsi} onChange={e => setForm({ ...form, deskripsi: e.target.value })} placeholder="Deskripsi singkat..." /></div>
            <div>
              <Label>Upload File</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="file" onChange={handleUpload} className="text-sm" />
                {uploading && <span className="text-xs text-muted-foreground">Mengupload...</span>}
                {form.file_url && <Badge variant="secondary" className="text-xs">File diupload</Badge>}
              </div>
              <UploadSizeHint guide="evidence_file" className="mt-1" />
            </div>
            <div><Label>Link Eksternal (opsional)</Label><Input value={form.link_url} onChange={e => setForm({ ...form, link_url: e.target.value })} placeholder="https://..." /></div>
          </div>
          <DialogFooter><Button onClick={handleSave} disabled={!form.file_url && !form.link_url}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}