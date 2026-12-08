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
import { Calendar, Clock, Users, Plus, Pencil, Trash2, Printer } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { Textarea } from '@/components/ui/textarea';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function TeacherDuty() {
  const { canCreate, canEdit, canDelete } = usePageLock('teacher_duty');
  const { teacherWord } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingDuty, setEditingDuty] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [formData, setFormData] = useState({
    hari: 'Senin',
    guru_id: '',
    shift: 'Full Day',
    jam_mulai: '07:00',
    jam_selesai: '15:00',
    tugas: ''
  });

  const { data: duties = [], isLoading: loadingDuties } = useQuery({
    queryKey: ['teacherDuties'],
    queryFn: () => base44.entities.TeacherDuty.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: async () => {
      const data = await base44.entities.Teacher.list();
      return data.filter(t => t.status_aktif !== false).sort((a, b) => a.nama.localeCompare(b.nama));
    }
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TeacherDuty.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['teacherDuties']);
      toast.success('Jadwal piket berhasil ditambahkan');
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TeacherDuty.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['teacherDuties']);
      toast.success('Jadwal piket berhasil diperbarui');
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TeacherDuty.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['teacherDuties']);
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
      guru_id: '',
      shift: 'Full Day',
      jam_mulai: '07:00',
      jam_selesai: '15:00',
      tugas: ''
    });
    setEditingDuty(null);
    setShowForm(false);
  };

  const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

  const handlePrintPDF = () => {
    const headers = ['Hari', `Nama ${teacherWord}`, 'Shift', 'Jam', 'Tugas'];
    const rows = duties.map((item) => [
      item.hari || '-',
      teachers.find(t => t.id === item.guru_id)?.nama || '-',
      item.shift || '-',
      `${item.jam_mulai || '-'} - ${item.jam_selesai || '-'}`,
      item.tugas || '-'
    ]);
    exportTableToPDF(`Jadwal Piket ${teacherWord}`, headers, rows, '', '', schoolProfile);
  };

  return (
    <div>
      <PageHeader
        title={`Jadwal Piket ${teacherWord}`}
        description={`Kelola jadwal piket ${teacherWord.toLowerCase()}`}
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

      {/* Display Duties by Day */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {days.map(day => {
          const dayDuties = duties.filter(d => d.hari === day);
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
                      const teacher = teachers.find(t => t.id === duty.guru_id);
                      return (
                        <div key={duty.id} className="border rounded-lg p-3 bg-gray-50 hover:bg-gray-100 transition-colors">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex-1">
                              <p className="font-semibold text-sm">{teacher?.nama || `${teacherWord} tidak ditemukan`}</p>
                              <p className="text-xs text-gray-600">{duty.shift}</p>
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
                          <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{duty.jam_mulai} - {duty.jam_selesai}</span>
                          </div>
                          {duty.tugas && (
                            <p className="text-xs text-gray-600 mt-2 line-clamp-2">{duty.tugas}</p>
                          )}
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
              <Label>{teacherWord}</Label>
              <Select value={formData.guru_id} onValueChange={(val) => setFormData({...formData, guru_id: val})}>
                <SelectTrigger>
                  <SelectValue placeholder={`Pilih ${teacherWord.toLowerCase()}`} />
                </SelectTrigger>
                <SelectContent>
                  {teachers.map(teacher => (
                    <SelectItem key={teacher.id} value={teacher.id}>{teacher.nama}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Shift</Label>
              <Select value={formData.shift} onValueChange={(val) => setFormData({...formData, shift: val})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pagi">Pagi</SelectItem>
                  <SelectItem value="Siang">Siang</SelectItem>
                  <SelectItem value="Full Day">Full Day</SelectItem>
                </SelectContent>
              </Select>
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

            <div>
              <Label>Tugas</Label>
              <Textarea
                value={formData.tugas}
                onChange={(e) => setFormData({...formData, tugas: e.target.value})}
                placeholder="Deskripsi tugas piket"
              />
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