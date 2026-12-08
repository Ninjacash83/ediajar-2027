import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, AlertTriangle, Printer } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';

const defaultForm = {
  kode_produk: '', nama_produk: '', kategori: 'Makanan Berat',
  harga_beli: 0, harga_jual: 0, stok: 0, stok_minimum: 5, satuan: 'Porsi', status: 'Aktif'
};

export default function CantinStock() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [showDelete, setShowDelete] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({ ...defaultForm });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['cantinProducts'],
    queryFn: () => base44.entities.CantinProduct.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (d) => base44.entities.CantinProduct.create(d),
    onSuccess: () => { queryClient.invalidateQueries(['cantinProducts']); toast.success('Produk ditambahkan'); resetForm(); },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CantinProduct.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries(['cantinProducts']); toast.success('Produk diperbarui'); resetForm(); },
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CantinProduct.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(['cantinProducts']); toast.success('Produk dihapus'); },
  });

  const resetForm = () => { setFormData({ ...defaultForm }); setEditing(null); setShowForm(false); };
  const handleEdit = (item) => { setEditing(item); setFormData(item); setShowForm(true); };
  const handleDelete = (item) => { setDeleteId(typeof item === 'object' ? item.id : item); setShowDelete(true); };
  const confirmDelete = () => { if (deleteId) { deleteMutation.mutate(deleteId); setShowDelete(false); setDeleteId(null); } };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (editing) updateMutation.mutate({ id: editing.id, data: formData });
    else createMutation.mutate(formData);
  };

  const filtered = products.filter(p =>
    p.nama_produk?.toLowerCase().includes(search.toLowerCase()) ||
    p.kode_produk?.toLowerCase().includes(search.toLowerCase())
  );
  const lowStock = products.filter(p => p.stok <= p.stok_minimum);

  const columns = [
    { header: 'Kode', accessor: 'kode_produk' },
    { header: 'Nama Menu', accessor: 'nama_produk' },
    { header: 'Kategori', accessor: 'kategori' },
    { header: 'Harga Jual', render: (i) => `Rp ${(i.harga_jual || 0).toLocaleString('id-ID')}` },
    { header: 'Stok', render: (i) => <span className={i.stok <= i.stok_minimum ? 'text-red-600 font-semibold' : ''}>{i.stok} {i.satuan}</span> },
    { header: 'Status', accessor: 'status' },
  ];

  return (
    <div>
      <PageHeader title="Menu & Stok Kantin" description="Kelola daftar menu dan stok bahan kantin"
        actions={<Button onClick={() => setShowForm(true)} className="bg-orange-600"><Plus className="w-4 h-4 mr-2" />Tambah Menu</Button>} />

      {lowStock.length > 0 && (
        <Card className="mb-6 border-yellow-500 bg-yellow-50">
          <CardHeader><CardTitle className="flex items-center gap-2 text-yellow-700"><AlertTriangle className="w-5 h-5" />Stok Hampir Habis</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-yellow-700">{lowStock.length} produk stoknya di bawah batas minimum</p></CardContent>
        </Card>
      )}

      <Card className="mb-6"><CardContent className="pt-6">
        <div className="relative"><Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <Input placeholder="Cari menu..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
        </div>
      </CardContent></Card>

      <DataTable data={filtered} columns={columns} isLoading={isLoading} onEdit={handleEdit} onDelete={handleDelete} />

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'Tambah'} Menu Kantin</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Kode Produk</Label><Input value={formData.kode_produk} onChange={e => setFormData({ ...formData, kode_produk: e.target.value })} /></div>
              <div><Label>Nama Menu</Label><Input value={formData.nama_produk} onChange={e => setFormData({ ...formData, nama_produk: e.target.value })} required /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Kategori</Label>
                <Select value={formData.kategori} onValueChange={v => setFormData({ ...formData, kategori: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Makanan Berat','Makanan Ringan','Minuman','Snack','Lainnya'].map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Satuan</Label>
                <Select value={formData.satuan} onValueChange={v => setFormData({ ...formData, satuan: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Porsi','Pcs','Gelas','Bungkus','Box'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Harga Beli (Rp)</Label><Input type="number" value={formData.harga_beli} onChange={e => setFormData({ ...formData, harga_beli: parseFloat(e.target.value) || 0 })} /></div>
              <div><Label>Harga Jual (Rp)</Label><Input type="number" value={formData.harga_jual} onChange={e => setFormData({ ...formData, harga_jual: parseFloat(e.target.value) || 0 })} required /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Stok</Label><Input type="number" value={formData.stok} onChange={e => setFormData({ ...formData, stok: parseInt(e.target.value) || 0 })} /></div>
              <div><Label>Stok Minimum</Label><Input type="number" value={formData.stok_minimum} onChange={e => setFormData({ ...formData, stok_minimum: parseInt(e.target.value) || 0 })} /></div>
            </div>
            <div><Label>Status</Label>
              <Select value={formData.status} onValueChange={v => setFormData({ ...formData, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Aktif">Aktif</SelectItem><SelectItem value="Tidak Aktif">Tidak Aktif</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={resetForm}>Batal</Button>
              <Button type="submit" className="bg-orange-600">Simpan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <DeleteConfirmDialog open={showDelete} onOpenChange={setShowDelete} onConfirm={confirmDelete} title="Hapus Menu" description="Hapus produk ini dari daftar menu kantin?" />
    </div>
  );
}