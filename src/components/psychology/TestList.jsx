import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, Power, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { DEFAULT_QUESTIONS } from '@/lib/psychologyData';
import usePageLock from '@/components/utils/usePageLock';

export default function TestList() {
  const queryClient = useQueryClient();
  const { canCreate, canEdit, canDelete } = usePageLock('psychology_test_admin');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formData, setFormData] = useState({ judul_tes: '', deskripsi: '', durasi_menit: 30, jenis_tes: 'Multiple Intelligences' });

  const { data: tests = [], isLoading } = useQuery({
    queryKey: ['psychologyTests'],
    queryFn: () => base44.entities.PsychologyTest.list(),
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editing) return base44.entities.PsychologyTest.update(editing.id, data);
      return base44.entities.PsychologyTest.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['psychologyTests']);
      toast.success(editing ? 'Tes berhasil diperbarui' : 'Tes berhasil dibuat');
      setShowForm(false);
      setEditing(null);
    },
    onError: () => toast.error('Gagal menyimpan tes'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PsychologyTest.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['psychologyTests']);
      queryClient.invalidateQueries(['psychologyQuestions']);
      queryClient.invalidateQueries(['psychologyResults']);
      toast.success('Tes berhasil dihapus');
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.PsychologyTest.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(['psychologyTests']);
      queryClient.invalidateQueries(['activePsychologyTests']);
      toast.success('Status tes diperbarui');
    },
  });

  const seedDefaultMutation = useMutation({
    mutationFn: async () => {
      const test = await base44.entities.PsychologyTest.create({
        judul_tes: 'Tes Kecerdasan Majemuk',
        deskripsi: 'Tes untuk mengidentifikasi jenis kecerdasan dominan berdasarkan teori Multiple Intelligences (Howard Gardner).',
        durasi_menit: 30,
        jenis_tes: 'Multiple Intelligences',
        status: 'Aktif',
      });
      const questions = DEFAULT_QUESTIONS.map((q, i) => ({
        test_id: test.id,
        teks_soal: q.teks_soal,
        aspek: q.aspek,
        urutan: i + 1,
      }));
      await base44.entities.PsychologyQuestion.bulkCreate(questions);
      return test;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['psychologyTests']);
      queryClient.invalidateQueries(['activePsychologyTests']);
      queryClient.invalidateQueries(['psychologyQuestions']);
      toast.success(`Tes default berhasil dibuat dengan ${DEFAULT_QUESTIONS.length} soal`);
    },
    onError: () => toast.error('Gagal membuat tes default'),
  });

  const handleEdit = (test) => {
    setEditing(test);
    setFormData({ judul_tes: test.judul_tes || '', deskripsi: test.deskripsi || '', durasi_menit: test.durasi_menit || 30, jenis_tes: test.jenis_tes || 'Multiple Intelligences' });
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditing(null);
    setFormData({ judul_tes: '', deskripsi: '', durasi_menit: 30, jenis_tes: 'Multiple Intelligences' });
    setShowForm(true);
  };

  const handleSubmit = () => {
    if (!formData.judul_tes.trim()) { toast.error('Judul tes wajib diisi'); return; }
    saveMutation.mutate(formData);
  };

  const handleDelete = (test) => {
    setDeleteTarget(test);
  };

  const confirmDelete = () => {
    if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
    setDeleteTarget(null);
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-gray-800">Daftar Tes Psikologi</h3>
        <div className="flex gap-2">
          {tests.length === 0 && (
            <Button onClick={() => seedDefaultMutation.mutate()} disabled={seedDefaultMutation.isPending} variant="outline" className="gap-2">
              <Sparkles className="w-4 h-4" />
              {seedDefaultMutation.isPending ? 'Membuat...' : 'Buat Tes Default'}
            </Button>
          )}
          {canCreate && (
            <Button onClick={handleAdd} className="gap-2">
              <Plus className="w-4 h-4" />
              Tambah Tes
            </Button>
          )}
        </div>
      </div>

      {tests.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            <p className="mb-2">Belum ada tes psikologi.</p>
            <p className="text-sm">Klik "Buat Tes Default" untuk membuat tes kecerdasan majemuk dengan {DEFAULT_QUESTIONS.length} soal siap pakai.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {tests.map(test => (
            <Card key={test.id}>
              <CardContent className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gray-800">{test.judul_tes}</h4>
                      <Badge variant={test.status === 'Aktif' ? 'default' : 'secondary'} className={test.status === 'Aktif' ? 'bg-green-100 text-green-700' : ''}>
                        {test.status}
                      </Badge>
                    </div>
                    {test.deskripsi && <p className="text-sm text-gray-500 mb-1">{test.deskripsi}</p>}
                    <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                      <span>⏱ {test.durasi_menit || 30} menit</span>
                      <span>📋 {test.jenis_tes}</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {canEdit && (
                      <Button size="icon" variant="ghost" onClick={() => toggleStatusMutation.mutate({ id: test.id, status: test.status === 'Aktif' ? 'Draft' : 'Aktif' })} title={test.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}>
                        <Power className={`w-4 h-4 ${test.status === 'Aktif' ? 'text-green-600' : 'text-gray-400'}`} />
                      </Button>
                    )}
                    {canEdit && (
                      <Button size="icon" variant="ghost" onClick={() => handleEdit(test)} title="Edit">
                        <Pencil className="w-4 h-4" />
                      </Button>
                    )}
                    {canDelete && (
                      <Button size="icon" variant="ghost" onClick={() => handleDelete(test)} title="Hapus" className="text-red-500 hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Tes' : 'Tambah Tes'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Judul Tes *</Label>
              <Input value={formData.judul_tes} onChange={e => setFormData({ ...formData, judul_tes: e.target.value })} placeholder="Contoh: Tes Kecerdasan Majemuk" />
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Textarea value={formData.deskripsi} onChange={e => setFormData({ ...formData, deskripsi: e.target.value })} placeholder="Deskripsi tes" rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Durasi (menit)</Label>
                <Input type="number" value={formData.durasi_menit} onChange={e => setFormData({ ...formData, durasi_menit: parseInt(e.target.value) || 30 })} />
              </div>
              <div>
                <Label>Jenis Tes</Label>
                <Select value={formData.jenis_tes} onValueChange={v => setFormData({ ...formData, jenis_tes: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Multiple Intelligences">Multiple Intelligences</SelectItem>
                    <SelectItem value="Gaya Belajar">Gaya Belajar</SelectItem>
                    <SelectItem value="Kepribadian">Kepribadian</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
            <Button onClick={handleSubmit} disabled={saveMutation.isPending}>{saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Tes?</AlertDialogTitle>
            <AlertDialogDescription>
              Tes "{deleteTarget?.judul_tes}" beserta semua soal dan hasil tes terkait akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Batal</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMutation.isPending}
              onClick={(e) => { e.preventDefault(); confirmDelete(); }}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteMutation.isPending ? 'Menghapus...' : 'Ya, Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}