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
import { Plus, Pencil, Trash2, Search, Calendar, Lock } from 'lucide-react';
import { toast } from 'sonner';

const EMPTY_FORM = { judul: '', tanggal: '', jam_mulai: '', jam_selesai: '', lokasi: '', peserta: '', notulensi: '', status: 'Terjadwal' };
const statusColor = { 'Terjadwal': 'bg-blue-100 text-blue-700', 'Selesai': 'bg-green-100 text-green-700' };

export default function KomiteRapat() {
  const qc = useQueryClient();
  const { canCreate, canEdit, canDelete } = usePageLock('komite_rapat');
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: rapat = [], isLoading } = useQuery({
    queryKey: ['komiteRapat'],
    queryFn: () => base44.entities.KomiteRapat.list('-tanggal', 200)
  });

  const filtered = rapat.filter(r => r.judul?.toLowerCase().includes(search.toLowerCase()));
  const saveMutation = useMutation({
    mutationFn: async (data) => editing ? base44.entities.KomiteRapat.update(editing.id, data) : base44.entities.KomiteRapat.create(data),
    onSuccess: () => { qc.invalidateQueries(['komiteRapat']); toast.success(editing ? 'Rapat diperbarui' : 'Rapat ditambahkan'); setDialogOpen(false); },
    onError: () => toast.error('Gagal menyimpan')
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.KomiteRapat.delete(id),
    onSuccess: () => { qc.invalidateQueries(['komiteRapat']); toast.success('Rapat dihapus'); setDeleteTarget(null); },
    onError: () => toast.error('Gagal menghapus')
  });

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setDialogOpen(true); };
  const openEdit = (r) => { setEditing(r); setForm({ ...EMPTY_FORM, ...r }); setDialogOpen(true); };
  const handleSubmit = () => { if (!form.judul || !form.tanggal) return toast.error('Judul dan tanggal wajib diisi'); saveMutation.mutate(form); };

  return (
    <div className="space-y-6">
      <PageHeader title="Rapat Komite" description="Kelola jadwal dan notulensi rapat komite" />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2"><Calendar className="w-5 h-5" /> Daftar Rapat ({filtered.length})</CardTitle>
          <Button onClick={openAdd} disabled={!canCreate}>{!canCreate && <Lock className="w-3 h-3 mr-1" />}<Plus className="w-4 h-4" /> Tambah</Button>
        </CardHeader>
        <CardContent>
          <div className="relative max-w-sm mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Cari rapat..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Waktu</TableHead>
                  <TableHead>Lokasi</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={6} className="text-center text-gray-400 py-8">Memuat data...</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center text-gray-400 py-8">Belum ada rapat terjadwal</TableCell></TableRow>
                ) : filtered.map(r => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium max-w-xs">
                      <div className="truncate">{r.judul}</div>
                      {r.peserta && <div className="text-xs text-gray-400 truncate">Peserta: {r.peserta}</div>}
                    </TableCell>
                    <TableCell>{r.tanggal || '-'}</TableCell>
                    <TableCell>{r.jam_mulai && r.jam_selesai ? `${r.jam_mulai} - ${r.jam_selesai}` : r.jam_mulai || '-'}</TableCell>
                    <TableCell>{r.lokasi || '-'}</TableCell>
                    <TableCell><Badge className={statusColor[r.status]} variant="secondary">{r.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(r)} disabled={!canEdit}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(r)} disabled={!canDelete}><Trash2 className="w-4 h-4 text-red-500" /></Button>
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
          <DialogHeader><DialogTitle>{editing ? 'Edit Rapat' : 'Tambah Rapat'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Judul Rapat *</Label><Input value={form.judul} onChange={e => setForm({ ...form, judul: e.target.value })} /></div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Tanggal *</Label><Input type="date" value={form.tanggal || ''} onChange={e => setForm({ ...form, tanggal: e.target.value })} /></div>
              <div><Label>Jam Mulai</Label><Input type="time" value={form.jam_mulai || ''} onChange={e => setForm({ ...form, jam_mulai: e.target.value })} /></div>
              <div><Label>Jam Selesai</Label><Input type="time" value={form.jam_selesai || ''} onChange={e => setForm({ ...form, jam_selesai: e.target.value })} /></div>
            </div>
            <div><Label>Lokasi</Label><Input value={form.lokasi} onChange={e => setForm({ ...form, lokasi: e.target.value })} /></div>
            <div><Label>Peserta</Label><Textarea placeholder="Daftar peserta rapat..." value={form.peserta} onChange={e => setForm({ ...form, peserta: e.target.value })} /></div>
            <div><Label>Notulensi</Label><Textarea className="min-h-[120px]" placeholder="Hasil rapat / notulensi..." value={form.notulensi} onChange={e => setForm({ ...form, notulensi: e.target.value })} /></div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Terjadwal">Terjadwal</SelectItem><SelectItem value="Selesai">Selesai</SelectItem></SelectContent>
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
            <AlertDialogTitle>Hapus Rapat</AlertDialogTitle>
            <AlertDialogDescription>Yakin ingin menghapus "{deleteTarget?.judul}"?</AlertDialogDescription>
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