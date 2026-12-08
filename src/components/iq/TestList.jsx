import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, Power, Zap, Brain } from 'lucide-react';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import { DEFAULT_IQ_QUESTIONS } from '@/lib/iqData';

export default function TestList() {
  const { canCreate, canEdit, canDelete } = usePageLock('iq_test_admin');
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingTest, setEditingTest] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formData, setFormData] = useState({ judul_tes: '', deskripsi: '', durasi_menit: 30 });

  const { data: tests = [], isLoading } = useQuery({
    queryKey: ['iqTests'],
    queryFn: () => base44.entities.IQTest.list('-created_date'),
  });

  const { data: questionCounts = [] } = useQuery({
    queryKey: ['iqQuestionCounts'],
    queryFn: () => base44.entities.IQQuestion.list(),
  });

  const getQuestionCount = (testId) => questionCounts.filter(q => q.test_id === testId).length;

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.IQTest.create(data),
    onSuccess: () => { queryClient.invalidateQueries(['iqTests']); toast.success('Tes berhasil dibuat'); setShowForm(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.IQTest.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries(['iqTests']); toast.success('Tes berhasil diperbarui'); setShowForm(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.IQTest.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(['iqTests']); toast.success('Tes berhasil dihapus'); setDeleteTarget(null); },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.IQTest.update(id, { status }),
    onSuccess: () => { queryClient.invalidateQueries(['iqTests']); toast.success('Status tes diperbarui'); },
  });

  const seedDefaultMutation = useMutation({
    mutationFn: async () => {
      const test = await base44.entities.IQTest.create({
        judul_tes: 'Tes IQ Standar',
        deskripsi: 'Tes IQ dengan 25 soal siap pakai mencakup penalaran verbal, numerik, logis, spasial, dan pengenalan pola.',
        durasi_menit: 30,
        status: 'Aktif',
      });
      await base44.entities.IQQuestion.bulkCreate(
        DEFAULT_IQ_QUESTIONS.map((q, i) => ({ ...q, test_id: test.id, urutan: i + 1 }))
      );
      return test;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['iqTests']);
      queryClient.invalidateQueries(['iqQuestionCounts']);
      toast.success('Tes IQ Standar berhasil dibuat dengan 25 soal siap pakai!');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingTest) {
      updateMutation.mutate({ id: editingTest.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const openEdit = (test) => {
    setEditingTest(test);
    setFormData({ judul_tes: test.judul_tes, deskripsi: test.deskripsi || '', durasi_menit: test.durasi_menit || 30 });
    setShowForm(true);
  };

  const openCreate = () => {
    setEditingTest(null);
    setFormData({ judul_tes: '', deskripsi: '', durasi_menit: 30 });
    setShowForm(true);
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-cyan-200 border-t-cyan-600 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="text-sm text-gray-500">{tests.length} tes tersimpan</p>
        <div className="flex gap-2">
          {tests.length === 0 && (
            <Button onClick={() => seedDefaultMutation.mutate()} disabled={seedDefaultMutation.isPending} className="gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">
              <Zap className="w-4 h-4" />
              {seedDefaultMutation.isPending ? 'Membuat...' : 'Buat Tes IQ Standar (25 Soal)'}
            </Button>
          )}
          {canCreate && (
            <Button onClick={openCreate} variant="outline" className="gap-2">
              <Plus className="w-4 h-4" /> Buat Tes Manual
            </Button>
          )}
        </div>
      </div>

      {tests.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-gray-500">
          <Brain className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">Belum ada tes IQ</p>
          <p className="text-sm mt-1">Klik "Buat Tes IQ Standar" untuk membuat tes dengan 25 soal siap pakai.</p>
        </CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tests.map(test => (
            <Card key={test.id} className="overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-bold text-gray-800">{test.judul_tes}</h3>
                  <Badge variant={test.status === 'Aktif' ? 'default' : test.status === 'Selesai' ? 'secondary' : 'outline'} className={
                    test.status === 'Aktif' ? 'bg-green-100 text-green-700 border-green-200' :
                    test.status === 'Selesai' ? 'bg-gray-100 text-gray-600' : ''
                  }>{test.status}</Badge>
                </div>
                {test.deskripsi && <p className="text-sm text-gray-500 mb-3 line-clamp-2">{test.deskripsi}</p>}
                <div className="flex items-center gap-3 text-xs text-gray-400 mb-4">
                  <span>⏱ {test.durasi_menit || 30} menit</span>
                  <span>📋 {getQuestionCount(test.id)} soal</span>
                </div>
                <div className="flex gap-1">
                  {canEdit && (
                    <Button size="sm" variant="outline" onClick={() => openEdit(test)} className="gap-1 flex-1">
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </Button>
                  )}
                  {canEdit && (
                    <Button size="sm" variant="outline" onClick={() => toggleStatusMutation.mutate({
                      id: test.id,
                      status: test.status === 'Aktif' ? 'Draft' : 'Aktif'
                    })} className="gap-1" title="Toggle Status">
                      <Power className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  {canDelete && (
                    <Button size="sm" variant="outline" onClick={() => setDeleteTarget(test)} className="text-red-600 hover:bg-red-50 border-red-200">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTest ? 'Edit Tes IQ' : 'Buat Tes IQ Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Judul Tes *</Label>
              <Input value={formData.judul_tes} onChange={e => setFormData({ ...formData, judul_tes: e.target.value })} required className="mt-1" />
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Textarea value={formData.deskripsi} onChange={e => setFormData({ ...formData, deskripsi: e.target.value })} className="mt-1" rows={3} />
            </div>
            <div>
              <Label>Durasi (menit)</Label>
              <Input type="number" value={formData.durasi_menit} onChange={e => setFormData({ ...formData, durasi_menit: parseInt(e.target.value) || 30 })} className="mt-1" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {createMutation.isPending || updateMutation.isPending ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Tes IQ?</AlertDialogTitle>
            <AlertDialogDescription>
              Tes "{deleteTarget?.judul_tes}" akan dihapus permanen. Soal dan hasil tes terkait juga akan ikut terhapus.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(deleteTarget.id)} className="bg-red-600 hover:bg-red-700">
              Ya, Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}