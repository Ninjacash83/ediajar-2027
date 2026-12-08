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
import { Plus, Pencil, Trash2, Search, Users, Lock } from 'lucide-react';
import { toast } from 'sonner';

const JABATAN_LIST = ['Ketua', 'Wakil Ketua', 'Sekretaris', 'Bendahara', 'Sie Pendidikan', 'Sie Sarana', 'Sie Humas', 'Anggota'];
const EMPTY_FORM = { nama: '', jabatan: 'Anggota', jenis_kelamin: 'L', nip_nik: '', tempat_lahir: '', tanggal_lahir: '', alamat: '', no_hp: '', email: '', pekerjaan: '', periode: '', foto_url: '', keterangan: '' };

export default function KomiteData() {
  const qc = useQueryClient();
  const { canCreate, canEdit, canDelete } = usePageLock('komite_data');
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: members = [], isLoading } = useQuery({
    queryKey: ['komiteMembers'],
    queryFn: () => base44.entities.KomiteMember.list('-created_date', 200)
  });

  const filtered = members.filter(m =>
    m.nama?.toLowerCase().includes(search.toLowerCase()) ||
    m.jabatan?.toLowerCase().includes(search.toLowerCase()) ||
    m.no_hp?.includes(search)
  );

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editing) return base44.entities.KomiteMember.update(editing.id, data);
      return base44.entities.KomiteMember.create(data);
    },
    onSuccess: () => { qc.invalidateQueries(['komiteMembers']); toast.success(editing ? 'Data berhasil diperbarui' : 'Data berhasil ditambahkan'); setDialogOpen(false); },
    onError: () => toast.error('Gagal menyimpan data')
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.KomiteMember.delete(id),
    onSuccess: () => { qc.invalidateQueries(['komiteMembers']); toast.success('Data berhasil dihapus'); setDeleteTarget(null); },
    onError: () => toast.error('Gagal menghapus data')
  });

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setDialogOpen(true); };
  const openEdit = (m) => { setEditing(m); setForm({ ...EMPTY_FORM, ...m }); setDialogOpen(true); };
  const handleSubmit = () => { if (!form.nama) return toast.error('Nama wajib diisi'); saveMutation.mutate(form); };

  const jabatanColor = { 'Ketua': 'bg-red-100 text-red-700', 'Wakil Ketua': 'bg-orange-100 text-orange-700', 'Sekretaris': 'bg-blue-100 text-blue-700', 'Bendahara': 'bg-green-100 text-green-700' };

  return (
    <div className="space-y-6">
      <PageHeader title="Data Komite" description="Kelola data anggota komite sekolah/madrasah/PKBM" />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2"><Users className="w-5 h-5" /> Daftar Anggota Komite ({filtered.length})</CardTitle>
          <Button onClick={openAdd} disabled={!canCreate}>{!canCreate && <Lock className="w-3 h-3 mr-1" />}<Plus className="w-4 h-4" /> Tambah</Button>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input placeholder="Cari nama, jabatan, no HP..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Jabatan</TableHead>
                  <TableHead>L/P</TableHead>
                  <TableHead>No HP</TableHead>
                  <TableHead>Pekerjaan</TableHead>
                  <TableHead>Periode</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={7} className="text-center text-gray-400 py-8">Memuat data...</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center text-gray-400 py-8">Belum ada data anggota komite</TableCell></TableRow>
                ) : filtered.map(m => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.nama}</TableCell>
                    <TableCell><Badge className={jabatanColor[m.jabatan] || 'bg-gray-100 text-gray-700'} variant="secondary">{m.jabatan}</Badge></TableCell>
                    <TableCell>{m.jenis_kelamin}</TableCell>
                    <TableCell>{m.no_hp || '-'}</TableCell>
                    <TableCell>{m.pekerjaan || '-'}</TableCell>
                    <TableCell>{m.periode || '-'}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(m)} disabled={!canEdit}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(m)} disabled={!canDelete}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit Anggota' : 'Tambah Anggota'}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Nama *</Label><Input value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} /></div>
            <div>
              <Label>Jabatan *</Label>
              <Select value={form.jabatan} onValueChange={v => setForm({ ...form, jabatan: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{JABATAN_LIST.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Jenis Kelamin</Label>
              <Select value={form.jenis_kelamin} onValueChange={v => setForm({ ...form, jenis_kelamin: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="L">Laki-laki</SelectItem><SelectItem value="P">Perempuan</SelectItem></SelectContent>
              </Select>
            </div>
            <div><Label>NIP/NIK</Label><Input value={form.nip_nik} onChange={e => setForm({ ...form, nip_nik: e.target.value })} /></div>
            <div><Label>Tempat Lahir</Label><Input value={form.tempat_lahir} onChange={e => setForm({ ...form, tempat_lahir: e.target.value })} /></div>
            <div><Label>Tanggal Lahir</Label><Input type="date" value={form.tanggal_lahir || ''} onChange={e => setForm({ ...form, tanggal_lahir: e.target.value })} /></div>
            <div><Label>No HP</Label><Input value={form.no_hp} onChange={e => setForm({ ...form, no_hp: e.target.value })} /></div>
            <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
            <div><Label>Pekerjaan</Label><Input value={form.pekerjaan} onChange={e => setForm({ ...form, pekerjaan: e.target.value })} /></div>
            <div><Label>Periode</Label><Input placeholder="2024-2026" value={form.periode} onChange={e => setForm({ ...form, periode: e.target.value })} /></div>
            <div className="col-span-2"><Label>Alamat</Label><Textarea value={form.alamat} onChange={e => setForm({ ...form, alamat: e.target.value })} /></div>
            <div className="col-span-2"><Label>Keterangan</Label><Textarea value={form.keterangan} onChange={e => setForm({ ...form, keterangan: e.target.value })} /></div>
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
            <AlertDialogTitle>Hapus Anggota</AlertDialogTitle>
            <AlertDialogDescription>Yakin ingin menghapus "{deleteTarget?.nama}"? Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription>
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