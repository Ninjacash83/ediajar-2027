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
  sumber: 'SPP',
  keterangan: '',
  jumlah: '',
  nomor_referensi: ''
};

export default function Income() {
  const { canCreate, canEdit, canDelete } = usePageLock('income');
  const { schoolWord, studentWord } = useSchoolType();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedIncome, setSelectedIncome] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterSumber, setFilterSumber] = useState('');

  const queryClient = useQueryClient();

  const { data: incomes = [], isLoading } = useQuery({
    queryKey: ['incomes'],
    queryFn: () => base44.entities.Income.list('-tanggal')
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list()
  });

  const { data: paymentCategories = [] } = useQuery({
    queryKey: ['paymentCategories'],
    queryFn: () => base44.entities.PaymentCategory.list('urutan')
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
      await updateWithProgress(id, data, (id, data) => base44.entities.Income.update(id, data), {
        title: 'Memperbarui Pendapatan',
        successMessage: 'Data pendapatan berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['incomes'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Income.create(data), {
        title: 'Menambah Pendapatan',
        successMessage: 'Data pendapatan berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['incomes'] }); handleClose(); }
      });
    }
  };

  const handleDeleteIncome = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.Income.delete(id), {
        title: 'Menghapus Pendapatan',
        successMessage: 'Data pendapatan berhasil dihapus',
        errorMessage: 'Gagal menghapus data pendapatan.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['incomes'] })
      });
    } catch (error) {
      console.error('Error deleting income:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (income) => {
    setFormData(income);
    setEditingId(income.id);
    setIsOpen(true);
  };

  const handleDelete = (income) => {
    setSelectedIncome(income);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const getTotalDibayarPayment = (p) => {
    const cicilan = p.cicilan || [];
    return (p.nominal || 0) + cicilan.reduce((sum, c) => sum + (c.nominal || 0), 0);
  };

  // Jenis pembayaran siswa yang diintegrasikan
  const PAYMENT_JENIS = paymentCategories.length > 0
    ? paymentCategories.map(c => c.nama)
    : ['SPP', 'Ujian', 'Iuran', 'Kegiatan', 'Seragam', 'Lainnya'];
  const PAYMENT_SUMBER_LABELS = {};
  PAYMENT_JENIS.forEach(jenis => {
    PAYMENT_SUMBER_LABELS[jenis] = `${jenis} (Pembayaran ${studentWord})`;
  });

  const filteredIncomes = incomes.filter(i => {
    if (!filterSumber) return true;
    if (PAYMENT_JENIS.includes(filterSumber)) return false; // payment-only sumber
    return i.sumber === filterSumber;
  });

  const filteredPayments = payments.filter(p => {
    if (!filterSumber) return true;
    if (PAYMENT_JENIS.includes(filterSumber)) return p.jenis_pembayaran === filterSumber;
    return false;
  });

  const totalDariIncome = filteredIncomes.reduce((sum, i) => sum + (i.jumlah || 0), 0);
  const totalDariPayment = filteredPayments.reduce((sum, p) => sum + getTotalDibayarPayment(p), 0);
  const totalPendapatan = totalDariIncome + totalDariPayment;

  const printToPDF = () => {
    const headers = ['Tanggal', 'Sumber', 'Keterangan', 'No. Referensi', 'Jumlah'];
    const rows = filteredIncomes.map(income => [
      format(new Date(income.tanggal), 'dd/MM/yyyy'),
      income.sumber,
      income.keterangan || '-',
      income.nomor_referensi || '-',
      `Rp ${income.jumlah.toLocaleString('id-ID')}`
    ]);

    // Jika filter "Semua Sumber", tambahkan ringkasan per jenis pendapatan
    if (!filterSumber) {
      // Subtotal per sumber dari kas manual
      const subtotalPerSumber = {};
      incomes.forEach(i => {
        if (!subtotalPerSumber[i.sumber]) subtotalPerSumber[i.sumber] = 0;
        subtotalPerSumber[i.sumber] += (i.jumlah || 0);
      });

      // Subtotal dari pembayaran siswa per jenis
      const subtotalPerPayment = {};
      payments.forEach(p => {
        const jenis = p.jenis_pembayaran || 'Lainnya';
        const label = `${jenis} (Pembayaran ${studentWord})`;
        if (!subtotalPerPayment[label]) subtotalPerPayment[label] = 0;
        subtotalPerPayment[label] += getTotalDibayarPayment(p);
      });

      rows.push(['', '', '', '', '']);
      rows.push(['', '', '--- RINGKASAN PER JENIS PENDAPATAN ---', '', '']);

      Object.entries(subtotalPerSumber).sort((a, b) => a[0].localeCompare(b[0])).forEach(([sumber, total]) => {
        rows.push(['', sumber, '', '', `Rp ${total.toLocaleString('id-ID')}`]);
      });
      Object.entries(subtotalPerPayment).sort((a, b) => a[0].localeCompare(b[0])).forEach(([sumber, total]) => {
        rows.push(['', sumber, '', '', `Rp ${total.toLocaleString('id-ID')}`]);
      });

      rows.push(['', '', '', '', '']);
    }

    rows.push(['', '', '', 'TOTAL KESELURUHAN', `Rp ${totalPendapatan.toLocaleString('id-ID')}`]);

    exportTableToPDF('Laporan Pendapatan Sekolah', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { 
      header: 'Tanggal', 
      accessor: 'tanggal',
      render: (row) => format(new Date(row.tanggal), 'dd MMM yyyy', { locale: id })
    },
    { 
      header: 'Sumber', 
      accessor: 'sumber',
      render: (row) => <Badge variant="outline">{row.sumber}</Badge>
    },
    { header: 'Keterangan', accessor: 'keterangan', render: (row) => row.keterangan || '-' },
    { header: 'No. Referensi', accessor: 'nomor_referensi', render: (row) => row.nomor_referensi || '-' },
    { 
      header: 'Jumlah', 
      accessor: 'jumlah',
      render: (row) => <span className="font-semibold text-green-600">Rp {row.jumlah.toLocaleString('id-ID')}</span>
    }
  ];

  return (
    <div>
      <PageHeader 
        title={`Pendapatan ${schoolWord}`}
        description={`Kelola data pendapatan ${schoolWord.toLowerCase()}`}
        actions={
          <>
            <Button variant="outline" onClick={printToPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak Laporan
            </Button>
            {canCreate && (
              <Button onClick={() => setIsOpen(true)} className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Pendapatan
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Total Pendapatan {filterSumber ? `(${filterSumber})` : ''}</div>
          <div className="text-2xl font-bold text-green-600">
            Rp {totalPendapatan.toLocaleString('id-ID')}
          </div>
          {!filterSumber && (
            <div className="text-xs text-gray-400 mt-1">
              Kas manual: Rp {totalDariIncome.toLocaleString('id-ID')} · Pembayaran {studentWord.toLowerCase()}: Rp {totalDariPayment.toLocaleString('id-ID')}
            </div>
          )}
        </div>
        <div className="md:col-span-2">
          <Label className="text-xs text-gray-500 mb-1 block">Filter Sumber Pendapatan</Label>
          <Select value={filterSumber || 'all'} onValueChange={v => setFilterSumber(v === 'all' ? '' : v)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Semua Sumber" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Sumber</SelectItem>
              {PAYMENT_JENIS.map(jenis => (
                <SelectItem key={jenis} value={jenis}>{PAYMENT_SUMBER_LABELS[jenis]}</SelectItem>
              ))}
              <SelectItem value="Dana BOS">Dana BOS</SelectItem>
              <SelectItem value="Dana APBD">Dana APBD</SelectItem>
              <SelectItem value="Donasi">Donasi</SelectItem>
              <SelectItem value="Sumbangan Orang Tua">Sumbangan Orang Tua</SelectItem>
              <SelectItem value="Kegiatan Sekolah">Kegiatan Sekolah</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredIncomes}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        emptyMessage="Belum ada data pendapatan"
      />

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Pendapatan' : 'Tambah Pendapatan'}</DialogTitle>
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
                <Label>Sumber *</Label>
                <Select value={formData.sumber} onValueChange={(v) => setFormData({...formData, sumber: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SPP">SPP</SelectItem>
                    <SelectItem value="Dana BOS">Dana BOS</SelectItem>
                    <SelectItem value="Dana APBD">Dana APBD</SelectItem>
                    <SelectItem value="Donasi">Donasi</SelectItem>
                    <SelectItem value="Sumbangan Orang Tua">Sumbangan Orang Tua</SelectItem>
                    <SelectItem value="Kegiatan Sekolah">Kegiatan Sekolah</SelectItem>
                    <SelectItem value="Lain-Lain">Lain-Lain</SelectItem>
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
              <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={isProcessing}>
                {editingId ? 'Simpan Perubahan' : 'Tambah'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Data Pendapatan?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus data pendapatan ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteIncome(selectedIncome?.id)}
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