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
import { Plus, Pencil, Trash2, Printer, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function StudentGraduation() {
  const { canCreate, canEdit, canDelete } = usePageLock('student_graduation');
  const { studentWord } = useSchoolTerminology();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const jenjang = useSchoolJenjang();
  const [showDialog, setShowDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [filterYear, setFilterYear] = useState('');
  const [formData, setFormData] = useState({
    siswa_id: '',
    tahun_ajaran: '',
    tanggal_lulus: format(new Date(), 'yyyy-MM-dd'),
    nomor_ijazah: '',
    nomor_skhun: '',
    rata_rata_nilai: '',
    predikat: '',
    sekolah_lanjutan: '',
    keterangan: ''
  });

  const queryClient = useQueryClient();

  const { data: graduations = [] } = useQuery({
    queryKey: ['studentGraduations'],
    queryFn: () => base44.entities.StudentGraduation.list('-tanggal_lulus')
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

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.StudentGraduation.update(id, data), {
        title: 'Memperbarui Data Kelulusan',
        successMessage: 'Data kelulusan berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['studentGraduations'] }); setShowDialog(false); resetForm(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.StudentGraduation.create(data), {
        title: 'Menambah Data Kelulusan',
        successMessage: 'Data kelulusan berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['studentGraduations'] }); setShowDialog(false); resetForm(); }
      });
    }
  };

  const handleDeleteGraduation = async (id) => {
    setShowDeleteDialog(false);
    await deleteWithProgress(id, (id) => base44.entities.StudentGraduation.delete(id), {
      title: 'Menghapus Data Kelulusan',
      successMessage: 'Data kelulusan berhasil dihapus',
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentGraduations'] })
    });
  };

  const resetForm = () => {
    setFormData({
      siswa_id: '',
      tahun_ajaran: '',
      tanggal_lulus: format(new Date(), 'yyyy-MM-dd'),
      nomor_ijazah: '',
      nomor_skhun: '',
      rata_rata_nilai: '',
      predikat: '',
      sekolah_lanjutan: '',
      keterangan: ''
    });
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const handleEdit = (graduation) => {
    setFormData(graduation);
    setEditingId(graduation.id);
    setShowDialog(true);
  };

  const handleDelete = (id) => {
    setDeleteId(id);
    setShowDeleteDialog(true);
  };

  const printToPDF = () => {
    const headers = ['No', 'Nama Siswa', 'Kelas', 'Tahun Ajaran', 'Tanggal Lulus', 'No. Ijazah', 'Predikat', 'Rata-rata'];
    const rows = filteredGraduations.map((graduation, idx) => {
      const student = students.find(s => s.id === graduation.siswa_id);
      const cls = classes.find(c => c.id === student?.kelas_id);
      return [
        idx + 1,
        student?.nama || '-',
        cls?.nama_kelas || '-',
        graduation.tahun_ajaran,
        format(parseISO(graduation.tanggal_lulus), 'dd/MM/yyyy'),
        graduation.nomor_ijazah || '-',
        graduation.predikat || '-',
        graduation.rata_rata_nilai || '-'
      ];
    });
    exportTableToPDF('Buku Kelulusan Siswa', headers, rows, '', '', schoolProfile);
  };

  const filteredGraduations = graduations.filter(g => !filterYear || g.tahun_ajaran === filterYear);
  const uniqueYears = [...new Set(graduations.map(g => g.tahun_ajaran))];

  // Tentukan tingkat akhir berdasarkan jenjang (cocokkan dengan field tingkat atau angka dalam nama kelas)
  const finalGradeNumber = jenjang === 'SD' ? 6 : jenjang === 'SMA' ? 12 : 9;
  // Mapping tingkat romawi -> angka untuk SMP
  const tingkatMap = { 'I':1,'II':2,'III':3,'IV':4,'V':5,'VI':6,'VII':7,'VIII':8,'IX':9,'X':10,'XI':11,'XII':12 };

  const finalClasses = classes.filter(c => {
    // Coba cocokkan field tingkat (romawi atau angka)
    if (c.tingkat) {
      const t = String(c.tingkat).trim().toUpperCase();
      const num = tingkatMap[t] || parseInt(t);
      if (!isNaN(num)) return num === finalGradeNumber;
    }
    // Fallback: cari angka dalam nama kelas
    const match = (c.nama_kelas || '').match(/\d+/);
    return match ? parseInt(match[0]) === finalGradeNumber : false;
  });
  const finalClassIds = new Set(finalClasses.map(c => c.id));

  // Siswa yang ada di kelas tingkat akhir
  const eligibleStudents = students.filter(s =>
    !s.tanggal_keluar && !s.alasan_keluar && finalClassIds.has(s.kelas_id)
  );

  return (
    <div>
      <PageHeader
        title={`🎓 Buku Kelulusan ${studentWord}`}
        description={`Kelola data kelulusan ${studentWord.toLowerCase()}`}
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
            <Label>Filter Tahun Ajaran:</Label>
            <Select value={filterYear} onValueChange={setFilterYear}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Semua" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua</SelectItem>
                {uniqueYears.map(year => (
                  <SelectItem key={year} value={year}>{year}</SelectItem>
                ))}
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
                  <th className="text-left p-3">Tahun Ajaran</th>
                  <th className="text-left p-3">Tanggal Lulus</th>
                  <th className="text-left p-3">No. Ijazah</th>
                  <th className="text-left p-3">Predikat</th>
                  <th className="text-left p-3">Rata-rata</th>
                  {(canEdit || canDelete) && (
                    <th className="text-center p-3">Aksi</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredGraduations.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="text-center py-8 text-gray-500">
                      Belum ada data kelulusan siswa
                    </td>
                  </tr>
                ) : (
                  filteredGraduations.map((graduation, idx) => {
                    const student = students.find(s => s.id === graduation.siswa_id);
                    const cls = classes.find(c => c.id === student?.kelas_id);
                    return (
                      <tr key={graduation.id} className="border-b hover:bg-gray-50">
                        <td className="p-3">{idx + 1}</td>
                        <td className="p-3 font-medium">{student?.nama}</td>
                        <td className="p-3">{cls?.nama_kelas}</td>
                        <td className="p-3">{graduation.tahun_ajaran}</td>
                        <td className="p-3">{format(parseISO(graduation.tanggal_lulus), 'dd MMM yyyy', { locale: id })}</td>
                        <td className="p-3">{graduation.nomor_ijazah}</td>
                        <td className="p-3">
                          {graduation.predikat && (
                            <Badge className={
                              graduation.predikat === 'Sangat Baik' ? 'bg-green-100 text-green-700' :
                              graduation.predikat === 'Baik' ? 'bg-blue-100 text-blue-700' :
                              'bg-yellow-100 text-yellow-700'
                            }>
                              {graduation.predikat}
                            </Badge>
                          )}
                        </td>
                        <td className="p-3">{graduation.rata_rata_nilai}</td>
                        {(canEdit || canDelete) && (
                          <td className="p-3">
                            <div className="flex gap-2 justify-center">
                              {canEdit && (
                                <Button variant="ghost" size="sm" onClick={() => handleEdit(graduation)}>
                                  <Pencil className="w-4 h-4" />
                                </Button>
                              )}
                              {canDelete && (
                                <Button variant="ghost" size="sm" onClick={() => handleDelete(graduation.id)}>
                                  <Trash2 className="w-4 h-4 text-red-600" />
                                </Button>
                              )}
                            </div>
                          </td>
                        )}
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
            <DialogTitle>{editingId ? 'Edit Data Kelulusan' : 'Tambah Data Kelulusan'}</DialogTitle>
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
                    {eligibleStudents.length === 0 && (
                      <SelectItem value="_none" disabled>
                        Tidak ada siswa kelas {finalGradeNumber}
                      </SelectItem>
                    )}
                    {eligibleStudents.map(student => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.nama} - {classes.find(c => c.id === student.kelas_id)?.nama_kelas}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tahun Ajaran *</Label>
                <Input
                  value={formData.tahun_ajaran}
                  onChange={(e) => setFormData({...formData, tahun_ajaran: e.target.value})}
                  placeholder="Contoh: 2023/2024"
                  required
                />
              </div>
              <div>
                <Label>Tanggal Lulus *</Label>
                <Input
                  type="date"
                  value={formData.tanggal_lulus}
                  onChange={(e) => setFormData({...formData, tanggal_lulus: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Nomor Ijazah</Label>
                <Input
                  value={formData.nomor_ijazah}
                  onChange={(e) => setFormData({...formData, nomor_ijazah: e.target.value})}
                  placeholder="Nomor ijazah"
                />
              </div>
              <div>
                <Label>Nomor SKHUN</Label>
                <Input
                  value={formData.nomor_skhun}
                  onChange={(e) => setFormData({...formData, nomor_skhun: e.target.value})}
                  placeholder="Nomor SKHUN"
                />
              </div>
              <div>
                <Label>Rata-rata Nilai</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.rata_rata_nilai}
                  onChange={(e) => setFormData({...formData, rata_rata_nilai: e.target.value})}
                  placeholder="Contoh: 85.5"
                />
              </div>
              <div>
                <Label>Predikat</Label>
                <Select value={formData.predikat} onValueChange={(value) => setFormData({...formData, predikat: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Predikat" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sangat Baik">Sangat Baik</SelectItem>
                    <SelectItem value="Baik">Baik</SelectItem>
                    <SelectItem value="Cukup">Cukup</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Sekolah Lanjutan</Label>
                <Input
                  value={formData.sekolah_lanjutan}
                  onChange={(e) => setFormData({...formData, sekolah_lanjutan: e.target.value})}
                  placeholder="Nama SMA/SMK lanjutan"
                />
              </div>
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
              Apakah Anda yakin ingin menghapus data kelulusan ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleDeleteGraduation(deleteId)} className="bg-red-600 hover:bg-red-700" disabled={isProcessing}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <LoadingOverlay {...loadingState} />
    </div>
  );
}