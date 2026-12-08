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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

const initialFormState = {
  peminjam: '',
  jenis_peminjam: 'Siswa',
  siswa_id: '',
  guru_id: '',
  barang_id: '',
  jumlah: '',
  tanggal_pinjam: format(new Date(), 'yyyy-MM-dd'),
  tanggal_kembali: '',
  status: 'Dipinjam',
  keperluan: '',
  keterangan: ''
};

export default function FacilityBorrowing() {
  const { canCreate, canEdit, canDelete } = usePageLock('facility_borrowing');
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [returnDialogOpen, setReturnDialogOpen] = useState(false);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [selectedBorrowing, setSelectedBorrowing] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  const queryClient = useQueryClient();

  const { data: borrowings = [], isLoading } = useQuery({
    queryKey: ['facilityBorrowings'],
    queryFn: () => base44.entities.FacilityBorrowing.list('-created_date')
  });

  const { data: items = [] } = useQuery({
    queryKey: ['inventoryItems'],
    queryFn: () => base44.entities.InventoryItem.list()
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const item = items.find(i => i.id === data.barang_id);
      if (item && item.jumlah >= data.jumlah) {
        await base44.entities.InventoryItem.update(item.id, {
          ...item,
          jumlah: item.jumlah - data.jumlah
        });
      }
      return base44.entities.FacilityBorrowing.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facilityBorrowings'] });
      queryClient.invalidateQueries({ queryKey: ['inventoryItems'] });
      toast.success('Peminjaman berhasil dicatat');
      handleClose();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.FacilityBorrowing.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facilityBorrowings'] });
      toast.success('Data peminjaman berhasil diperbarui');
      handleClose();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const borrowing = borrowings.find(b => b.id === id);
      if (borrowing.status === 'Dipinjam') {
        const item = items.find(i => i.id === borrowing.barang_id);
        await base44.entities.InventoryItem.update(item.id, {
          ...item,
          jumlah: item.jumlah + borrowing.jumlah
        });
      }
      return base44.entities.FacilityBorrowing.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facilityBorrowings'] });
      queryClient.invalidateQueries({ queryKey: ['inventoryItems'] });
      toast.success('Data peminjaman berhasil dihapus');
      setDeleteDialogOpen(false);
    }
  });

  const returnMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const borrowing = borrowings.find(b => b.id === id);
      const item = items.find(i => i.id === borrowing.barang_id);
      
      await base44.entities.InventoryItem.update(item.id, {
        ...item,
        jumlah: item.jumlah + borrowing.jumlah
      });
      
      return base44.entities.FacilityBorrowing.update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facilityBorrowings'] });
      queryClient.invalidateQueries({ queryKey: ['inventoryItems'] });
      toast.success('Pengembalian berhasil dicatat');
      setReturnDialogOpen(false);
    }
  });

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  const handleEdit = (borrowing) => {
    setFormData(borrowing);
    setEditingId(borrowing.id);
    setIsOpen(true);
  };

  const handleDelete = (borrowing) => {
    setSelectedBorrowing(borrowing);
    setDeleteDialogOpen(true);
  };

  const handleReturn = (borrowing) => {
    setSelectedBorrowing(borrowing);
    setReturnDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    let peminjamName = formData.peminjam;
    if (formData.jenis_peminjam === 'Siswa' && formData.siswa_id) {
      const student = students.find(s => s.id === formData.siswa_id);
      peminjamName = student?.nama || formData.peminjam;
    } else if (formData.jenis_peminjam === 'Guru' && formData.guru_id) {
      const teacher = teachers.find(t => t.id === formData.guru_id);
      peminjamName = teacher?.nama || formData.peminjam;
    }

    const data = {
      ...formData,
      peminjam: peminjamName,
      jumlah: parseInt(formData.jumlah) || 0
    };

    if (editingId) {
      await updateWithProgress(editingId, data, (id, data) => base44.entities.FacilityBorrowing.update(id, data), {
        title: 'Memperbarui Peminjaman',
        successMessage: 'Data peminjaman berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['facilityBorrowings'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, async (data) => {
        const item = items.find(i => i.id === data.barang_id);
        if (item && item.jumlah >= data.jumlah) {
          await base44.entities.InventoryItem.update(item.id, { ...item, jumlah: item.jumlah - data.jumlah });
        }
        return base44.entities.FacilityBorrowing.create(data);
      }, {
        title: 'Mencatat Peminjaman',
        successMessage: 'Peminjaman berhasil dicatat',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['facilityBorrowings', 'inventoryItems'] }); handleClose(); }
      });
    }
  };

  const handleConfirmReturn = () => {
    returnMutation.mutate({
      id: selectedBorrowing.id,
      data: {
        ...selectedBorrowing,
        status: 'Dikembalikan',
        tanggal_kembali: format(new Date(), 'yyyy-MM-dd')
      }
    });
  };

  const getItemName = (itemId) => items.find(i => i.id === itemId)?.nama_barang || '-';

  // Hitung stok tersedia nyata = jumlah di inventaris dikurangi semua yang masih dipinjam
  const getEffectiveStock = (item) => {
    const totalDipinjam = borrowings
      .filter(b => b.barang_id === item.id && b.status === 'Dipinjam')
      .reduce((sum, b) => sum + (b.jumlah || 0), 0);
    let stok = item.jumlah - totalDipinjam;
    // Saat edit, kembalikan jumlah peminjaman yang sedang diedit
    if (editingId) {
      const currentBorrowing = borrowings.find(b => b.id === editingId);
      if (currentBorrowing && currentBorrowing.barang_id === item.id && currentBorrowing.status === 'Dipinjam') {
        stok += currentBorrowing.jumlah || 0;
      }
    }
    return Math.max(0, stok);
  };

  const filteredBorrowings = borrowings.filter(b => 
    filterStatus === 'all' || b.status === filterStatus
  );

  const printToPDF = () => {
    const headers = ['Peminjam', 'Jenis', 'Barang', 'Jumlah', 'Tanggal Pinjam', 'Status'];
    const rows = filteredBorrowings.map(b => [
      b.peminjam,
      b.jenis_peminjam,
      getItemName(b.barang_id),
      b.jumlah,
      format(new Date(b.tanggal_pinjam), 'dd/MM/yyyy'),
      b.status
    ]);
    
    exportTableToPDF('Data Peminjaman Sarana Prasarana', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { header: 'Peminjam', accessor: 'peminjam' },
    { 
      header: 'Jenis', 
      accessor: 'jenis_peminjam',
      render: (row) => <Badge variant="outline">{row.jenis_peminjam}</Badge>
    },
    { header: 'Barang', accessor: 'barang_id', render: (row) => getItemName(row.barang_id) },
    { header: 'Jumlah', accessor: 'jumlah' },
    { 
      header: 'Tanggal Pinjam', 
      accessor: 'tanggal_pinjam',
      render: (row) => format(new Date(row.tanggal_pinjam), 'dd MMM yyyy', { locale: id })
    },
    { 
      header: 'Status', 
      accessor: 'status',
      render: (row) => (
        <Badge className={row.status === 'Dikembalikan' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}>
          {row.status}
        </Badge>
      )
    }
  ];

  return (
    <div>
      <PageHeader 
        title="🔑 Peminjaman Sarana Prasarana" 
        description="Kelola peminjaman barang dan fasilitas"
        actions={
          <>
            <Button variant="outline" onClick={printToPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setIsOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Catat Peminjaman
              </Button>
            )}
          </>
        }
      />

      <div className="mb-6">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="Dipinjam">Dipinjam</SelectItem>
            <SelectItem value="Dikembalikan">Dikembalikan</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={filteredBorrowings}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        actions={(row) => 
          canEdit && row.status !== 'Dikembalikan' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleReturn(row)}
              className="text-green-600 hover:text-green-700 hover:bg-green-50"
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Kembalikan
            </Button>
          )
        }
        emptyMessage="Belum ada data peminjaman"
      />

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Peminjaman' : 'Catat Peminjaman Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Jenis Peminjam *</Label>
              <Select 
                value={formData.jenis_peminjam} 
                onValueChange={(v) => setFormData({...formData, jenis_peminjam: v, siswa_id: '', guru_id: '', peminjam: ''})}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Siswa">Siswa</SelectItem>
                  <SelectItem value="Guru">Guru</SelectItem>
                  <SelectItem value="Lainnya">Lainnya</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.jenis_peminjam === 'Siswa' && (
              <div>
                <Label>Siswa *</Label>
                <Select value={formData.siswa_id} onValueChange={(v) => setFormData({...formData, siswa_id: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih Siswa" /></SelectTrigger>
                  <SelectContent>
                    {students.map((student) => {
                      const cls = classes.find(c => c.id === student.kelas_id);
                      return (
                        <SelectItem key={student.id} value={student.id}>
                          {student.nama} - {cls?.nama_kelas || '-'}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}

            {formData.jenis_peminjam === 'Guru' && (
              <div>
                <Label>Guru *</Label>
                <Select value={formData.guru_id} onValueChange={(v) => setFormData({...formData, guru_id: v})}>
                  <SelectTrigger><SelectValue placeholder="Pilih Guru" /></SelectTrigger>
                  <SelectContent>
                    {teachers.map((teacher) => (
                      <SelectItem key={teacher.id} value={teacher.id}>{teacher.nama}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {formData.jenis_peminjam === 'Lainnya' && (
              <div>
                <Label>Nama Peminjam *</Label>
                <Input
                  value={formData.peminjam}
                  onChange={(e) => setFormData({...formData, peminjam: e.target.value})}
                  required
                />
              </div>
            )}

            <div>
              <Label>Barang *</Label>
              <Select value={formData.barang_id} onValueChange={(v) => setFormData({...formData, barang_id: v})}>
                <SelectTrigger><SelectValue placeholder="Pilih Barang" /></SelectTrigger>
                <SelectContent>
                  {items.filter(i => getEffectiveStock(i) > 0 || editingId).map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.nama_barang} (Tersedia: {getEffectiveStock(item)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Jumlah *</Label>
              <Input
                type="number"
                min="1"
                value={formData.jumlah}
                onChange={(e) => setFormData({...formData, jumlah: e.target.value})}
                required
              />
            </div>

            <div>
              <Label>Tanggal Pinjam *</Label>
              <Input
                type="date"
                value={formData.tanggal_pinjam}
                onChange={(e) => setFormData({...formData, tanggal_pinjam: e.target.value})}
                required
              />
            </div>

            <div>
              <Label>Keperluan</Label>
              <Input
                value={formData.keperluan}
                onChange={(e) => setFormData({...formData, keperluan: e.target.value})}
                placeholder="Keperluan peminjaman"
              />
            </div>

            <div>
              <Label>Keterangan</Label>
              <Textarea
                value={formData.keterangan}
                onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
                rows={2}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
                {editingId ? 'Simpan' : 'Catat Peminjaman'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={returnDialogOpen} onOpenChange={setReturnDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konfirmasi Pengembalian</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedBorrowing && (
                <div className="space-y-2 mt-4">
                  <p>Peminjam: <strong>{selectedBorrowing.peminjam}</strong></p>
                  <p>Barang: <strong>{getItemName(selectedBorrowing.barang_id)}</strong></p>
                  <p>Jumlah: <strong>{selectedBorrowing.jumlah}</strong></p>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmReturn}
              className="bg-green-600 hover:bg-green-700"
            >
              Kembalikan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Data Peminjaman?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus data peminjaman ini? Stok barang akan dikembalikan secara otomatis.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                setDeleteDialogOpen(false);
                await deleteWithProgress(selectedBorrowing?.id, async (id) => {
                  const borrowing = borrowings.find(b => b.id === id);
                  if (borrowing.status === 'Dipinjam') {
                    const item = items.find(i => i.id === borrowing.barang_id);
                    await base44.entities.InventoryItem.update(item.id, { ...item, jumlah: item.jumlah + borrowing.jumlah });
                  }
                  return base44.entities.FacilityBorrowing.delete(id);
                }, {
                  title: 'Menghapus Peminjaman',
                  successMessage: 'Data peminjaman berhasil dihapus',
                  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['facilityBorrowings', 'inventoryItems'] })
                });
              }}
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