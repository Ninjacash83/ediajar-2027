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
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

const initialFormState = {
  tanggal: format(new Date(), 'yyyy-MM-dd'),
  kategori: 'Operasional',
  keterangan: '',
  jumlah: '',
  nomor_referensi: '',
  penerima: ''
};

export default function Expenses() {
  const { canCreate, canEdit, canDelete } = usePageLock('expenses');
  const { schoolWord } = useSchoolType();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterKategori, setFilterKategori] = useState('');

  const queryClient = useQueryClient();

  const { data: expenses = [], isLoading } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => base44.entities.Expense.list('-tanggal')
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
      await updateWithProgress(id, data, (id, data) => base44.entities.Expense.update(id, data), {
        title: 'Memperbarui Pengeluaran',
        successMessage: 'Data pengeluaran berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['expenses'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Expense.create(data), {
        title: 'Menambah Pengeluaran',
        successMessage: 'Data pengeluaran berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['expenses'] }); handleClose(); }
      });
    }
  };

  const handleDeleteExpense = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.Expense.delete(id), {
        title: 'Menghapus Pengeluaran',
        successMessage: 'Data pengeluaran berhasil dihapus',
        errorMessage: 'Gagal menghapus data pengeluaran.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['expenses'] })
      });
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (expense) => {
    setFormData(expense);
    setEditingId(expense.id);
    setIsOpen(true);
  };

  const handleDelete = (expense) => {
    setSelectedExpense(expense);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const filteredExpenses = expenses.filter(e => 
    !filterKategori || e.kategori === filterKategori
  );

  const totalPengeluaran = filteredExpenses.reduce((sum, e) => sum + (e.jumlah || 0), 0);

  const printToPDF = () => {
    const headers = ['Tanggal', 'Kategori', 'Keterangan', 'Penerima', 'Jumlah'];
    const rows = filteredExpenses.map(expense => [
      format(new Date(expense.tanggal), 'dd/MM/yyyy'),
      expense.kategori,
      expense.keterangan || '-',
      expense.penerima || '-',
      `Rp ${expense.jumlah.toLocaleString('id-ID')}`
    ]);
    rows.push(['', '', '', 'TOTAL', `Rp ${totalPengeluaran.toLocaleString('id-ID')}`]);
    
    exportTableToPDF('Laporan Pengeluaran Sekolah', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { 
      header: 'Tanggal', 
      accessor: 'tanggal',
      render: (row) => format(new Date(row.tanggal), 'dd MMM yyyy', { locale: id })
    },
    { 
      header: 'Kategori', 
      accessor: 'kategori',
      render: (row) => <Badge variant="outline">{row.kategori}</Badge>
    },
    { header: 'Keterangan', accessor: 'keterangan', render: (row) => row.keterangan || '-' },
    { header: 'Penerima', accessor: 'penerima', render: (row) => row.penerima || '-' },
    { 
      header: 'Jumlah', 
      accessor: 'jumlah',
      render: (row) => <span className="font-semibold text-red-600">Rp {row.jumlah.toLocaleString('id-ID')}</span>
    }
  ];

  return (
    <div>
      <PageHeader 
        title={`Pengeluaran ${schoolWord}`}
        description={`Kelola data pengeluaran ${schoolWord.toLowerCase()}`}
        actions={
          <>
            <Button variant="outline" onClick={printToPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak Laporan
            </Button>
            {canCreate && (
              <Button onClick={() => setIsOpen(true)} className="bg-red-600 hover:bg-red-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Pengeluaran
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Total Pengeluaran</div>
          <div className="text-2xl font-bold text-red-600">
            Rp {totalPengeluaran.toLocaleString('id-ID')}
          </div>
        </div>
        <div>
          <Select value={filterKategori} onValueChange={setFilterKategori}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Filter Kategori Pengeluaran" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>Semua Kategori</SelectItem>
              <SelectItem value="Gaji Guru">Gaji Guru</SelectItem>
              <SelectItem value="Gaji Karyawan">Gaji Karyawan</SelectItem>
              <SelectItem value="Operasional">Operasional</SelectItem>
              <SelectItem value="Pemeliharaan">Pemeliharaan</SelectItem>
              <SelectItem value="Alat Tulis">Alat Tulis</SelectItem>
              <SelectItem value="Listrik & Air">Listrik &amp; Air</SelectItem>
              <SelectItem value="Internet & Telepon">Internet &amp; Telepon</SelectItem>
              <SelectItem value="Kegiatan Sekolah">Kegiatan Sekolah</SelectItem>
              <SelectItem value="Pengadaan Barang">Pengadaan Barang</SelectItem>
              <SelectItem value="Transport">Transport</SelectItem>
              <SelectItem value="Konsumsi">Konsumsi</SelectItem>
              <SelectItem value="Lainnya">Lainnya</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredExpenses}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        emptyMessage="Belum ada data pengeluaran"
      />

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Pengeluaran' : 'Tambah Pengeluaran'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tanggal *</Label>
                <Input
                  type="date"
                  value={formData.tanggal}
                  onChange={(e) => setFormData({...formData, tanggal: e.target.value})}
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
                    <SelectItem value="Gaji Guru">Gaji Guru</SelectItem>
                    <SelectItem value="Gaji Karyawan">Gaji Karyawan</SelectItem>
                    <SelectItem value="Operasional">Operasional</SelectItem>
                    <SelectItem value="Pemeliharaan">Pemeliharaan</SelectItem>
                    <SelectItem value="Alat Tulis">Alat Tulis</SelectItem>
                    <SelectItem value="Listrik & Air">Listrik &amp; Air</SelectItem>
                    <SelectItem value="Internet &amp; Telepon">Internet &amp; Telepon</SelectItem>
                    <SelectItem value="Kegiatan Sekolah">Kegiatan Sekolah</SelectItem>
                    <SelectItem value="Pengadaan Barang">Pengadaan Barang</SelectItem>
                    <SelectItem value="Transport">Transport</SelectItem>
                    <SelectItem value="Konsumsi">Konsumsi</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>Keterangan</Label>
                <Textarea
                  value={formData.keterangan}
                  onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
                  rows={3}
                />
              </div>
              <div>
                <Label>Jumlah *</Label>
                <Input
                  type="number"
                  value={formData.jumlah}
                  onChange={(e) => setFormData({...formData, jumlah: parseFloat(e.target.value)})}
                  required
                  placeholder="Rp"
                />
              </div>
              <div>
                <Label>Penerima</Label>
                <Input
                  value={formData.penerima}
                  onChange={(e) => setFormData({...formData, penerima: e.target.value})}
                  placeholder="Nama penerima"
                />
              </div>
              <div className="col-span-2">
                <Label>Nomor Referensi</Label>
                <Input
                  value={formData.nomor_referensi}
                  onChange={(e) => setFormData({...formData, nomor_referensi: e.target.value})}
                  placeholder="No. Kwitansi/Referensi"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-red-600 hover:bg-red-700" disabled={isProcessing}>
                {editingId ? 'Simpan Perubahan' : 'Tambah'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Data Pengeluaran?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus data pengeluaran ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteExpense(selectedExpense?.id)}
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