import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, MapPin, Phone, User } from 'lucide-react';
import { toast } from 'sonner';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const initialFormState = {
  nama_wilayah: '',
  alamat: '',
  koordinator_id: '',
  koordinator: '',
  kontak: ''
};

export default function Regions() {
  const { canCreate, canEdit, canDelete } = usePageLock('regions');
  const { isPKBM, enableWilayah } = useSchoolTerminology();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);

  const queryClient = useQueryClient();

  const { data: regions = [], isLoading } = useQuery({
    queryKey: ['regions'],
    queryFn: () => base44.entities.Region.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.Region.update(id, data), {
        title: 'Memperbarui Wilayah',
        successMessage: 'Wilayah berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['regions'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Region.create(data), {
        title: 'Menambah Wilayah',
        successMessage: 'Wilayah berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['regions'] }); handleClose(); }
      });
    }
  };

  const handleDeleteRegion = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.Region.delete(id), {
        title: 'Menghapus Wilayah',
        successMessage: 'Wilayah berhasil dihapus',
        errorMessage: 'Gagal menghapus wilayah. Wilayah ini mungkin masih memiliki kelompok belajar.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['regions'] })
      });
    } catch (error) {
      console.error('Error deleting region:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (region) => {
    setFormData(region);
    setEditingId(region.id);
    setIsOpen(true);
  };

  const handleDelete = (region) => {
    setSelectedRegion(region);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const getClassCount = (regionId) => {
    return classes.filter(c => c.region_id === regionId).length;
  };

  const columns = [
    { header: 'Nama Wilayah', accessor: 'nama_wilayah' },
    { header: 'Alamat', render: (row) => (
      <span className="text-sm text-gray-600">{row.alamat || '-'}</span>
    )},
    { header: 'Koordinator', render: (row) => (
      <span className="text-sm text-gray-600 flex items-center gap-1">
        <User className="w-3 h-3 text-gray-400" />
        {row.koordinator || '-'}
      </span>
    )},
    { header: 'Kontak', render: (row) => (
      <span className="text-sm text-gray-600 flex items-center gap-1">
        <Phone className="w-3 h-3 text-gray-400" />
        {row.kontak || '-'}
      </span>
    )},
    { header: 'Jumlah Kelompok', render: (row) => (
      <Badge>{getClassCount(row.id)} Kelompok</Badge>
    )}
  ];

  if (!isPKBM) {
    return (
      <div>
        <PageHeader
          title="Data Wilayah"
          description="Fitur ini hanya tersedia untuk PKBM"
        />
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <MapPin className="w-12 h-12 mb-3 opacity-50" />
          <p>Fitur wilayah hanya berlaku untuk jenis sekolah PKBM.</p>
        </div>
      </div>
    );
  }

  if (!enableWilayah) {
    return (
      <div>
        <PageHeader
          title="Data Wilayah"
          description="Fitur wilayah belum diaktifkan"
        />
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <MapPin className="w-12 h-12 mb-3 opacity-50" />
          <p>Aktifkan fitur wilayah di Profil Sekolah untuk mengelola data wilayah.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Data Wilayah"
        description={`Total ${regions.length} wilayah`}
        actions={
          canCreate && (
            <Button onClick={() => setIsOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="w-4 h-4 mr-2" />
              Tambah Wilayah
            </Button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={regions}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        emptyMessage="Belum ada data wilayah"
      />

      <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleClose(); else setIsOpen(true); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Wilayah' : 'Tambah Wilayah Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Nama Wilayah *</Label>
              <Input
                value={formData.nama_wilayah}
                onChange={(e) => setFormData({...formData, nama_wilayah: e.target.value})}
                placeholder="Contoh: Desa A, Desa B, dll"
                required
              />
            </div>
            <div>
              <Label>Alamat</Label>
              <Textarea
                value={formData.alamat}
                onChange={(e) => setFormData({...formData, alamat: e.target.value})}
                placeholder="Alamat lengkap wilayah"
                rows={2}
              />
            </div>
            <div>
              <Label>Koordinator Wilayah</Label>
              <Select
                value={formData.koordinator_id || 'none'}
                onValueChange={(val) => {
                  if (val === 'none') {
                    setFormData({...formData, koordinator_id: '', koordinator: '', kontak: ''});
                  } else {
                    const teacher = teachers.find(t => t.id === val);
                    setFormData({
                      ...formData,
                      koordinator_id: val,
                      koordinator: teacher?.nama || '',
                      kontak: teacher?.nomor_hp || ''
                    });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih guru koordinator" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">-- Tidak ada --</SelectItem>
                  {teachers.map(t => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.nama}{t.nomor_hp ? ` (${t.nomor_hp})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Kontak</Label>
              <Input
                value={formData.kontak}
                onChange={(e) => setFormData({...formData, kontak: e.target.value})}
                placeholder="Nomor HP/WA koordinator"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isProcessing}>
                {editingId ? 'Simpan Perubahan' : 'Tambah Wilayah'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Wilayah?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus wilayah "{selectedRegion?.nama_wilayah}"? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteRegion(selectedRegion?.id)}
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