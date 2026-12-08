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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

const initialFormState = {
  nama_sarana: '',
  kategori: 'Ruang Kelas',
  kondisi: 'Baik',
  luas: '',
  kapasitas: '',
  lokasi: '',
  keterangan: ''
};

const KONDISI_COLORS = {
  'Baik': 'bg-green-100 text-green-700',
  'Rusak Ringan': 'bg-yellow-100 text-yellow-700',
  'Rusak Berat': 'bg-red-100 text-red-700'
};

export default function Facilities() {
  const { canCreate, canEdit, canDelete } = usePageLock('facilities');
  const { schoolWord } = useSchoolType();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterKategori, setFilterKategori] = useState('');

  const queryClient = useQueryClient();

  const { data: facilities = [], isLoading } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => base44.entities.Facility.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.Facility.update(id, data), {
        title: 'Memperbarui Sarana Prasarana',
        successMessage: 'Data sarana prasarana berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['facilities'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Facility.create(data), {
        title: 'Menambah Sarana Prasarana',
        successMessage: 'Data sarana prasarana berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['facilities'] }); handleClose(); }
      });
    }
  };

  const handleDeleteFacility = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.Facility.delete(id), {
        title: 'Menghapus Sarana Prasarana',
        successMessage: 'Data sarana prasarana berhasil dihapus',
        errorMessage: 'Gagal menghapus data. Data ini mungkin masih digunakan di tempat lain.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['facilities'] })
      });
    } catch (error) {
      console.error('Error deleting facility:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (facility) => {
    setFormData(facility);
    setEditingId(facility.id);
    setIsOpen(true);
  };

  const handleDelete = (facility) => {
    setSelectedFacility(facility);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const filteredFacilities = facilities.filter(f => 
    !filterKategori || f.kategori === filterKategori
  );

  const handlePrintPDF = () => {
    const headers = ['No', 'Nama Sarana', 'Kategori', 'Kondisi', 'Luas', 'Kapasitas', 'Lokasi', 'Keterangan'];
    const rows = filteredFacilities.map((facility, idx) => [
      idx + 1,
      facility.nama_sarana,
      facility.kategori,
      facility.kondisi,
      facility.luas ? `${facility.luas} m²` : '-',
      facility.kapasitas || '-',
      facility.lokasi || '-',
      facility.keterangan || '-'
    ]);
    exportTableToPDF('Data Sarana Prasarana', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { header: 'Nama Sarana', accessor: 'nama_sarana' },
    { 
      header: 'Kategori', 
      accessor: 'kategori',
      render: (row) => <Badge variant="outline">{row.kategori}</Badge>
    },
    { 
      header: 'Kondisi', 
      accessor: 'kondisi',
      render: (row) => <Badge className={KONDISI_COLORS[row.kondisi]}>{row.kondisi}</Badge>
    },
    { header: 'Luas', accessor: 'luas', render: (row) => row.luas ? `${row.luas} m²` : '-' },
    { header: 'Kapasitas', accessor: 'kapasitas', render: (row) => row.kapasitas || '-' },
    { header: 'Lokasi', accessor: 'lokasi', render: (row) => row.lokasi || '-' }
  ];

  return (
    <div>
      <PageHeader 
        title="Data Sarana Prasarana" 
        description={`Kelola data sarana dan prasarana ${schoolWord.toLowerCase()}`}
        actions={
          <>
            <Button onClick={handlePrintPDF} variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setIsOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Sarana Prasarana
              </Button>
            )}
          </>
        }
      />

      <div className="mb-4">
        <Select value={filterKategori} onValueChange={setFilterKategori}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Filter Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={null}>Semua Kategori</SelectItem>
            <SelectItem value="Ruang Kelas">Ruang Kelas</SelectItem>
            <SelectItem value="Ruang Kepala Sekolah">Ruang Kepala Sekolah</SelectItem>
            <SelectItem value="Ruang Guru">Ruang Guru</SelectItem>
            <SelectItem value="Ruang Tata Usaha">Ruang Tata Usaha</SelectItem>
            <SelectItem value="Laboratorium IPA">Laboratorium IPA</SelectItem>
            <SelectItem value="Laboratorium Komputer">Laboratorium Komputer</SelectItem>
            <SelectItem value="Laboratorium Bahasa">Laboratorium Bahasa</SelectItem>
            <SelectItem value="Perpustakaan">Perpustakaan</SelectItem>
            <SelectItem value="Ruang UKS">Ruang UKS</SelectItem>
            <SelectItem value="Ruang OSIS">Ruang OSIS</SelectItem>
            <SelectItem value="Toilet Guru">Toilet Guru</SelectItem>
            <SelectItem value="Toilet Siswa">Toilet Siswa</SelectItem>
            <SelectItem value="Ruang BK">Ruang BK</SelectItem>
            <SelectItem value="Gedung Serba Guna (AULA)">Gedung Serba Guna (AULA)</SelectItem>
            <SelectItem value="Masjid/Mushola">Masjid/Mushola</SelectItem>
            <SelectItem value="Ruang Olahraga">Ruang Olahraga</SelectItem>
            <SelectItem value="Kantin">Kantin</SelectItem>
            <SelectItem value="Pos Satpam">Pos Satpam</SelectItem>
            <SelectItem value="Lapangan">Lapangan</SelectItem>
            <SelectItem value="Parkir">Parkir</SelectItem>
            <SelectItem value="Gudang">Gudang</SelectItem>
            <SelectItem value="Lainnya">Lainnya</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={filteredFacilities}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        emptyMessage="Belum ada data sarana prasarana"
      />

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Sarana Prasarana' : 'Tambah Sarana Prasarana'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>Nama Sarana/Prasarana *</Label>
                <Input
                  value={formData.nama_sarana}
                  onChange={(e) => setFormData({...formData, nama_sarana: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Kategori *</Label>
                <Select value={formData.kategori} onValueChange={(v) => setFormData({...formData, kategori: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ruang Kelas">Ruang Kelas</SelectItem>
                    <SelectItem value="Ruang Kepala Sekolah">Ruang Kepala Sekolah</SelectItem>
                    <SelectItem value="Ruang Guru">Ruang Guru</SelectItem>
                    <SelectItem value="Ruang Tata Usaha">Ruang Tata Usaha</SelectItem>
                    <SelectItem value="Laboratorium IPA">Laboratorium IPA</SelectItem>
                    <SelectItem value="Laboratorium Komputer">Laboratorium Komputer</SelectItem>
                    <SelectItem value="Laboratorium Bahasa">Laboratorium Bahasa</SelectItem>
                    <SelectItem value="Perpustakaan">Perpustakaan</SelectItem>
                    <SelectItem value="Ruang UKS">Ruang UKS</SelectItem>
                    <SelectItem value="Ruang OSIS">Ruang OSIS</SelectItem>
                    <SelectItem value="Toilet Guru">Toilet Guru</SelectItem>
                    <SelectItem value="Toilet Siswa">Toilet Siswa</SelectItem>
                    <SelectItem value="Ruang BK">Ruang BK</SelectItem>
                    <SelectItem value="Gedung Serba Guna (AULA)">Gedung Serba Guna (AULA)</SelectItem>
                    <SelectItem value="Masjid/Mushola">Masjid/Mushola</SelectItem>
                    <SelectItem value="Ruang Olahraga">Ruang Olahraga</SelectItem>
                    <SelectItem value="Kantin">Kantin</SelectItem>
                    <SelectItem value="Pos Satpam">Pos Satpam</SelectItem>
                    <SelectItem value="Lapangan">Lapangan</SelectItem>
                    <SelectItem value="Parkir">Parkir</SelectItem>
                    <SelectItem value="Gudang">Gudang</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Kondisi *</Label>
                <Select value={formData.kondisi} onValueChange={(v) => setFormData({...formData, kondisi: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Baik">Baik</SelectItem>
                    <SelectItem value="Rusak Ringan">Rusak Ringan</SelectItem>
                    <SelectItem value="Rusak Berat">Rusak Berat</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Luas (m²)</Label>
                <Input
                  value={formData.luas}
                  onChange={(e) => setFormData({...formData, luas: e.target.value})}
                  placeholder="Contoh: 64"
                />
              </div>
              <div>
                <Label>Kapasitas</Label>
                <Input
                  value={formData.kapasitas}
                  onChange={(e) => setFormData({...formData, kapasitas: e.target.value})}
                  placeholder="Contoh: 32 siswa"
                />
              </div>
              <div className="col-span-2">
                <Label>Lokasi</Label>
                <Input
                  value={formData.lokasi}
                  onChange={(e) => setFormData({...formData, lokasi: e.target.value})}
                  placeholder="Contoh: Lantai 1"
                />
              </div>
              <div className="col-span-2">
                <Label>Keterangan</Label>
                <Textarea
                  value={formData.keterangan}
                  onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
                {editingId ? 'Simpan Perubahan' : 'Tambah'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Sarana Prasarana?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus {selectedFacility?.nama_sarana}? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteFacility(selectedFacility?.id)}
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