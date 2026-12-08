import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PageHeader from '@/components/ui/PageHeader';
import { Users, Plus, Pencil, Trash2, Clock, Printer, Calendar } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import usePKBMClassFilter from '@/hooks/usePKBMClassFilter';
import PKBMFilters from '@/components/pkbm/PKBMFilters';

export default function StudentDuty() {
  const { canCreate, canEdit, canDelete } = usePageLock('student_duty');
  const { studentWord, classWord } = useSchoolTerminology();
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingDuty, setEditingDuty] = useState(null);
  const [selectedClass, setSelectedClass] = useState('all');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [formData, setFormData] = useState({
    hari: 'Senin',
    kelas_id: '',
    siswa_id: '',
    area_piket: 'Kelas',
    jam_mulai: '06:30',
    jam_selesai: '07:00'
  });

  const { data: duties = [] } = useQuery({
    queryKey: ['studentDuties'],
    queryFn: () => base44.entities.StudentDuty.list()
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
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.StudentDuty.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['studentDuties']);
      toast.success('Jadwal piket berhasil ditambahkan');
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.StudentDuty.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['studentDuties']);
      toast.success('Jadwal piket berhasil diperbarui');
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.StudentDuty.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['studentDuties']);
      toast.success('Jadwal piket berhasil dihapus');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingDuty) {
      updateMutation.mutate({ id: editingDuty.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (duty) => {
    setEditingDuty(duty);
    setFormData(duty);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    setDeleteId(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId);
      setShowDeleteDialog(false);
      setDeleteId(null);
    }
  };

  const resetForm = () => {
    setFormData({
      hari: 'Senin',
      kelas_id: '',
      siswa_id: '',
      area_piket: 'Kelas',
      jam_mulai: '06:30',
      jam_selesai: '07:00'
    });
    setEditingDuty(null);
    setShowForm(false);
  };

  const pkbmFilterActive = filterPaket !== '' || filterWilayah !== 'all';
  const pkbmClassIds = new Set(filterClasses(classes).map(c => c.id));

  const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

  const defaultAreas = ['Kelas', 'Halaman', 'Toilet', 'Perpustakaan', 'Kantin', 'Musholla', 'Lapangan'];
  const [customAreas, setCustomAreas] = useState([]);
  const [newAreaInput, setNewAreaInput] = useState('');
  const [showNewAreaInput, setShowNewAreaInput] = useState(false);

  const allAreas = [...defaultAreas, ...customAreas];

  const handleAddArea = () => {
    const trimmed = newAreaInput.trim();
    if (trimmed && !allAreas.includes(trimmed)) {
      setCustomAreas(prev => [...prev, trimmed]);
      setFormData(prev => ({ ...prev, area_piket: trimmed }));
    }
    setNewAreaInput('');
    setShowNewAreaInput(false);
  };

  const handlePrintPDF = () => {
    const headers = ['Hari', `Nama ${studentWord}`, classWord, 'Area', 'Jam'];
    const rows = duties.map((item) => [
      item.hari || '-',
      students.find(s => s.id === item.siswa_id)?.nama || '-',
      classes.find(c => c.id === item.kelas_id)?.nama_kelas || '-',
      item.area_piket || '-',
      `${item.jam_mulai || '-'} - ${item.jam_selesai || '-'}`
    ]);
    exportTableToPDF(`Jadwal Piket ${studentWord}`, headers, rows, '', '', schoolProfile);
  };

  return (
    <div>
      <PageHeader
        title={`Jadwal Piket ${studentWord}`}
        description={`Kelola jadwal piket ${studentWord.toLowerCase()}`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrintPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Jadwal Piket
              </Button>
            )}
          </div>
        }
      />

      {/* Filter Kelas */}
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <PKBMFilters
          filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
          filterPaket={filterPaket} setFilterPaket={setFilterPaket}
        />
        <div>
          <Label className="mb-2 block">Filter {classWord}</Label>
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger className="w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua {classWord}</SelectItem>
              {filterClasses(classes).map(kelas => (
                <SelectItem key={kelas.id} value={kelas.id}>{kelas.nama_kelas}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Display Duties by Day */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {days.map(day => {
          const dayDuties = duties.filter(d => {
            if (d.hari !== day) return false;
            if (pkbmFilterActive && !pkbmClassIds.has(d.kelas_id)) return false;
            if (selectedClass === 'all') return true;
            return d.kelas_id === selectedClass;
          });
          return (
            <Card key={day} className="overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  {day}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {dayDuties.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">Tidak ada jadwal piket</p>
                ) : (
                  <div className="space-y-3">
                    {dayDuties.map(duty => {
                      const student = students.find(s => s.id === duty.siswa_id);
                      const kelas = classes.find(c => c.id === duty.kelas_id);
                      return (
                        <div key={duty.id} className="border rounded-lg p-3 bg-gray-50 hover:bg-gray-100 transition-colors">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex-1">
                              <p className="font-semibold text-sm">{student?.nama || `${studentWord} tidak ditemukan`}</p>
                              <p className="text-xs text-gray-600">{kelas?.nama_kelas} • {duty.area_piket}</p>
                            </div>
                            <div className="flex gap-1">
                              {canEdit && (
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => handleEdit(duty)}>
                                  <Pencil className="w-3.5 h-3.5" />
                                </Button>
                              )}
                              {canDelete && (
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => handleDelete(duty.id)}>
                                  <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                </Button>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-600">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{duty.jam_mulai} - {duty.jam_selesai}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingDuty ? 'Edit Jadwal Piket' : 'Tambah Jadwal Piket'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Hari</Label>
              <Select value={formData.hari} onValueChange={(val) => setFormData({...formData, hari: val})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {days.map(day => (
                    <SelectItem key={day} value={day}>{day}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>{classWord}</Label>
              <Select value={formData.kelas_id} onValueChange={(val) => setFormData({...formData, kelas_id: val})}>
                <SelectTrigger>
                  <SelectValue placeholder={`Pilih ${classWord.toLowerCase()}`} />
                </SelectTrigger>
                <SelectContent>
                  {filterClasses(classes).map(kelas => (
                    <SelectItem key={kelas.id} value={kelas.id}>{kelas.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>{studentWord}</Label>
              <Select value={formData.siswa_id} onValueChange={(val) => setFormData({...formData, siswa_id: val})}>
                <SelectTrigger>
                  <SelectValue placeholder={`Pilih ${studentWord.toLowerCase()}`} />
                </SelectTrigger>
                <SelectContent>
                  {students.filter(s => s.kelas_id === formData.kelas_id && !s.tanggal_keluar && !s.alasan_keluar).map(student => (
                    <SelectItem key={student.id} value={student.id}>{student.nama}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Area Piket</Label>
              <Select value={formData.area_piket} onValueChange={(val) => setFormData({...formData, area_piket: val})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {allAreas.map(area => (
                    <SelectItem key={area} value={area}>{area}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {showNewAreaInput ? (
                <div className="flex gap-2 mt-2">
                  <Input
                    autoFocus
                    placeholder="Nama area piket baru..."
                    value={newAreaInput}
                    onChange={(e) => setNewAreaInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddArea(); } if (e.key === 'Escape') setShowNewAreaInput(false); }}
                    className="h-8 text-sm"
                  />
                  <Button type="button" size="sm" onClick={handleAddArea} className="h-8">Tambah</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setShowNewAreaInput(false)} className="h-8">Batal</Button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowNewAreaInput(true)}
                  className="mt-2 flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah area piket baru
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Jam Mulai</Label>
                <Input
                  type="time"
                  value={formData.jam_mulai}
                  onChange={(e) => setFormData({...formData, jam_mulai: e.target.value})}
                />
              </div>
              <div>
                <Label>Jam Selesai</Label>
                <Input
                  type="time"
                  value={formData.jam_selesai}
                  onChange={(e) => setFormData({...formData, jam_selesai: e.target.value})}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingDuty ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Jadwal Piket"
        description="Apakah Anda yakin ingin menghapus jadwal piket ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}