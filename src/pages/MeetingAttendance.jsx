import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Plus, UserCheck, Printer } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function MeetingAttendance() {
  const { canCreate, canEdit, canDelete } = usePageLock('meeting_attendance');
  const { schoolWord, teacherWord } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState(null);
  const [selectedMeeting, setSelectedMeeting] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [formData, setFormData] = useState({
    meeting_id: '',
    nama_peserta: '',
    jabatan: '',
    status_kehadiran: 'Hadir',
    waktu_hadir: '',
    tanda_tangan: ''
  });

  const { data: attendances = [], isLoading } = useQuery({
    queryKey: ['meetingAttendances'],
    queryFn: () => base44.entities.MeetingAttendance.list()
  });

  const { data: meetings = [] } = useQuery({
    queryKey: ['meetingSchedules'],
    queryFn: () => base44.entities.MeetingSchedule.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.MeetingAttendance.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['meetingAttendances']);
      toast.success('Presensi berhasil ditambahkan');
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MeetingAttendance.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['meetingAttendances']);
      toast.success('Presensi berhasil diperbarui');
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.MeetingAttendance.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['meetingAttendances']);
      toast.success('Presensi berhasil dihapus');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingAttendance) {
      updateMutation.mutate({ id: editingAttendance.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (attendance) => {
    setEditingAttendance(attendance);
    setFormData(attendance);
    setShowForm(true);
  };

  const handleDelete = (item) => {
    const id = typeof item === 'object' ? item.id : item;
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
      meeting_id: selectedMeeting,
      nama_peserta: '',
      jabatan: '',
      status_kehadiran: 'Hadir',
      waktu_hadir: '',
      tanda_tangan: ''
    });
    setEditingAttendance(null);
    setShowForm(false);
  };

  const filteredAttendances = selectedMeeting 
    ? attendances.filter(a => a.meeting_id === selectedMeeting)
    : attendances;

  const handlePrintPDF = () => {
    const headers = ['Rapat', 'Nama', 'Jabatan', 'Status', 'Waktu'];
    const rows = filteredAttendances.map((item) => {
      const meeting = meetings.find(m => m.id === item.meeting_id);
      return [
        meeting ? meeting.judul_rapat : '-',
        item.nama_peserta || '-',
        item.jabatan || '-',
        item.status_kehadiran || '-',
        item.waktu_hadir || '-'
      ];
    });
    exportTableToPDF('Presensi Rapat', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { key: 'nama_peserta', label: 'Nama Peserta' },
    { key: 'jabatan', label: 'Jabatan' },
    { 
      key: 'status_kehadiran', 
      label: 'Status',
      render: (row) => {
        const colors = {
          'Hadir': 'bg-green-100 text-green-800',
          'Tidak Hadir': 'bg-red-100 text-red-800',
          'Izin': 'bg-yellow-100 text-yellow-800',
          'Terlambat': 'bg-orange-100 text-orange-800'
        };
        return <Badge className={colors[row.status_kehadiran]}>{row.status_kehadiran}</Badge>;
      }
    },
    { key: 'waktu_hadir', label: 'Waktu Hadir' }
  ];

  return (
    <div>
      <PageHeader
        title="Presensi Rapat"
        description={`Kelola presensi peserta rapat ${schoolWord.toLowerCase()}`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrintPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Presensi
              </Button>
            )}
          </div>
        }
      />

      <div className="mb-6">
        <Label>Filter Rapat</Label>
        <Select value={selectedMeeting} onValueChange={setSelectedMeeting}>
          <SelectTrigger className="max-w-md">
            <SelectValue placeholder="Semua Rapat" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={null}>Semua Rapat</SelectItem>
            {meetings.map(meeting => (
              <SelectItem key={meeting.id} value={meeting.id}>
                {meeting.judul_rapat} - {meeting.tanggal}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={filteredAttendances}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
      />

      <Dialog open={showForm} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingAttendance ? 'Edit Presensi' : 'Tambah Presensi'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Rapat</Label>
              <Select value={formData.meeting_id} onValueChange={(val) => setFormData({...formData, meeting_id: val})}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih rapat" />
                </SelectTrigger>
                <SelectContent>
                  {meetings.map(meeting => (
                    <SelectItem key={meeting.id} value={meeting.id}>
                      {meeting.judul_rapat} - {meeting.tanggal}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Nama Peserta</Label>
              <Input
                value={formData.nama_peserta}
                onChange={(e) => setFormData({...formData, nama_peserta: e.target.value})}
                required
              />
            </div>

            <div>
              <Label>Jabatan</Label>
              <Input
                value={formData.jabatan}
                onChange={(e) => setFormData({...formData, jabatan: e.target.value})}
              />
            </div>

            <div>
              <Label>Status Kehadiran</Label>
              <Select value={formData.status_kehadiran} onValueChange={(val) => setFormData({...formData, status_kehadiran: val})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Hadir">Hadir</SelectItem>
                  <SelectItem value="Tidak Hadir">Tidak Hadir</SelectItem>
                  <SelectItem value="Izin">Izin</SelectItem>
                  <SelectItem value="Terlambat">Terlambat</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Waktu Hadir</Label>
              <Input
                type="time"
                value={formData.waktu_hadir}
                onChange={(e) => setFormData({...formData, waktu_hadir: e.target.value})}
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingAttendance ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Presensi"
        description="Apakah Anda yakin ingin menghapus presensi ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}