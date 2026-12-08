import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Award, Plus, Eye, Trash2, Printer, Star } from 'lucide-react';
import { toast } from 'sonner';
import moment from 'moment';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import usePKBMClassFilter from '@/hooks/usePKBMClassFilter';
import PKBMFilters from '@/components/pkbm/PKBMFilters';

const POIN_TINGKAT = {
  'Internasional': 50,
  'Nasional': 40,
  'Provinsi': 30,
  'Kabupaten/Kota': 20,
  'Kecamatan': 10,
  'Sekolah': 5,
};

export default function StudentAchievement() {
  const { canCreate, canEdit, canDelete } = usePageLock('student_achievement');
  const { studentWord } = useSchoolTerminology();
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [showDialog, setShowDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    siswa_id: '',
    jenis_prestasi: 'Akademik',
    nama_prestasi: '',
    tingkat: 'Sekolah',
    peringkat: '',
    penyelenggara: '',
    tanggal_lomba: '',
    tempat: '',
    pembimbing: '',
    keterangan: '',
    poin_prestasi: 5,
    sumber_poin: 'Manual',
  });

  const queryClient = useQueryClient();

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const { data: achievements = [], isLoading } = useQuery({
    queryKey: ['achievements'],
    queryFn: () => base44.entities.StudentAchievement?.list('-tanggal_lomba') || []
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
    staleTime: 5 * 60 * 1000
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });



  const resetForm = () => {
    setFormData({
      siswa_id: '',
      jenis_prestasi: 'Akademik',
      nama_prestasi: '',
      tingkat: 'Sekolah',
      peringkat: '',
      penyelenggara: '',
      tanggal_lomba: '',
      tempat: '',
      pembimbing: '',
      keterangan: '',
      poin_prestasi: 5,
      sumber_poin: 'Manual',
    });
    setIsEditing(false);
    setSelectedAchievement(null);
  };

  const handleSubmit = async () => {
    if (!formData.siswa_id || !formData.nama_prestasi) {
      toast.error('Mohon isi semua field yang wajib');
      return;
    }
    if (isEditing && selectedAchievement) {
      await updateWithProgress(selectedAchievement.id, formData, (id, data) => base44.entities.StudentAchievement.update(id, data), {
        title: 'Memperbarui Prestasi',
        successMessage: 'Prestasi berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['achievements'] }); setShowDialog(false); resetForm(); setIsEditing(false); }
      });
    } else {
      await createWithProgress(formData, (data) => base44.entities.StudentAchievement.create(data), {
        title: 'Menambah Prestasi',
        successMessage: 'Prestasi berhasil disimpan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['achievements'] }); setShowDialog(false); resetForm(); }
      });
    }
  };

  const handleEdit = (achievement) => {
    setFormData({
      siswa_id: achievement.siswa_id,
      jenis_prestasi: achievement.jenis_prestasi,
      nama_prestasi: achievement.nama_prestasi,
      tingkat: achievement.tingkat,
      peringkat: achievement.peringkat || '',
      penyelenggara: achievement.penyelenggara || '',
      tanggal_lomba: achievement.tanggal_lomba || '',
      tempat: achievement.tempat || '',
      pembimbing: achievement.pembimbing || '',
      keterangan: achievement.keterangan || '',
      poin_prestasi: achievement.poin_prestasi || POIN_TINGKAT[achievement.tingkat] || 5,
      sumber_poin: achievement.sumber_poin || 'Manual',
    });
    setSelectedAchievement(achievement);
    setIsEditing(true);
    setShowDialog(true);
  };

  const getStudentName = (siswaId) => {
    const student = students.find(s => s.id === siswaId);
    return student?.nama || '-';
  };

  const pkbmFilterActive = filterPaket !== '' || filterWilayah !== 'all';
  const pkbmClassIds = new Set(filterClasses(classes).map(c => c.id));
  const pkbmAllowedStudentIds = pkbmFilterActive ? new Set(students.filter(s => pkbmClassIds.has(s.kelas_id)).map(s => s.id)) : null;
  const filteredAchievements = pkbmAllowedStudentIds
    ? achievements.filter(a => pkbmAllowedStudentIds.has(a.siswa_id))
    : achievements;

  const handleExportPDF = () => {
    const headers = ['No', 'Tanggal', 'Nama Siswa', 'Prestasi', 'Jenis', 'Tingkat', 'Peringkat', 'Penyelenggara', 'Tempat', 'Pembimbing'];
    const rows = achievements.map((achievement, index) => [
      index + 1,
      achievement.tanggal_lomba ? moment(achievement.tanggal_lomba).format('DD/MM/YYYY') : '-',
      getStudentName(achievement.siswa_id),
      achievement.nama_prestasi || '-',
      achievement.jenis_prestasi || '-',
      achievement.tingkat || '-',
      achievement.peringkat || '-',
      achievement.penyelenggara || '-',
      achievement.tempat || '-',
      achievement.pembimbing || '-'
    ]);
    exportTableToPDF('Buku Prestasi Siswa', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { 
      header: 'Tanggal', 
      accessor: 'tanggal_lomba',
      render: (row) => {
        if (!row.tanggal_lomba) return '-';
        return moment(row.tanggal_lomba).format('DD/MM/YYYY');
      }
    },
    { 
      header: 'Nama Siswa', 
      accessor: 'siswa_id',
      render: (row) => getStudentName(row.siswa_id)
    },
    { header: 'Prestasi', accessor: 'nama_prestasi' },
    { header: 'Jenis', accessor: 'jenis_prestasi' },
    { header: 'Tingkat', accessor: 'tingkat' },
    { 
      header: 'Peringkat', 
      accessor: 'peringkat',
      render: (row) => row.peringkat || '-'
    },
    {
      header: 'Poin',
      accessor: 'poin_prestasi',
      render: (row) => row.poin_prestasi
        ? <span className="font-bold text-emerald-600">+{row.poin_prestasi}</span>
        : <span className="text-gray-400">-</span>
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title={`Buku Prestasi ${studentWord}`}
        description={`Catat dan kelola prestasi akademik dan non-akademik ${studentWord.toLowerCase()}`}
        actions={
          <div className="flex gap-2">
            <Button onClick={handleExportPDF} variant="outline">
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => {
                resetForm();
                setShowDialog(true);
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Tambah Prestasi
              </Button>
            )}
          </div>
        }
      />

      <div className="flex flex-wrap gap-4 items-end mb-4">
        <PKBMFilters
          filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
          filterPaket={filterPaket} setFilterPaket={setFilterPaket}
        />
      </div>

      <DataTable
        columns={columns}
        data={filteredAchievements}
        isLoading={isLoading}
        emptyMessage="Belum ada data prestasi"
        actions={(row) => (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedAchievement(row);
                setShowViewDialog(true);
              }}
            >
              <Eye className="w-4 h-4" />
            </Button>
            {canEdit && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleEdit(row)}
              >
                Edit
              </Button>
            )}
            {canDelete && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  setSelectedAchievement(row);
                  setDeleteDialog(true);
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        )}
      />

      {/* Create Dialog */}
      <Dialog open={showDialog} onOpenChange={(open) => {
        setShowDialog(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit Prestasi Siswa' : 'Tambah Prestasi Siswa'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nama Siswa *</Label>
              <Select value={formData.siswa_id} onValueChange={(value) => setFormData({ ...formData, siswa_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Siswa" />
                </SelectTrigger>
                <SelectContent>
                  {students.filter(s => !s.tanggal_keluar && !s.alasan_keluar).map(student => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.nama} - {student.nis}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Jenis Prestasi *</Label>
                <Select value={formData.jenis_prestasi} onValueChange={(value) => setFormData({ ...formData, jenis_prestasi: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Akademik">Akademik</SelectItem>
                    <SelectItem value="Non-Akademik">Non-Akademik</SelectItem>
                    <SelectItem value="Olahraga">Olahraga</SelectItem>
                    <SelectItem value="Seni">Seni</SelectItem>
                    <SelectItem value="Keagamaan">Keagamaan</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tingkat *</Label>
                <Select value={formData.tingkat} onValueChange={(value) => setFormData({ ...formData, tingkat: value, poin_prestasi: POIN_TINGKAT[value] || 5 })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sekolah">Sekolah</SelectItem>
                    <SelectItem value="Kecamatan">Kecamatan</SelectItem>
                    <SelectItem value="Kabupaten/Kota">Kabupaten/Kota</SelectItem>
                    <SelectItem value="Provinsi">Provinsi</SelectItem>
                    <SelectItem value="Nasional">Nasional</SelectItem>
                    <SelectItem value="Internasional">Internasional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="flex items-center gap-1"><Star className="w-3 h-3 text-amber-500" />Poin Prestasi</Label>
                <Input
                  type="number"
                  min={0}
                  value={formData.poin_prestasi}
                  onChange={(e) => setFormData({ ...formData, poin_prestasi: Number(e.target.value) })}
                />
              </div>
            </div>

            <div>
              <Label>Nama Prestasi *</Label>
              <Input
                value={formData.nama_prestasi}
                onChange={(e) => setFormData({ ...formData, nama_prestasi: e.target.value })}
                placeholder="Contoh: Olimpiade Matematika"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Peringkat</Label>
                <Input
                  value={formData.peringkat}
                  onChange={(e) => setFormData({ ...formData, peringkat: e.target.value })}
                  placeholder="Contoh: Juara 1"
                />
              </div>
              <div>
                <Label>Tanggal Lomba</Label>
                <Input
                  type="date"
                  value={formData.tanggal_lomba}
                  onChange={(e) => setFormData({ ...formData, tanggal_lomba: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label>Penyelenggara</Label>
              <Input
                value={formData.penyelenggara}
                onChange={(e) => setFormData({ ...formData, penyelenggara: e.target.value })}
                placeholder="Nama penyelenggara lomba"
              />
            </div>

            <div>
              <Label>Tempat</Label>
              <Input
                value={formData.tempat}
                onChange={(e) => setFormData({ ...formData, tempat: e.target.value })}
                placeholder="Lokasi lomba"
              />
            </div>

            <div>
              <Label>Pembimbing</Label>
              <Input
                value={formData.pembimbing}
                onChange={(e) => setFormData({ ...formData, pembimbing: e.target.value })}
                placeholder="Nama pembimbing"
              />
            </div>

            <div>
              <Label>Keterangan</Label>
              <Textarea
                value={formData.keterangan}
                onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                rows={3}
                placeholder="Keterangan tambahan"
              />
            </div>

            <div className="flex gap-2 justify-end pt-4 border-t">
              <Button variant="outline" onClick={() => {
                setShowDialog(false);
                resetForm();
              }} disabled={isProcessing}>
                Batal
              </Button>
              <Button onClick={handleSubmit} disabled={isProcessing}>
                {isEditing ? 'Perbarui' : 'Simpan'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detail Prestasi</DialogTitle>
          </DialogHeader>
          {selectedAchievement && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-gray-500">Nama Siswa</Label>
                  <p className="font-medium">{getStudentName(selectedAchievement.siswa_id)}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Tanggal</Label>
                  <p className="font-medium">{moment(selectedAchievement.tanggal_lomba).format('DD MMMM YYYY')}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Jenis Prestasi</Label>
                  <p className="font-medium">{selectedAchievement.jenis_prestasi}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Tingkat</Label>
                  <p className="font-medium">{selectedAchievement.tingkat}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-gray-500">Nama Prestasi</Label>
                  <p className="font-medium">{selectedAchievement.nama_prestasi}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Peringkat</Label>
                  <p className="font-medium">{selectedAchievement.peringkat || '-'}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Penyelenggara</Label>
                  <p className="font-medium">{selectedAchievement.penyelenggara || '-'}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Tempat</Label>
                  <p className="font-medium">{selectedAchievement.tempat || '-'}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Pembimbing</Label>
                  <p className="font-medium">{selectedAchievement.pembimbing || '-'}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Poin Prestasi</Label>
                  <p className="font-bold text-emerald-600">{selectedAchievement.poin_prestasi ? `+${selectedAchievement.poin_prestasi}` : '-'}</p>
                </div>
                {selectedAchievement.keterangan && (
                  <div className="col-span-2">
                    <Label className="text-gray-500">Keterangan</Label>
                    <p className="font-medium">{selectedAchievement.keterangan}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Prestasi</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus data prestasi ini?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={async () => {
              setDeleteDialog(false);
              await deleteWithProgress(selectedAchievement.id, (id) => base44.entities.StudentAchievement.delete(id), {
                title: 'Menghapus Prestasi',
                successMessage: 'Prestasi berhasil dihapus',
                onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['achievements'] }); setSelectedAchievement(null); }
              });
            }} disabled={isProcessing}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <LoadingOverlay {...loadingState} />
      </div>
      );
      }