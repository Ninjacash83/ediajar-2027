import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Pencil, Trash2, Printer, ArrowRightLeft } from 'lucide-react';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import SuratMutasiKeluar from '@/components/student/SuratMutasiKeluar';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
export default function StudentTransfer() {
  const { canCreate, canEdit, canDelete } = usePageLock('student_transfer');
  const { studentWord } = useSchoolTerminology();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [showDialog, setShowDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [filterType, setFilterType] = useState('');
  const [suratKeluar, setSuratKeluar] = useState({ open: false, transfer: null });
  const [formData, setFormData] = useState({
    siswa_id: '',
    tanggal_mutasi: format(new Date(), 'yyyy-MM-dd'),
    jenis_mutasi: 'Pindah Keluar',
    asal_sekolah: '',
    tujuan_sekolah: '',
    alamat_sekolah: '',
    alasan: '',
    nomor_surat: '',
    keterangan: ''
  });

  const queryClient = useQueryClient();

  const { data: transfers = [] } = useQuery({
    queryKey: ['studentTransfers'],
    queryFn: () => base44.entities.StudentTransfer.list('-tanggal_mutasi')
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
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

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.StudentTransfer.update(id, data), {
        title: 'Memperbarui Data Mutasi',
        successMessage: 'Data mutasi berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['studentTransfers'] }); setShowDialog(false); resetForm(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.StudentTransfer.create(data), {
        title: 'Menambah Data Mutasi',
        successMessage: 'Data mutasi berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['studentTransfers'] }); setShowDialog(false); resetForm(); }
      });
    }
  };

  const handleDeleteTransfer = async (id) => {
    setShowDeleteDialog(false);
    await deleteWithProgress(id, (id) => base44.entities.StudentTransfer.delete(id), {
      title: 'Menghapus Data Mutasi',
      successMessage: 'Data mutasi berhasil dihapus',
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentTransfers'] })
    });
  };

  const resetForm = () => {
    setFormData({
      siswa_id: '',
      tanggal_mutasi: format(new Date(), 'yyyy-MM-dd'),
      jenis_mutasi: 'Pindah Keluar',
      asal_sekolah: '',
      tujuan_sekolah: '',
      alamat_sekolah: '',
      alasan: '',
      nomor_surat: '',
      keterangan: ''
    });
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const handleEdit = (transfer) => {
    setFormData(transfer);
    setEditingId(transfer.id);
    setShowDialog(true);
  };

  const handleDelete = (id) => {
    setDeleteId(id);
    setShowDeleteDialog(true);
  };

  const printToPDF = () => {
    const headers = ['No', 'Nama Siswa', 'Kelas', 'Jenis', 'Tanggal', 'Asal/Tujuan', 'Nomor Surat'];
    const rows = filteredTransfers.map((transfer, idx) => {
      const student = students.find(s => s.id === transfer.siswa_id);
      const cls = classes.find(c => c.id === student?.kelas_id);
      const school = transfer.jenis_mutasi === 'Pindah Masuk' ? transfer.asal_sekolah : transfer.tujuan_sekolah;
      return [
        idx + 1,
        student?.nama || '-',
        cls?.nama_kelas || '-',
        transfer.jenis_mutasi,
        format(parseISO(transfer.tanggal_mutasi), 'dd/MM/yyyy'),
        school || '-',
        transfer.nomor_surat || '-'
      ];
    });
    exportTableToPDF('Buku Mutasi Siswa', headers, rows, '', '', schoolProfile);
  };

  const filteredTransfers = transfers.filter(t => !filterType || t.jenis_mutasi === filterType);

  return (
    <div>
      <PageHeader
        title={`📋 Buku Mutasi ${studentWord}`}
        description={`Kelola data mutasi ${studentWord.toLowerCase()} (pindah masuk & pindah keluar)`}
        actions={
          <>
            <Button variant="outline" onClick={printToPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>

            {canCreate && (
              <Button onClick={() => setShowDialog(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Data
              </Button>
            )}
          </>
        }
      />

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex gap-4 items-center">
            <Label>Filter Jenis Mutasi:</Label>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Semua" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua</SelectItem>
                <SelectItem value="Pindah Masuk">Pindah Masuk</SelectItem>
                <SelectItem value="Pindah Keluar">Pindah Keluar</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-3">No</th>
                  <th className="text-left p-3">Nama Siswa</th>
                  <th className="text-left p-3">Kelas</th>
                  <th className="text-left p-3">Jenis Mutasi</th>
                  <th className="text-left p-3">Tanggal</th>
                  <th className="text-left p-3">Sekolah Asal/Tujuan</th>
                  <th className="text-left p-3">No. Surat</th>
                   <th className="text-center p-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransfers.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-8 text-gray-500">
                      Belum ada data mutasi siswa
                    </td>
                  </tr>
                ) : (
                  filteredTransfers.map((transfer, idx) => {
                    const student = students.find(s => s.id === transfer.siswa_id);
                    const cls = classes.find(c => c.id === student?.kelas_id);
                    return (
                      <tr key={transfer.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">{idx + 1}</td>
                        <td className="p-3 font-medium">{student?.nama}</td>
                        <td className="p-3">{cls?.nama_kelas}</td>
                        <td className="p-3">
                          <Badge className={transfer.jenis_mutasi === 'Pindah Masuk' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}>
                            {transfer.jenis_mutasi}
                          </Badge>
                        </td>
                        <td className="p-3">{format(parseISO(transfer.tanggal_mutasi), 'dd MMM yyyy', { locale: id })}</td>
                        <td className="p-3">
                          {transfer.jenis_mutasi === 'Pindah Masuk' ? transfer.asal_sekolah : transfer.tujuan_sekolah}
                        </td>
                        <td className="p-3">{transfer.nomor_surat}</td>
                        <td className="p-3">
                          <div className="flex gap-1 justify-center">
                            {transfer.jenis_mutasi === 'Pindah Keluar' && (
                              <Button
                                variant="ghost" size="sm"
                                title="Cetak Surat Mutasi Keluar"
                                onClick={() => setSuratKeluar({ open: true, transfer })}
                              >
                                <Printer className="w-4 h-4 text-orange-500" />
                              </Button>
                            )}
                            {canEdit && (
                              <Button variant="ghost" size="sm" onClick={() => handleEdit(transfer)}>
                                <Pencil className="w-4 h-4" />
                              </Button>
                            )}
                            {canDelete && (
                              <Button variant="ghost" size="sm" onClick={() => handleDelete(transfer.id)}>
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Data Mutasi' : 'Tambah Data Mutasi'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Siswa *</Label>
                <Select value={formData.siswa_id} onValueChange={(value) => setFormData({...formData, siswa_id: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Siswa" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.filter(s => !s.tanggal_keluar && !s.alasan_keluar).map(student => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.nama} - {classes.find(c => c.id === student.kelas_id)?.nama_kelas}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tanggal Mutasi *</Label>
                <Input
                  type="date"
                  value={formData.tanggal_mutasi}
                  onChange={(e) => setFormData({...formData, tanggal_mutasi: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Jenis Mutasi *</Label>
                <Select value={formData.jenis_mutasi} onValueChange={(value) => setFormData({...formData, jenis_mutasi: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pindah Masuk">Pindah Masuk</SelectItem>
                    <SelectItem value="Pindah Keluar">Pindah Keluar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Nomor Surat</Label>
                <Input
                  value={formData.nomor_surat}
                  onChange={(e) => setFormData({...formData, nomor_surat: e.target.value})}
                  placeholder="Nomor surat mutasi"
                />
              </div>
              {formData.jenis_mutasi === 'Pindah Masuk' ? (
                <div>
                  <Label>Sekolah Asal</Label>
                  <Input
                    value={formData.asal_sekolah}
                    onChange={(e) => setFormData({...formData, asal_sekolah: e.target.value})}
                    placeholder="Nama sekolah asal"
                  />
                </div>
              ) : (
                <div>
                  <Label>Sekolah Tujuan</Label>
                  <Input
                    value={formData.tujuan_sekolah}
                    onChange={(e) => setFormData({...formData, tujuan_sekolah: e.target.value})}
                    placeholder="Nama sekolah tujuan"
                  />
                </div>
              )}
              <div>
                <Label>Alamat Sekolah</Label>
                <Input
                  value={formData.alamat_sekolah}
                  onChange={(e) => setFormData({...formData, alamat_sekolah: e.target.value})}
                  placeholder="Alamat sekolah"
                />
              </div>
            </div>
            <div>
              <Label>Alasan Mutasi</Label>
              <Textarea
                value={formData.alasan}
                onChange={(e) => setFormData({...formData, alasan: e.target.value})}
                placeholder="Alasan mutasi siswa"
              />
            </div>
            <div>
              <Label>Keterangan</Label>
              <Textarea
                value={formData.keterangan}
                onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
                placeholder="Keterangan tambahan"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => { setShowDialog(false); resetForm(); }} disabled={isProcessing}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
                {editingId ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konfirmasi Hapus</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus data mutasi ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleDeleteTransfer(deleteId)} className="bg-red-600 hover:bg-red-700" disabled={isProcessing}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <LoadingOverlay {...loadingState} />

      {/* Surat Mutasi Keluar */}
      {suratKeluar.open && (() => {
        const t = suratKeluar.transfer;
        const stu = students.find(s => s.id === t?.siswa_id);
        const kls = classes.find(c => c.id === stu?.kelas_id);
        return (
          <SuratMutasiKeluar
            open={suratKeluar.open}
            onClose={() => setSuratKeluar({ open: false, transfer: null })}
            transfer={t}
            student={stu}
            kelas={kls}
            schoolProfile={schoolProfile}
            teachers={teachers}
          />
        );
      })()}


    </div>
  );
}