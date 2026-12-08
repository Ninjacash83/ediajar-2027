import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from '@/components/ui/alert-dialog';
import PageHeader from '@/components/ui/PageHeader';
import usePageLock from '@/components/utils/usePageLock';
import { Plus, Pencil, Trash2, Search, ClipboardList, Lock } from 'lucide-react';
import { toast } from 'sonner';

const STATUS_LIST = ['Terencana', 'Berlangsung', 'Selesai'];
const EMPTY_FORM = { nama_program: '', deskripsi: '', tanggal_mulai: '', tanggal_selesai: '', anggaran: '', penanggung_jawab: '', status: 'Terencana' };
const statusColor = { 'Terencana': 'bg-blue-100 text-blue-700', 'Berlangsung': 'bg-yellow-100 text-yellow-700', 'Selesai': 'bg-green-100 text-green-700' };

export default function KomiteProgram() {
  const qc = useQueryClient();
  const { canCreate, canEdit, canDelete } = usePageLock('komite_program');
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: programs = [], isLoading } = useQuery({
    queryKey: ['komitePrograms'],
    queryFn: () => base44.entities.KomiteProgram.list('-created_date', 200)
  });

  const filtered = programs.filter(p => p.nama_program?.toLowerCase().includes(search.toLowerCase()));
  const saveMutation = useMutation({
    mutationFn: async (data) => editing ? base44.entities.KomiteProgram.update(editing.id, data) : base44.entities.KomiteProgram.create(data),
    onSuccess: () => { qc.invalidateQueries(['komitePrograms']); toast.success(editing ? 'Program diperbarui' : 'Program ditambahkan'); setDialogOpen(false); },
    onError: () => toast.error('Gagal menyimpan')
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.KomiteProgram.delete(id),
    onSuccess: () => { qc.invalidateQueries(['komitePrograms']); toast.success('Program dihapus'); setDeleteTarget(null); },
    onError: () => toast.error('Gagal menghapus')
  });

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setDialogOpen(true); };
  const openEdit = (p) => { setEditing(p); setForm({ ...EMPTY_FORM, ...p, anggaran: p.anggaran || '' }); setDialogOpen(true); };
  const handleSubmit = () => { if (!form.nama_program) return toast.error('Nama program wajib diisi'); saveMutation.mutate({ ...form, anggaran: form.anggaran ? Number(form.anggaran) : null }); };

  return (
    <div className="space-y-6">
      <PageHeader title="Program Kerja Komite" description="Kelola program kerja dan kegiatan komite" />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2"><ClipboardList className="w-5 h-5" /> Daftar Program ({filtered.length})</CardTitle>
          <Button onClick={openAdd} disabled={!canCreate}>{!canCreate && <Lock className="w-3 h-3 mr-1" />}<Plus className="w-4 h-4" /> Tambah</Button>
        </CardHeader>
        <CardContent>
          <div className="relative max-w-sm mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Cari program..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Program</TableHead>
                  <TableHead>Mulai</TableHead>
                  <TableHead>Selesai</TableHead>
                  <TableHead>Anggaran</TableHead>
                  <TableHead>Penanggung Jawab</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={7} className="text-center text-gray-400 py-8">Memuat data...</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center text-gray-400 py-8">Belum ada program kerja</TableCell></TableRow>
                ) : filtered.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium max-w-xs">
                      <div className="truncate">{p.nama_program}</div>
                      {p.deskripsi && <div className="text-xs text-gray-400 truncate">{p.deskripsi}</div>}
                    </TableCell>
                    <TableCell>{p.tanggal_mulai || '-'}</TableCell>
                    <TableCell>{p.tanggal_selesai || '-'}</TableCell>
                    <TableCell>{p.anggaran ? `Rp ${Number(p.anggaran).toLocaleString('id-ID')}` : '-'}</TableCell>
                    <TableCell>{p.penanggung_jawab || '-'}</TableCell>
                    <TableCell><Badge className={statusColor[p.status]} variant="secondary">{p.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)} disabled={!canEdit}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(p)} disabled={!canDelete}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit Program' : 'Tambah Program'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Nama Program *</Label><Input value={form.nama_program} onChange={e => setForm({ ...form, nama_program: e.target.value })} /></div>
            <div><Label>Deskripsi</Label><Textarea value={form.deskripsi} onChange={e => setForm({ ...form, deskripsi: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Tanggal Mulai</Label><Input type="date" value={form.tanggal_mulai || ''} onChange={e => setForm({ ...form, tanggal_mulai: e.target.value })} /></div>
              <div><Label>Tanggal Selesai</Label><Input type="date" value={form.tanggal_selesai || ''} onChange={e => setForm({ ...form, tanggal_selesai: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Anggaran (Rp)</Label><Input type="number" value={form.anggaran} onChange={e => setForm({ ...form, anggaran: e.target.value })} /></div>
              <div><Label>Penanggung Jawab</Label><Input value={form.penanggung_jawab} onChange={e => setForm({ ...form, penanggung_jawab: e.target.value })} /></div>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUS_LIST.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSubmit} disabled={saveMutation.isPending}>{saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Program</AlertDialogTitle>
            <AlertDialogDescription>Yakin ingin menghapus "{deleteTarget?.nama_program}"?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(deleteTarget.id)} className="bg-red-600 hover:bg-red-700">Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}