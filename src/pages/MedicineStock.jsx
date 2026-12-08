import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Package, Plus, AlertTriangle, Search, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';

export default function MedicineStock() {
  const { canCreate, canEdit, canDelete } = usePageLock('medicine_stock');
  const { uksWord } = useSchoolType();
  const [showForm, setShowForm] = useState(false);
  const [editingStock, setEditingStock] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    nama_obat: '',
    jenis_obat: 'Tablet',
    kategori: 'Obat Bebas',
    satuan: 'Strip',
    stok: 0,
    stok_minimum: 5,
    tanggal_kadaluarsa: '',
    no_batch: '',
    lokasi_penyimpanan: '',
    harga_satuan: '',
    supplier: '',
    indikasi: '',
    dosis: '',
    catatan: '',
  });

  const { data: stocks = [], isLoading } = useQuery({
    queryKey: ['medicineStocks'],
    queryFn: () => base44.entities.MedicineStock.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.MedicineStock.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicineStocks'] });
      toast.success('Stok obat berhasil ditambahkan');
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MedicineStock.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicineStocks'] });
      toast.success('Stok obat berhasil diupdate');
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.MedicineStock.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicineStocks'] });
      toast.success('Stok obat berhasil dihapus');
    },
    onError: (error) => {
      console.error('Error deleting medicine stock:', error);
      toast.error('Gagal menghapus stok obat.');
    }
  });

  const resetForm = () => {
    setFormData({
      nama_obat: '',
      jenis_obat: 'Tablet',
      kategori: 'Obat Bebas',
      satuan: 'Strip',
      stok: 0,
      stok_minimum: 5,
      tanggal_kadaluarsa: '',
      no_batch: '',
      lokasi_penyimpanan: '',
      harga_satuan: '',
      supplier: '',
      indikasi: '',
      dosis: '',
      catatan: '',
    });
    setEditingStock(null);
    setShowForm(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      stok: parseInt(formData.stok) || 0,
      stok_minimum: parseInt(formData.stok_minimum) || 5,
      harga_satuan: formData.harga_satuan ? parseFloat(formData.harga_satuan) : null,
    };
    
    if (editingStock) {
      updateMutation.mutate({ id: editingStock.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleEdit = (stock) => {
    setEditingStock(stock);
    setFormData(stock);
    setShowForm(true);
  };

  const handleDelete = (row) => {
    setDeleteId(row.id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId);
      setShowDeleteDialog(false);
      setDeleteId(null);
    }
  };

  const filteredStocks = stocks.filter((stock) =>
    stock.nama_obat.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockItems = stocks.filter(s => s.stok <= s.stok_minimum);

  const handlePrintPDF = () => {
    const headers = ['Nama Obat', 'Jenis', 'Stok', 'Kadaluarsa', 'Lokasi'];
    const rows = filteredStocks.map((item) => [
      item.nama_obat || '-',
      item.jenis_obat || '-',
      `${item.stok} ${item.satuan}`,
      item.tanggal_kadaluarsa ? format(new Date(item.tanggal_kadaluarsa), 'dd/MM/yyyy') : '-',
      item.lokasi_penyimpanan || '-'
    ]);
    exportTableToPDF(`Stok Obat ${uksWord}`, headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { header: 'Nama Obat', accessor: 'nama_obat' },
    { header: 'Jenis', accessor: 'jenis_obat' },
    { 
      header: 'Stok', 
      render: (row) => (
        <div className="flex items-center gap-2">
          <span className={row.stok <= row.stok_minimum ? 'text-red-600 font-semibold' : ''}>
            {row.stok} {row.satuan}
          </span>
          {row.stok <= row.stok_minimum && (
            <AlertTriangle className="w-4 h-4 text-red-600" />
          )}
        </div>
      )
    },
    { 
      header: 'Kadaluarsa', 
      render: (row) => row.tanggal_kadaluarsa ? format(new Date(row.tanggal_kadaluarsa), 'dd/MM/yyyy') : '-'
    },
    { header: 'Lokasi', render: (row) => row.lokasi_penyimpanan || '-' },
  ];

  return (
    <div>
      <PageHeader
        title={`Stok Obat ${uksWord}`}
        description="Manajemen persediaan obat dan alat kesehatan"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrintPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Stok
              </Button>
            )}
          </div>
        }
      />

      {lowStockItems.length > 0 && (
        <Card className="mb-6 border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <div>
                <p className="font-semibold text-red-900">Peringatan Stok Menipis</p>
                <p className="text-sm text-red-700">
                  {lowStockItems.length} obat memiliki stok di bawah batas minimum
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex gap-2 items-center">
            <Search className="w-5 h-5 text-gray-400" />
            <Input
              placeholder="Cari nama obat..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-md"
            />
          </div>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={filteredStocks}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
      />

      <Dialog open={showForm} onOpenChange={resetForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingStock ? 'Edit Stok Obat' : 'Tambah Stok Obat'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Nama Obat *</Label>
              <Input
                value={formData.nama_obat}
                onChange={(e) => setFormData({ ...formData, nama_obat: e.target.value })}
                placeholder="Contoh: Paracetamol 500mg"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Jenis Obat *</Label>
                <Select
                  value={formData.jenis_obat}
                  onValueChange={(value) => setFormData({ ...formData, jenis_obat: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tablet">Tablet</SelectItem>
                    <SelectItem value="Kapsul">Kapsul</SelectItem>
                    <SelectItem value="Sirup">Sirup</SelectItem>
                    <SelectItem value="Salep">Salep</SelectItem>
                    <SelectItem value="Tetes">Tetes</SelectItem>
                    <SelectItem value="Plester">Plester</SelectItem>
                    <SelectItem value="Perban">Perban</SelectItem>
                    <SelectItem value="Antiseptik">Antiseptik</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Kategori</Label>
                <Select
                  value={formData.kategori}
                  onValueChange={(value) => setFormData({ ...formData, kategori: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Obat Bebas">Obat Bebas</SelectItem>
                    <SelectItem value="Obat Bebas Terbatas">Obat Bebas Terbatas</SelectItem>
                    <SelectItem value="Obat Keras">Obat Keras</SelectItem>
                    <SelectItem value="Alat Kesehatan">Alat Kesehatan</SelectItem>
                    <SelectItem value="P3K">P3K</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Stok *</Label>
                <Input
                  type="number"
                  value={formData.stok}
                  onChange={(e) => setFormData({ ...formData, stok: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label>Stok Minimum</Label>
                <Input
                  type="number"
                  value={formData.stok_minimum}
                  onChange={(e) => setFormData({ ...formData, stok_minimum: e.target.value })}
                />
              </div>

              <div>
                <Label>Satuan</Label>
                <Select
                  value={formData.satuan}
                  onValueChange={(value) => setFormData({ ...formData, satuan: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Strip">Strip</SelectItem>
                    <SelectItem value="Box">Box</SelectItem>
                    <SelectItem value="Botol">Botol</SelectItem>
                    <SelectItem value="Tube">Tube</SelectItem>
                    <SelectItem value="Pcs">Pcs</SelectItem>
                    <SelectItem value="Pack">Pack</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tanggal Kadaluarsa</Label>
                <Input
                  type="date"
                  value={formData.tanggal_kadaluarsa}
                  onChange={(e) => setFormData({ ...formData, tanggal_kadaluarsa: e.target.value })}
                />
              </div>

              <div>
                <Label>No. Batch</Label>
                <Input
                  value={formData.no_batch}
                  onChange={(e) => setFormData({ ...formData, no_batch: e.target.value })}
                  placeholder="Nomor batch produksi"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Lokasi Penyimpanan</Label>
                <Input
                  value={formData.lokasi_penyimpanan}
                  onChange={(e) => setFormData({ ...formData, lokasi_penyimpanan: e.target.value })}
                  placeholder="Rak A, Lemari 1, dll"
                />
              </div>

              <div>
                <Label>Harga Satuan</Label>
                <Input
                  type="number"
                  value={formData.harga_satuan}
                  onChange={(e) => setFormData({ ...formData, harga_satuan: e.target.value })}
                  placeholder="Harga per satuan"
                />
              </div>
            </div>

            <div>
              <Label>Supplier</Label>
              <Input
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                placeholder="Nama toko/apotek"
              />
            </div>

            <div>
              <Label>Indikasi/Kegunaan</Label>
              <Textarea
                value={formData.indikasi}
                onChange={(e) => setFormData({ ...formData, indikasi: e.target.value })}
                placeholder="Untuk mengobati..."
              />
            </div>

            <div>
              <Label>Dosis</Label>
              <Input
                value={formData.dosis}
                onChange={(e) => setFormData({ ...formData, dosis: e.target.value })}
                placeholder="Contoh: 3x sehari setelah makan"
              />
            </div>

            <div>
              <Label>Catatan</Label>
              <Textarea
                value={formData.catatan}
                onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                placeholder="Catatan tambahan"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600">
                {editingStock ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Stok Obat"
        description="Apakah Anda yakin ingin menghapus stok obat ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}