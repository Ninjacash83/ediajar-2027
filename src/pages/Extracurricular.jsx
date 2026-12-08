import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const initialFormState = {
  nama_ekskul: '',
  pembina_id: '',
  hari: '',
  jam_mulai: '',
  jam_selesai: '',
  tempat: '',
  deskripsi: ''
};

export default function Extracurricular() {
  const { canCreate, canEdit, canDelete } = usePageLock('extracurricular');
  const { schoolWord } = useSchoolType();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);

  const queryClient = useQueryClient();

  const { data: extracurriculars = [], isLoading } = useQuery({
    queryKey: ['extracurriculars'],
    queryFn: () => base44.entities.Extracurricular.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.Extracurricular.update(id, data), {
        title: 'Memperbarui Ekstrakurikuler',
        successMessage: 'Ekstrakurikuler berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['extracurriculars'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Extracurricular.create(data), {
        title: 'Menambah Ekstrakurikuler',
        successMessage: 'Ekstrakurikuler berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['extracurriculars'] }); handleClose(); }
      });
    }
  };

  const handleDeleteExtracurricular = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.Extracurricular.delete(id), {
        title: 'Menghapus Ekstrakurikuler',
        successMessage: 'Ekstrakurikuler berhasil dihapus',
        errorMessage: 'Gagal menghapus data. Data ini mungkin masih digunakan di tempat lain.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['extracurriculars'] })
      });
    } catch (error) {
      console.error('Error deleting extracurricular:', error);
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
    {
      header: 'Nama Ekstrakurikuler',
      accessor: 'nama_ekskul',
      render: (row) => <span className="font-semibold">{row.nama_ekskul}</span>
    },
    {
      header: 'Pembina',
      accessor: 'pembina_id',
      render: (row) => getTeacherName(row.pembina_id)
    },
    {
      header: 'Jadwal',
      accessor: 'hari',
      render: (row) => (
        <div>
          <Badge variant="outline">{row.hari}</Badge>
          {row.jam_mulai && row.jam_selesai && (
            <div className="text-xs text-gray-500 mt-1">{row.jam_mulai} - {row.jam_selesai}</div>
          )}
        </div>
      )
    },
    {
      header: 'Tempat',
      accessor: 'tempat',
      render: (row) => row.tempat || '-'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader 
          title="🏅 Ekstrakurikuler" 
          description={`Kelola kegiatan ekstrakurikuler ${schoolWord.toLowerCase()}`}
          actions={
            canCreate && (
              <Button onClick={() => setIsOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Ekstrakurikuler
              </Button>
            )
          }
        />

        <DataTable 
          columns={columns}
          data={extracurriculars}
          isLoading={isLoading}
          onEdit={canEdit ? handleEdit : undefined}
          onDelete={canDelete ? handleDelete : undefined}
        />

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Ekstrakurikuler' : 'Tambah Ekstrakurikuler Baru'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Nama Ekstrakurikuler *</Label>
                <Input value={formData.nama_ekskul} onChange={(e) => setFormData({...formData, nama_ekskul: e.target.value})} required />
              </div>
              <div>
                <Label>Pembina</Label>
                <Select value={formData.pembina_id} onValueChange={(v) => setFormData({...formData, pembina_id: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih Pembina" /></SelectTrigger>
                  <SelectContent>
                    {teachers.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Hari *</Label>
                <Select value={formData.hari} onValueChange={(v) => setFormData({...formData, hari: v})}>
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
                  <Input type="time" value={formData.jam_mulai} onChange={(e) => setFormData({...formData, jam_mulai: e.target.value})} />
                </div>
                <div>
                  <Label>Jam Selesai</Label>
                  <Input type="time" value={formData.jam_selesai} onChange={(e) => setFormData({...formData, jam_selesai: e.target.value})} />
                </div>
              </div>
              <div>
                <Label>Tempat</Label>
                <Input value={formData.tempat} onChange={(e) => setFormData({...formData, tempat: e.target.value})} />
              </div>
              <div>
                <Label>Deskripsi</Label>
                <Textarea value={formData.deskripsi} onChange={(e) => setFormData({...formData, deskripsi: e.target.value})} />
              </div>
              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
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
              <AlertDialogTitle>Hapus Ekstrakurikuler?</AlertDialogTitle>
              <AlertDialogDescription>
                Anda yakin ingin menghapus ekstrakurikuler "{selectedItem?.nama_ekskul}"?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction onClick={() => handleDeleteExtracurricular(selectedItem?.id)} className="bg-red-600 hover:bg-red-700" disabled={isProcessing}>
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <LoadingOverlay {...loadingState} />
      </div>
    </div>
  );
}