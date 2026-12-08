import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, BookOpen, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

const initialFormState = {
  judul: '',
  pengarang: '',
  penerbit: '',
  tahun_terbit: '',
  isbn: '',
  kategori: 'Pelajaran',
  jumlah_tersedia: '',
  jumlah_total: '',
  lokasi_rak: '',
  kondisi: 'Baik',
  kode_klasifikasi: ''
};

export default function Books() {
  const { canCreate, canEdit, canDelete } = usePageLock('books');
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  
  const queryClient = useQueryClient();

  const { data: books = [], isLoading } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list()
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
      await updateWithProgress(id, data, (id, data) => base44.entities.Book.update(id, data), {
        title: 'Memperbarui Buku',
        successMessage: 'Buku berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['books'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Book.create(data), {
        title: 'Menambah Buku',
        successMessage: 'Buku berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['books'] }); handleClose(); }
      });
    }
  };

  const handleDeleteBook = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.Book.delete(id), {
        title: 'Menghapus Buku',
        successMessage: 'Buku berhasil dihapus',
        errorMessage: 'Gagal menghapus buku. Buku ini mungkin masih dipinjam.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['books'] })
      });
    } catch (error) {
      console.error('Error deleting book:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (book) => {
    setFormData(book);
    setEditingId(book.id);
    setIsOpen(true);
  };

  const handleDelete = (book) => {
    setSelectedBook(book);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      jumlah_tersedia: parseInt(formData.jumlah_tersedia),
      jumlah_total: parseInt(formData.jumlah_total)
    };
    handleCreateOrUpdate(data, !!editingId, editingId);
  };

  const filteredBooks = books.filter(b => {
    if (filterCategory !== 'all' && b.kategori !== filterCategory) return false;
    return true;
  });

  const handlePrintPDF = () => {
    const headers = ['No', 'Judul', 'Pengarang', 'Kategori', 'Penerbit', 'Tahun', 'Tersedia', 'Total', 'Rak', 'Kondisi'];
    const rows = filteredBooks.map((book, idx) => [
      idx + 1,
      book.judul,
      book.pengarang,
      book.kategori,
      book.penerbit || '-',
      book.tahun_terbit || '-',
      book.jumlah_tersedia,
      book.jumlah_total,
      book.lokasi_rak || '-',
      book.kondisi
    ]);
    exportTableToPDF('Manajemen Buku Perpustakaan', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { header: 'Judul', render: (row) => (
      <div>
        <p className="font-semibold">{row.judul}</p>
        <p className="text-xs text-gray-500">{row.pengarang}</p>
      </div>
    )},
    { header: 'Kategori', render: (row) => (
      <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">{row.kategori}</Badge>
    )},
    { header: 'Penerbit', accessor: 'penerbit' },
    { header: 'Tahun', accessor: 'tahun_terbit' },
    { header: 'Tersedia', render: (row) => (
      <span className={row.jumlah_tersedia > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
        {row.jumlah_tersedia} / {row.jumlah_total}
      </span>
    )},
    { header: 'Kode DDC', render: (row) => (
      <span className="font-mono text-sm text-blue-700">{row.kode_klasifikasi || '-'}</span>
    )},
    { header: 'Rak', accessor: 'lokasi_rak' },
    { header: 'Kondisi', render: (row) => (
      <Badge variant={row.kondisi === 'Baik' ? 'default' : 'destructive'}>{row.kondisi}</Badge>
    )}
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader 
          title="📚 Manajemen Buku" 
          description="Kelola koleksi buku perpustakaan"
          actions={
            <>
              <Button onClick={handlePrintPDF} variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
                <Printer className="w-4 h-4 mr-2" />
                Cetak PDF
              </Button>
              {canCreate && (
                <Button onClick={() => setIsOpen(true)} className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Buku
                </Button>
              )}
            </>
          }
        />

        <div className="mb-6">
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-56 bg-white shadow-sm border-2">
              <SelectValue placeholder="Filter Kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kategori</SelectItem>
              <SelectItem value="Fiksi">Fiksi</SelectItem>
              <SelectItem value="Non-Fiksi">Non-Fiksi</SelectItem>
              <SelectItem value="Pelajaran">Pelajaran</SelectItem>
              <SelectItem value="Referensi">Referensi</SelectItem>
              <SelectItem value="Biografi">Biografi</SelectItem>
              <SelectItem value="Sejarah">Sejarah</SelectItem>
              <SelectItem value="Sains">Sains</SelectItem>
              <SelectItem value="Teknologi">Teknologi</SelectItem>
              <SelectItem value="Agama">Agama</SelectItem>
              <SelectItem value="Ensiklopedia">Ensiklopedia</SelectItem>
              <SelectItem value="Lainnya">Lainnya</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DataTable
          columns={columns}
          data={filteredBooks}
          isLoading={isLoading}
          onEdit={canEdit ? handleEdit : undefined}
          onDelete={canDelete ? handleDelete : undefined}
          emptyMessage="Belum ada buku di perpustakaan"
        />

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                {editingId ? '✏️ Edit Buku' : '➕ Tambah Buku Baru'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Judul Buku *</Label>
                  <Input value={formData.judul} onChange={(e) => setFormData({...formData, judul: e.target.value})} required />
                </div>
                <div>
                  <Label>Pengarang *</Label>
                  <Input value={formData.pengarang} onChange={(e) => setFormData({...formData, pengarang: e.target.value})} required />
                </div>
                <div>
                  <Label>Penerbit</Label>
                  <Input value={formData.penerbit} onChange={(e) => setFormData({...formData, penerbit: e.target.value})} />
                </div>
                <div>
                  <Label>Tahun Terbit</Label>
                  <Input value={formData.tahun_terbit} onChange={(e) => setFormData({...formData, tahun_terbit: e.target.value})} />
                </div>
                <div>
                  <Label>ISBN</Label>
                  <Input value={formData.isbn} onChange={(e) => setFormData({...formData, isbn: e.target.value})} />
                </div>
                <div>
                  <Label>Kategori *</Label>
                  <Select value={formData.kategori} onValueChange={(v) => setFormData({...formData, kategori: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fiksi">Fiksi</SelectItem>
                      <SelectItem value="Non-Fiksi">Non-Fiksi</SelectItem>
                      <SelectItem value="Pelajaran">Pelajaran</SelectItem>
                      <SelectItem value="Referensi">Referensi</SelectItem>
                      <SelectItem value="Biografi">Biografi</SelectItem>
                      <SelectItem value="Sejarah">Sejarah</SelectItem>
                      <SelectItem value="Sains">Sains</SelectItem>
                      <SelectItem value="Teknologi">Teknologi</SelectItem>
                      <SelectItem value="Agama">Agama</SelectItem>
                      <SelectItem value="Ensiklopedia">Ensiklopedia</SelectItem>
                      <SelectItem value="Lainnya">Lainnya</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Kondisi</Label>
                  <Select value={formData.kondisi} onValueChange={(v) => setFormData({...formData, kondisi: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Baik">Baik</SelectItem>
                      <SelectItem value="Rusak Ringan">Rusak Ringan</SelectItem>
                      <SelectItem value="Rusak Berat">Rusak Berat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Jumlah Tersedia *</Label>
                  <Input type="number" value={formData.jumlah_tersedia} onChange={(e) => setFormData({...formData, jumlah_tersedia: e.target.value})} required />
                </div>
                <div>
                  <Label>Jumlah Total *</Label>
                  <Input type="number" value={formData.jumlah_total} onChange={(e) => setFormData({...formData, jumlah_total: e.target.value})} required />
                </div>
                <div>
                  <Label>Lokasi Rak</Label>
                  <Input value={formData.lokasi_rak} onChange={(e) => setFormData({...formData, lokasi_rak: e.target.value})} placeholder="Contoh: A1, B2" />
                </div>
                <div>
                  <Label>Kode Klasifikasi DDC</Label>
                  <Input value={formData.kode_klasifikasi || ''} onChange={(e) => setFormData({...formData, kode_klasifikasi: e.target.value})} placeholder="Contoh: 510, 813.6, 297" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
                <Button type="submit" className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800" disabled={isProcessing}>
                  {editingId ? '💾 Simpan' : '➕ Tambah'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>🗑️ Hapus Buku?</AlertDialogTitle>
              <AlertDialogDescription>
                Anda yakin ingin menghapus buku "{selectedBook?.judul}"? Tindakan ini tidak dapat dibatalkan.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => handleDeleteBook(selectedBook?.id)}
                className="bg-gradient-to-r from-red-600 to-red-700"
                disabled={isProcessing}
              >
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