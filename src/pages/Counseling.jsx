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
import { Plus, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import usePKBMClassFilter from '@/hooks/usePKBMClassFilter';
import PKBMFilters from '@/components/pkbm/PKBMFilters';

const initialFormState = {
  siswa_id: '',
  tanggal: format(new Date(), 'yyyy-MM-dd'),
  guru_bk_id: '',
  jenis_konseling: 'Pribadi',
  permasalahan: '',
  tindakan: '',
  hasil: '',
  tindak_lanjut: ''
};

export default function Counseling() {
  const { t, studentWord } = useSchoolTerminology();
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();
  const { canCreate, canEdit, canDelete } = usePageLock('counseling');
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCounseling, setSelectedCounseling] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterKelasForm, setFilterKelasForm] = useState('all');

  const queryClient = useQueryClient();

  const { data: counselings = [], isLoading } = useQuery({
    queryKey: ['counselings'],
    queryFn: () => base44.entities.Counseling.list()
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
    },
  });

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.Counseling.update(id, data), {
        title: 'Memperbarui Data Konseling',
        successMessage: 'Data berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['counselings'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Counseling.create(data), {
        title: 'Menambah Data Konseling',
        successMessage: 'Data konseling berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['counselings'] }); handleClose(); }
      });
    }
  };

  const handleDeleteCounseling = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.Counseling.delete(id), {
        title: 'Menghapus Data Konseling',
        successMessage: 'Data berhasil dihapus',
        errorMessage: 'Gagal menghapus data konseling.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['counselings'] })
      });
    } catch (error) {
      console.error('Error deleting counseling:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
    setFilterKelasForm('all');
  };

  const handleEdit = (item) => {
    setFormData(item);
    setEditingId(item.id);
    setIsOpen(true);
  };

  const handleDelete = (item) => {
    setSelectedCounseling(item);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateOrUpdate(formData, !!editingId, editingId);
  };

  const getStudentName = (studentId) => students.find(s => s.id === studentId)?.nama || '-';
  const getTeacherName = (teacherId) => teachers.find(t => t.id === teacherId)?.nama || '-';

  const pkbmFilterActive = filterPaket !== '' || filterWilayah !== 'all';
  const pkbmClassIds = new Set(filterClasses(classes).map(c => c.id));
  const pkbmAllowedStudentIds = pkbmFilterActive ? new Set(students.filter(s => pkbmClassIds.has(s.kelas_id)).map(s => s.id)) : null;
  const kelasStudentIds = filterKelas !== 'all' ? new Set(students.filter(s => s.kelas_id === filterKelas).map(s => s.id)) : null;
  const filteredCounselings = counselings.filter(c => {
    if (pkbmAllowedStudentIds && !pkbmAllowedStudentIds.has(c.siswa_id)) return false;
    if (kelasStudentIds && !kelasStudentIds.has(c.siswa_id)) return false;
    return true;
  });

  const handlePrintPDF = () => {
    const headers = ['No', t('Siswa'), 'Tanggal', 'Jenis Konseling', `${t('Guru')} BK`, 'Permasalahan', 'Tindakan'];
    const rows = counselings.map((counseling, idx) => [
      idx + 1,
      getStudentName(counseling.siswa_id),
      format(new Date(counseling.tanggal), 'dd/MM/yyyy'),
      counseling.jenis_konseling,
      getTeacherName(counseling.guru_bk_id),
      counseling.permasalahan,
      counseling.tindakan || '-'
    ]);
    exportTableToPDF('Bimbingan Konseling', headers, rows, '', '', schoolProfile);
  };

  const typeColors = {
    'Pribadi': 'bg-blue-100 text-blue-700',
    'Sosial': 'bg-green-100 text-green-700',
    'Belajar': 'bg-yellow-100 text-yellow-700',
    'Karir': 'bg-purple-100 text-purple-700'
  };

  const columns = [
    { header: 'Tanggal', accessor: 'tanggal', render: (row) => format(new Date(row.tanggal), 'dd/MM/yyyy') },
    { header: `Nama ${t('Siswa')}`, accessor: 'siswa_id', render: (row) => <span className="font-semibold">{getStudentName(row.siswa_id)}</span> },
    { header: 'Jenis', accessor: 'jenis_konseling', render: (row) => <Badge className={typeColors[row.jenis_konseling]}>{row.jenis_konseling}</Badge> },
    { header: `${t('Guru')} BK`, accessor: 'guru_bk_id', render: (row) => getTeacherName(row.guru_bk_id) },
    { header: 'Permasalahan', accessor: 'permasalahan', render: (row) => <span className="text-sm">{row.permasalahan?.substring(0, 50)}...</span> }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader 
          title="🧑‍⚕️ Bimbingan Konseling (BK)" 
          description={`Kelola data konseling ${studentWord.toLowerCase()}`}
          actions={
            <>
              <Button onClick={handlePrintPDF} variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
                <Printer className="w-4 h-4 mr-2" />
                Cetak PDF
              </Button>
              {canCreate && (
                <Button onClick={() => setIsOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Data Konseling
                </Button>
              )}
            </>
          }
        />

        <div className="mb-6 flex flex-wrap gap-4 items-end">
          <PKBMFilters
            filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
            filterPaket={filterPaket} setFilterPaket={setFilterPaket}
          />
          <div className="flex-1 min-w-[180px]">
            <Label>{t('Kelas')}</Label>
            <Select value={filterKelas} onValueChange={setFilterKelas}>
              <SelectTrigger><SelectValue placeholder={`Semua ${t('Kelas')}`} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua {t('Kelas')}</SelectItem>
                {filterClasses(classes).map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DataTable 
          columns={columns}
          data={filteredCounselings}
          isLoading={isLoading}
          onEdit={canEdit ? handleEdit : undefined}
          onDelete={canDelete ? handleDelete : undefined}
        />

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Data Konseling' : 'Tambah Data Konseling Baru'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Filter {t('Kelas')}</Label>
                  <Select value={filterKelasForm} onValueChange={setFilterKelasForm}>
                    <SelectTrigger><SelectValue placeholder={`Semua ${t('Kelas')}`} /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua {t('Kelas')}</SelectItem>
                      {filterClasses(classes).map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{studentWord} *</Label>
                  <Select value={formData.siswa_id} onValueChange={(v) => setFormData({...formData, siswa_id: v})}>
                    <SelectTrigger><SelectValue placeholder={`Pilih ${studentWord}`} /></SelectTrigger>
                    <SelectContent>
                      {students.filter(s => !s.tanggal_keluar && !s.alasan_keluar && (filterKelasForm === 'all' || s.kelas_id === filterKelasForm)).map((s) => {
                        const kelas = classes.find(c => c.id === s.kelas_id);
                        return (
                          <SelectItem key={s.id} value={s.id}>
                            {s.nama}{kelas ? ` (${kelas.nama_kelas})` : ''}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Tanggal *</Label>
                <Input type="date" value={formData.tanggal} onChange={(e) => setFormData({...formData, tanggal: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Jenis Konseling *</Label>
                  <Select value={formData.jenis_konseling} onValueChange={(v) => setFormData({...formData, jenis_konseling: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pribadi">Pribadi</SelectItem>
                      <SelectItem value="Sosial">Sosial</SelectItem>
                      <SelectItem value="Belajar">Belajar</SelectItem>
                      <SelectItem value="Karir">Karir</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Guru BK</Label>
                  <Select value={formData.guru_bk_id} onValueChange={(v) => setFormData({...formData, guru_bk_id: v})}>
                    <SelectTrigger><SelectValue placeholder="Pilih Guru BK" /></SelectTrigger>
                    <SelectContent>
                      {teachers.map((t) => (
                        <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Permasalahan *</Label>
                <Textarea value={formData.permasalahan} onChange={(e) => setFormData({...formData, permasalahan: e.target.value})} required rows={3} />
              </div>
              <div>
                <Label>Tindakan</Label>
                <Textarea value={formData.tindakan} onChange={(e) => setFormData({...formData, tindakan: e.target.value})} rows={3} />
              </div>
              <div>
                <Label>Hasil</Label>
                <Textarea value={formData.hasil} onChange={(e) => setFormData({...formData, hasil: e.target.value})} rows={2} />
              </div>
              <div>
                <Label>Tindak Lanjut</Label>
                <Textarea value={formData.tindak_lanjut} onChange={(e) => setFormData({...formData, tindak_lanjut: e.target.value})} rows={2} />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
                  {editingId ? 'Simpan' : 'Tambah'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Data Konseling?</AlertDialogTitle>
              <AlertDialogDescription>
                Anda yakin ingin menghapus data konseling ini?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction onClick={() => handleDeleteCounseling(selectedCounseling?.id)} className="bg-red-600 hover:bg-red-700" disabled={isProcessing}>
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