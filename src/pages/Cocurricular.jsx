import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const initialFormState = {
  nama_kokurikuler: '',
  pembina_id: '',
  hari: '',
  jam_mulai: '',
  jam_selesai: '',
  tempat: '',
  deskripsi: ''
};

export default function Cocurricular() {
  const { canCreate, canEdit, canDelete } = usePageLock('cocurricular');
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const queryClient = useQueryClient();

  const { data: cocurriculars = [], isLoading } = useQuery({
    queryKey: ['cocurriculars'],
    queryFn: () => base44.entities.Cocurricular.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.Cocurricular.update(id, data), {
        title: 'Memperbarui Kokurikuler',
        successMessage: 'Kokurikuler berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['cocurriculars'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Cocurricular.create(data), {
        title: 'Menambah Kokurikuler',
        successMessage: 'Kokurikuler berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['cocurriculars'] }); handleClose(); }
      });
    }
  };

  const handleDeleteCocurricular = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.Cocurricular.delete(id), {
        title: 'Menghapus Kokurikuler',
        successMessage: 'Kokurikuler berhasil dihapus',
        errorMessage: 'Gagal menghapus data. Data ini mungkin masih digunakan di tempat lain.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cocurriculars'] })
      });
    } catch (error) {
      console.error('Error deleting cocurricular:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (item) => {
    setFormData(item);
    setEditingId(item.id);
    setIsOpen(true);
  };

  const handleDelete = (item) => {
    setSelectedItem(item);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const getTeacherName = (teacherId) => teachers.find(t => t.id === teacherId)?.nama || '-';

  const columns = [
    { header: 'Nama Kokurikuler', accessor: 'nama_kokurikuler' },
    { header: 'Pembina', accessor: 'pembina_id', render: (row) => getTeacherName(row.pembina_id) },
    { header: 'Hari', accessor: 'hari' },
    { header: 'Waktu', accessor: 'jam_mulai', render: (row) => `${row.jam_mulai || '-'} - ${row.jam_selesai || '-'}` },
    { header: 'Tempat', accessor: 'tempat' }
  ];

  return (
    <div>
      <PageHeader 
        title="📖 Kokurikuler" 
        description="Kelola kegiatan kokurikuler"
        actions={
          canCreate && (
            <Button onClick={() => setIsOpen(true)} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Tambah Kokurikuler
            </Button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={cocurriculars}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        emptyMessage="Belum ada data kokurikuler"
      />

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Kokurikuler' : 'Tambah Kokurikuler'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Nama Kokurikuler *</Label>
              <Input
                value={formData.nama_kokurikuler}
                onChange={(e) => setFormData({...formData, nama_kokurikuler: e.target.value})}
                required
              />
            </div>
            <div>
              <Label>Pembina</Label>
              <Select value={formData.pembina_id} onValueChange={(v) => setFormData({...formData, pembina_id: v})}>
                <SelectTrigger><SelectValue placeholder="Pilih Pembina" /></SelectTrigger>
                <SelectContent>
                  {teachers.map((teacher) => (
                    <SelectItem key={teacher.id} value={teacher.id}>{teacher.nama}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Hari *</Label>
              <Select value={formData.hari} onValueChange={(v) => setFormData({...formData, hari: v})} required>
                <SelectTrigger><SelectValue placeholder="Pilih Hari" /></SelectTrigger>
                <SelectContent>
                  {DAYS.map((day) => (
                    <SelectItem key={day} value={day}>{day}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Jam Mulai</Label>
                <Input
                  type="time"
                  value={formData.jam_mulai}
                  onChange={(e) => setFormData({...formData, jam_mulai: e.target.value})}
                />
              </div>
              <div>
                <Label>Jam Selesai</Label>
                <Input
                  type="time"
                  value={formData.jam_selesai}
                  onChange={(e) => setFormData({...formData, jam_selesai: e.target.value})}
                />
              </div>
            </div>
            <div>
              <Label>Tempat</Label>
              <Input
                value={formData.tempat}
                onChange={(e) => setFormData({...formData, tempat: e.target.value})}
              />
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Textarea
                value={formData.deskripsi}
                onChange={(e) => setFormData({...formData, deskripsi: e.target.value})}
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
                {editingId ? 'Simpan' : 'Tambah'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kokurikuler?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus kokurikuler "{selectedItem?.nama_kokurikuler}"?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteCocurricular(selectedItem?.id)}
              className="bg-red-600 hover:bg-red-700"
              disabled={isProcessing}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <LoadingOverlay {...loadingState} />
    </div>
  );
}