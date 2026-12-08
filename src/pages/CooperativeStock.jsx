import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Package, AlertTriangle, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';

export default function CooperativeStock() {
  const { canCreate, canEdit, canDelete } = usePageLock('cooperative_stock');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    kode_produk: '',
    nama_produk: '',
    kategori: 'Alat Tulis',
    harga_beli: 0,
    harga_jual: 0,
    stok: 0,
    stok_minimum: 5,
    satuan: 'Pcs',
    status: 'Aktif'
  });

  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['cooperativeProducts'],
    queryFn: () => base44.entities.CooperativeProduct.list('-created_date')
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CooperativeProduct.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['cooperativeProducts']);
      toast.success('Produk berhasil ditambahkan');
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CooperativeProduct.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['cooperativeProducts']);
      toast.success('Produk berhasil diperbarui');
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CooperativeProduct.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['cooperativeProducts']);
      toast.success('Produk berhasil dihapus');
    }
  });

  const resetForm = () => {
    setFormData({
      kode_produk: '',
      nama_produk: '',
      kategori: 'Alat Tulis',
      harga_beli: 0,
      harga_jual: 0,
      stok: 0,
      stok_minimum: 5,
      satuan: 'Pcs',
      status: 'Aktif'
    });
    setEditingProduct(null);
    setShowForm(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData(product);
    setShowForm(true);
  };

  const handleDelete = (item) => {
    const id = typeof item === 'object' ? item.id : item;
    setDeleteId(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId);
      setShowDeleteDialog(false);
      setDeleteId(null);
    }
  };

  const filteredProducts = products.filter(p =>
    p.nama_produk?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.kode_produk?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockProducts = products.filter(p => p.stok <= p.stok_minimum);

  const handlePrintPDF = () => {
    const headers = ['Kode', 'Nama', 'Kategori', 'Harga', 'Stok', 'Status'];
    const rows = filteredProducts.map((item) => [
      item.kode_produk || '-',
      item.nama_produk || '-',
      item.kategori || '-',
      `Rp ${item.harga_jual?.toLocaleString('id-ID') || 0}`,
      `${item.stok} ${item.satuan}`,
      item.status || '-'
    ]);
    exportTableToPDF('Stok Produk Koperasi', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { header: 'Kode Produk', accessor: 'kode_produk' },
    { header: 'Nama Produk', accessor: 'nama_produk' },
    { header: 'Kategori', accessor: 'kategori' },
    { 
      header: 'Harga Jual', 
      render: (item) => `Rp ${item.harga_jual?.toLocaleString('id-ID') || 0}`
    },
    { 
      header: 'Stok', 
      render: (item) => (
        <span className={item.stok <= item.stok_minimum ? 'text-red-600 font-semibold' : ''}>
          {item.stok} {item.satuan}
        </span>
      )
    },
    { header: 'Status', accessor: 'status' }
  ];

  return (
    <div>
      <PageHeader
        title="Manajemen Stok Koperasi"
        description="Kelola produk dan stok barang koperasi sekolah"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrintPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Produk
              </Button>
            )}
          </div>
        }
      />

      {lowStockProducts.length > 0 && (
        <Card className="mb-6 border-yellow-500 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-700">
              <AlertTriangle className="w-5 h-5" />
              Peringatan Stok Rendah
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-yellow-700">
              {lowStockProducts.length} produk memiliki stok dibawah batas minimum
            </p>
          </CardContent>
        </Card>
      )}

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Cari produk..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <DataTable
        data={filteredProducts}
        columns={columns}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
      />

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Kode Produk</Label>
                <Input
                  value={formData.kode_produk}
                  onChange={(e) => setFormData({ ...formData, kode_produk: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Nama Produk</Label>
                <Input
                  value={formData.nama_produk}
                  onChange={(e) => setFormData({ ...formData, nama_produk: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Kategori</Label>
                <Select value={formData.kategori} onValueChange={(value) => setFormData({ ...formData, kategori: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Alat Tulis">Alat Tulis</SelectItem>
                    <SelectItem value="Makanan Ringan">Makanan Ringan</SelectItem>
                    <SelectItem value="Minuman">Minuman</SelectItem>
                    <SelectItem value="Seragam">Seragam</SelectItem>
                    <SelectItem value="Buku">Buku</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Satuan</Label>
                <Select value={formData.satuan} onValueChange={(value) => setFormData({ ...formData, satuan: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pcs">Pcs</SelectItem>
                    <SelectItem value="Pak">Pak</SelectItem>
                    <SelectItem value="Box">Box</SelectItem>
                    <SelectItem value="Lusin">Lusin</SelectItem>
                    <SelectItem value="Set">Set</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Harga Beli</Label>
                <Input
                  type="number"
                  value={formData.harga_beli}
                  onChange={(e) => setFormData({ ...formData, harga_beli: parseFloat(e.target.value) })}
                />
              </div>
              <div>
                <Label>Harga Jual</Label>
                <Input
                  type="number"
                  value={formData.harga_jual}
                  onChange={(e) => setFormData({ ...formData, harga_jual: parseFloat(e.target.value) })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Stok</Label>
                <Input
                  type="number"
                  value={formData.stok}
                  onChange={(e) => setFormData({ ...formData, stok: parseInt(e.target.value) })}
                  required
                />
              </div>
              <div>
                <Label>Stok Minimum</Label>
                <Input
                  type="number"
                  value={formData.stok_minimum}
                  onChange={(e) => setFormData({ ...formData, stok_minimum: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div>
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Aktif">Aktif</SelectItem>
                  <SelectItem value="Tidak Aktif">Tidak Aktif</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600">
                {editingProduct ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Produk"
        description="Apakah Anda yakin ingin menghapus produk ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}