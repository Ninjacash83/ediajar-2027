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
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Printer, History } from 'lucide-react';
import { toast } from 'sonner';
import StudentViolationHistory from '@/components/violations/StudentViolationHistory';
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
  jenis_pelanggaran: 'Ringan',
  kategori: 'Kedisiplinan',
  deskripsi: '',
  sanksi: '',
  poin: 0,
  pelapor_id: ''
};

export default function Violations() {
  const { canCreate, canEdit, canDelete } = usePageLock('violations');
  const { studentWord, t } = useSchoolTerminology();
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedViolation, setSelectedViolation] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [filterSiswa, setFilterSiswa] = useState('all');
  const [filterKelas, setFilterKelas] = useState('all');
  const [filterKelasForm, setFilterKelasForm] = useState('all');
  const [historyStudent, setHistoryStudent] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const queryClient = useQueryClient();

  const { data: violations = [], isLoading } = useQuery({
    queryKey: ['violations'],
    queryFn: () => base44.entities.Violation.list()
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

  const { data: tataTertibList = [] } = useQuery({
    queryKey: ['tataTertib'],
    queryFn: () => base44.entities.TataTertib.list()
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
      await updateWithProgress(id, data, (id, data) => base44.entities.Violation.update(id, data), {
        title: 'Memperbarui Catatan Pelanggaran',
        successMessage: 'Data berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['violations'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Violation.create(data), {
        title: 'Menambah Catatan Pelanggaran',
        successMessage: 'Catatan pelanggaran berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['violations'] }); handleClose(); }
      });
    }
  };

  const handleDeleteViolation = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.Violation.delete(id), {
        title: 'Menghapus Catatan Pelanggaran',
        successMessage: 'Data berhasil dihapus',
        errorMessage: 'Gagal menghapus catatan pelanggaran.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['violations'] })
      });
    } catch (error) {
      console.error('Error deleting violation:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setFormData(initialFormState);
    setEditingId(null);
    setFilterKelasForm('all');
  };

  const handleEdit = (item) => {
    setFormData({...item, poin: item.poin || 0});
    setEditingId(item.id);
    setIsOpen(true);
  };

  const handleDelete = (item) => {
    setSelectedViolation(item);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {...formData, poin: parseFloat(formData.poin) || 0};
    handleCreateOrUpdate(data, !!editingId, editingId);
  };

  const getStudentName = (studentId) => students.find(s => s.id === studentId)?.nama || '-';
  const getTeacherName = (teacherId) => teachers.find(t => t.id === teacherId)?.nama || '-';

  const typeColors = {
    'Ringan': 'bg-yellow-100 text-yellow-700',
    'Sedang': 'bg-orange-100 text-orange-700',
    'Berat': 'bg-red-100 text-red-700'
  };

  const pkbmFilterActive = filterPaket !== '' || filterWilayah !== 'all';
  const pkbmClassIds = new Set(filterClasses(classes).map(c => c.id));
  const pkbmAllowedStudentIds = pkbmFilterActive ? new Set(students.filter(s => pkbmClassIds.has(s.kelas_id)).map(s => s.id)) : null;

  const kelasStudentIds = filterKelas !== 'all' ? new Set(students.filter(s => s.kelas_id === filterKelas).map(s => s.id)) : null;
  const activeStudentIds = new Set(students.filter(s => !s.tanggal_keluar && !s.alasan_keluar).map(s => s.id));

  const filteredData = violations.filter(v => {
    if (!activeStudentIds.has(v.siswa_id)) return false;
    if (filterSiswa !== 'all' && v.siswa_id !== filterSiswa) return false;
    if (kelasStudentIds && !kelasStudentIds.has(v.siswa_id)) return false;
    if (pkbmAllowedStudentIds && !pkbmAllowedStudentIds.has(v.siswa_id)) return false;
    return true;
  });

  const handlePrintPDF = () => {
    const headers = ['No', t('Siswa'), 'Tanggal', 'Jenis', 'Kategori', 'Poin', 'Deskripsi', 'Sanksi', 'Pelapor'];
    const rows = filteredData.map((violation, idx) => [
      idx + 1,
      getStudentName(violation.siswa_id),
      format(new Date(violation.tanggal), 'dd/MM/yyyy'),
      violation.jenis_pelanggaran,
      violation.kategori,
      violation.poin || 0,
      violation.deskripsi,
      violation.sanksi || '-',
      getTeacherName(violation.pelapor_id)
    ]);
    exportTableToPDF(`Catatan Pelanggaran ${t('Siswa')}`, headers, rows, '', '', schoolProfile);
  };

  const studentViolationCount = {};
  violations.forEach(v => {
    if (!studentViolationCount[v.siswa_id]) {
      studentViolationCount[v.siswa_id] = { count: 0, totalPoin: 0 };
    }
    studentViolationCount[v.siswa_id].count++;
    studentViolationCount[v.siswa_id].totalPoin += (v.poin || 0);
  });

  const columns = [
    { header: 'Tanggal', accessor: 'tanggal', render: (row) => format(new Date(row.tanggal), 'dd/MM/yyyy') },
    { header: `Nama ${t('Siswa')}`, accessor: 'siswa_id', render: (row) => <span className="font-semibold">{getStudentName(row.siswa_id)}</span> },
    { header: 'Jenis', accessor: 'jenis_pelanggaran', render: (row) => <Badge className={typeColors[row.jenis_pelanggaran]}>{row.jenis_pelanggaran}</Badge> },
    { header: 'Kategori', accessor: 'kategori' },
    { header: 'Poin', accessor: 'poin', render: (row) => <Badge variant="outline">{row.poin || 0}</Badge> },
    { header: 'Deskripsi', accessor: 'deskripsi', render: (row) => <span className="text-sm">{row.deskripsi?.substring(0, 40)}...</span> },
    {
      header: 'Riwayat',
      accessor: 'riwayat',
      render: (row) => {
        const student = students.find(s => s.id === row.siswa_id);
        return (
          <Button
            size="sm"
            variant="outline"
            className="border-indigo-400 text-indigo-600 hover:bg-indigo-50"
            onClick={(e) => { e.stopPropagation(); setHistoryStudent(student); setHistoryOpen(true); }}
          >
            <History className="w-3 h-3 mr-1" />
            Riwayat
          </Button>
        );
      }
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader 
          title={`⚠️ Catatan Pelanggaran ${studentWord}`} 
          description={`Kelola catatan pelanggaran dan poin ${studentWord.toLowerCase()}`}
          actions={
            <>
              <Button onClick={handlePrintPDF} variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
                <Printer className="w-4 h-4 mr-2" />
                Cetak PDF
              </Button>
              {canCreate && (
                <Button onClick={() => setIsOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Pelanggaran
                </Button>
              )}
            </>
          }
        />

        <Card className="mb-6">
          <CardContent className="p-4 flex flex-wrap gap-4 items-end">
            <PKBMFilters
              filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
              filterPaket={filterPaket} setFilterPaket={setFilterPaket}
            />
            <Select value={filterKelas} onValueChange={setFilterKelas}>
              <SelectTrigger className="w-56">
                <SelectValue placeholder={`Filter ${t('Kelas')}`} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua {t('Kelas')}</SelectItem>
                {filterClasses(classes).map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterSiswa} onValueChange={setFilterSiswa}>
              <SelectTrigger className="w-56">
                <SelectValue placeholder={`Filter ${t('Siswa')}`} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua {t('Siswa')}</SelectItem>
                {students.filter(s => !s.tanggal_keluar && !s.alasan_keluar && (!pkbmAllowedStudentIds || pkbmAllowedStudentIds.has(s.id)) && (!kelasStudentIds || kelasStudentIds.has(s.id))).map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.nama} {studentViolationCount[s.id] && `(${studentViolationCount[s.id].count} pelanggaran, ${studentViolationCount[s.id].totalPoin} poin)`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <DataTable 
          columns={columns}
          data={filteredData}
          isLoading={isLoading}
          onEdit={canEdit ? handleEdit : undefined}
          onDelete={canDelete ? handleDelete : undefined}
        />

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Catatan Pelanggaran' : 'Tambah Catatan Pelanggaran'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Filter {t('Kelas')}</Label>
                  <Select value={filterKelasForm} onValueChange={setFilterKelasForm}>
                    <SelectTrigger><SelectValue placeholder={`Semua ${t('Kelas')}`} /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua {t('Kelas')}</SelectItem>
                      {classes.map((c) => (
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
                <div>
                  <Label>Tanggal *</Label>
                  <Input type="date" value={formData.tanggal} onChange={(e) => setFormData({...formData, tanggal: e.target.value})} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Jenis Pelanggaran *</Label>
                  <Select value={formData.jenis_pelanggaran} onValueChange={(v) => setFormData({...formData, jenis_pelanggaran: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ringan">Ringan</SelectItem>
                      <SelectItem value="Sedang">Sedang</SelectItem>
                      <SelectItem value="Berat">Berat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Kategori *</Label>
                  <Select value={formData.kategori} onValueChange={(v) => setFormData({...formData, kategori: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Kedisiplinan">Kedisiplinan</SelectItem>
                      <SelectItem value="Ketertiban">Ketertiban</SelectItem>
                      <SelectItem value="Kebersihan">Kebersihan</SelectItem>
                      <SelectItem value="Kesopanan">Kesopanan</SelectItem>
                      <SelectItem value="Keamanan">Keamanan</SelectItem>
                      <SelectItem value="Akademik">Akademik</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <Label className="text-blue-700 font-semibold">📋 Pilih dari Tata Tertib</Label>
                <p className="text-xs text-blue-500 mb-2">Pilih pelanggaran untuk mengisi otomatis jenis, kategori, sanksi, dan poin</p>
                <Select onValueChange={(id) => {
                  const rule = tataTertibList.find(r => r.id === id);
                  if (rule) {
                    setFormData(prev => ({
                      ...prev,
                      deskripsi: rule.nama_pelanggaran,
                      jenis_pelanggaran: rule.tingkat || prev.jenis_pelanggaran,
                      kategori: rule.kategori || prev.kategori,
                      sanksi: rule.sanksi || '',
                      poin: rule.poin ?? prev.poin
                    }));
                  }
                }}>
                  <SelectTrigger className="w-full h-auto min-h-9 whitespace-normal [&>span]:whitespace-normal [&>span]:text-left [&>span]:break-words [&>span]:pr-2">
                    <SelectValue placeholder="-- Pilih pelanggaran dari daftar tata tertib --" />
                  </SelectTrigger>
                  <SelectContent className="max-w-xl">
                    {tataTertibList.map(r => (
                      <SelectItem key={r.id} value={r.id} className="whitespace-normal h-auto py-2 items-start">
                        <span className="break-words leading-snug">[{r.tingkat}] {r.nama_pelanggaran} ({r.poin} poin)</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Deskripsi *</Label>
                <Textarea value={formData.deskripsi} onChange={(e) => setFormData({...formData, deskripsi: e.target.value})} required rows={3} />
              </div>
              <div>
                <Label>Sanksi</Label>
                <Textarea value={formData.sanksi} onChange={(e) => setFormData({...formData, sanksi: e.target.value})} rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Poin</Label>
                  <Input type="number" value={formData.poin} onChange={(e) => setFormData({...formData, poin: e.target.value})} />
                </div>
                <div>
                  <Label>Pelapor</Label>
                  <Select value={formData.pelapor_id} onValueChange={(v) => setFormData({...formData, pelapor_id: v})}>
                    <SelectTrigger><SelectValue placeholder={`Pilih ${t('Guru')}`} /></SelectTrigger>
                    <SelectContent>
                      {teachers.map((t) => (
                        <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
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
              <AlertDialogTitle>Hapus Catatan Pelanggaran?</AlertDialogTitle>
              <AlertDialogDescription>
                Anda yakin ingin menghapus catatan pelanggaran ini?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction onClick={() => handleDeleteViolation(selectedViolation?.id)} className="bg-red-600 hover:bg-red-700" disabled={isProcessing}>
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <LoadingOverlay {...loadingState} />

        <StudentViolationHistory
          open={historyOpen}
          onClose={() => { setHistoryOpen(false); setHistoryStudent(null); }}
          student={historyStudent}
          violations={violations}
          teachers={teachers}
        />
      </div>
    </div>
  );
}