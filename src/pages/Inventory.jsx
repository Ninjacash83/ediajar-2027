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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

const initialFormState = {
  kode_barang: '',
  nama_barang: '',
  kategori: 'Mebel',
  merk: '',
  jumlah: '',
  satuan: 'Unit',
  kondisi: 'Baik',
  tanggal_perolehan: '',
  harga_perolehan: '',
  lokasi: '',
  sumber_dana: '',
  keterangan: ''
};

const KONDISI_COLORS = {
  'Baik': 'bg-green-100 text-green-700',
  'Rusak Ringan': 'bg-yellow-100 text-yellow-700',
  'Rusak Berat': 'bg-red-100 text-red-700'
};

export default function Inventory() {
  const { canCreate, canEdit, canDelete } = usePageLock('inventory');
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterKategori, setFilterKategori] = useState('');
  const [filterLokasi, setFilterLokasi] = useState('');

  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['inventoryItems'],
    queryFn: () => base44.entities.InventoryItem.list()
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
      await updateWithProgress(id, data, (id, data) => base44.entities.InventoryItem.update(id, data), {
        title: 'Memperbarui Inventaris',
        successMessage: 'Data inventaris berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['inventoryItems'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.InventoryItem.create(data), {
        title: 'Menambah Inventaris',
        successMessage: 'Data inventaris berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['inventoryItems'] }); handleClose(); }
      });
    }
  };

  const handleDeleteItem = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.InventoryItem.delete(id), {
        title: 'Menghapus Inventaris',
        successMessage: 'Data inventaris berhasil dihapus',
        errorMessage: 'Gagal menghapus data. Data ini mungkin masih digunakan di tempat lain.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['inventoryItems'] })
      });
    } catch (error) {
      console.error('Error deleting inventory item:', error);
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
    const data = {
      ...formData,
      jumlah: parseFloat(formData.jumlah) || 0,
      harga_perolehan: parseFloat(formData.harga_perolehan) || 0
    };
    handleCreateOrUpdate(data, !!editingId, editingId);
  };

  // Daftar lokasi unik dari data
  const lokasiList = [...new Set(items.map(i => i.lokasi).filter(Boolean))].sort();

  const filteredItems = items.filter(item => 
    (!filterKategori || item.kategori === filterKategori) &&
    (!filterLokasi || item.lokasi === filterLokasi)
  );

  const formatRupiah = (value) => {
    if (!value) return '-';
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value);
  };

  const handlePrintPDF = () => {
    const title = filterLokasi ? `Inventaris Barang - ${filterLokasi}` : 'Inventaris Barang';
    const headers = ['No', 'Kode', 'Nama Barang', 'Kategori', 'Jumlah', 'Satuan', 'Kondisi', 'Harga', 'Lokasi'];
    const rows = filteredItems.map((item, idx) => [
      idx + 1,
      item.kode_barang || '-',
      item.nama_barang,
      item.kategori,
      item.jumlah,
      item.satuan,
      item.kondisi,
      formatRupiah(item.harga_perolehan),
      item.lokasi || '-'
    ]);
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { header: 'Kode', accessor: 'kode_barang', render: (row) => row.kode_barang || '-' },
    { header: 'Nama Barang', accessor: 'nama_barang' },
    { 
      header: 'Kategori', 
      accessor: 'kategori',
      render: (row) => <Badge variant="outline">{row.kategori}</Badge>
    },
    { 
      header: 'Jumlah', 
      accessor: 'jumlah',
      render: (row) => `${row.jumlah} ${row.satuan}`
    },
    { 
      header: 'Kondisi', 
      accessor: 'kondisi',
      render: (row) => <Badge className={KONDISI_COLORS[row.kondisi]}>{row.kondisi}</Badge>
    },
    { 
      header: 'Harga', 
      accessor: 'harga_perolehan',
      render: (row) => formatRupiah(row.harga_perolehan)
    },
    { header: 'Lokasi', accessor: 'lokasi', render: (row) => row.lokasi || '-' }
  ];

  return (
    <div>
      <PageHeader 
        title="Inventaris Barang" 
        description="Kelola data inventaris barang sekolah"
        actions={
          <>
            <Button onClick={handlePrintPDF} variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setIsOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Barang
              </Button>
            )}
          </>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <Select value={filterKategori} onValueChange={setFilterKategori}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={null}>Semua Kategori</SelectItem>
            <SelectItem value="Mebel">Mebel</SelectItem>
            <SelectItem value="Elektronik">Elektronik</SelectItem>
            <SelectItem value="Alat Tulis">Alat Tulis</SelectItem>
            <SelectItem value="Alat Olahraga">Alat Olahraga</SelectItem>
            <SelectItem value="Alat Praktikum">Alat Praktikum</SelectItem>
            <SelectItem value="Komputer">Komputer</SelectItem>
            <SelectItem value="Buku">Buku</SelectItem>
            <SelectItem value="Lainnya">Lainnya</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterLokasi} onValueChange={setFilterLokasi}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Filter Ruang/Lokasi" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={null}>Semua Ruang</SelectItem>
            {lokasiList.map(lokasi => (
              <SelectItem key={lokasi} value={lokasi}>{lokasi}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {filterLokasi && (
          <span className="self-center text-sm text-blue-600 font-medium">
            Menampilkan inventaris: <strong>{filterLokasi}</strong> ({filteredItems.length} barang)
          </span>
        )}
      </div>

      <DataTable
        columns={columns}
        data={filteredItems}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        emptyMessage="Belum ada data inventaris"
      />

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Inventaris' : 'Tambah Inventaris'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Kode Barang</Label>
                <Input
                  value={formData.kode_barang}
                  onChange={(e) => setFormData({...formData, kode_barang: e.target.value})}
                  placeholder="Contoh: INV-001"
                />
              </div>
              <div>
                <Label>Nama Barang *</Label>
                <Input
                  value={formData.nama_barang}
                  onChange={(e) => setFormData({...formData, nama_barang: e.target.value})}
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
                    <SelectItem value="Mebel">Mebel</SelectItem>
                    <SelectItem value="Elektronik">Elektronik</SelectItem>
                    <SelectItem value="Alat Tulis">Alat Tulis</SelectItem>
                    <SelectItem value="Alat Olahraga">Alat Olahraga</SelectItem>
                    <SelectItem value="Alat Praktikum">Alat Praktikum</SelectItem>
                    <SelectItem value="Komputer">Komputer</SelectItem>
                    <SelectItem value="Buku">Buku</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Merk/Brand</Label>
                <Input
                  value={formData.merk}
                  onChange={(e) => setFormData({...formData, merk: e.target.value})}
                />
              </div>
              <div>
                <Label>Jumlah *</Label>
                <Input
                  type="number"
                  value={formData.jumlah}
                  onChange={(e) => setFormData({...formData, jumlah: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Satuan *</Label>
                <Select value={formData.satuan} onValueChange={(v) => setFormData({...formData, satuan: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Unit">Unit</SelectItem>
                    <SelectItem value="Buah">Buah</SelectItem>
                    <SelectItem value="Set">Set</SelectItem>
                    <SelectItem value="Pcs">Pcs</SelectItem>
                    <SelectItem value="Pasang">Pasang</SelectItem>
                    <SelectItem value="Lusin">Lusin</SelectItem>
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
                <Label>Tanggal Perolehan</Label>
                <Input
                  type="date"
                  value={formData.tanggal_perolehan}
                  onChange={(e) => setFormData({...formData, tanggal_perolehan: e.target.value})}
                />
              </div>
              <div>
                <Label>Harga Perolehan (per unit)</Label>
                <Input
                  type="number"
                  value={formData.harga_perolehan}
                  onChange={(e) => setFormData({...formData, harga_perolehan: e.target.value})}
                  placeholder="0"
                />
              </div>
              <div>
                <Label>Sumber Dana</Label>
                <Select value={formData.sumber_dana} onValueChange={(v) => setFormData({...formData, sumber_dana: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih sumber dana" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="APBN">APBN</SelectItem>
                    <SelectItem value="APBD">APBD</SelectItem>
                    <SelectItem value="BOS">BOS</SelectItem>
                    <SelectItem value="Hibah">Hibah</SelectItem>
                    <SelectItem value="Swadaya">Swadaya</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>Lokasi</Label>
                <Input
                  value={formData.lokasi}
                  onChange={(e) => setFormData({...formData, lokasi: e.target.value})}
                  placeholder="Contoh: Ruang Kelas 7A"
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
            <AlertDialogTitle>Hapus Inventaris?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus {selectedItem?.nama_barang}? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteItem(selectedItem?.id)}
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