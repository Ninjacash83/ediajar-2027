import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Plus, Calendar, MapPin, Printer } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { Textarea } from '@/components/ui/textarea';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function MeetingSchedule() {
  const { canCreate, canEdit, canDelete } = usePageLock('meeting_schedule');
  const { schoolWord, headWord, teacherWord } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [formData, setFormData] = useState({
    judul_rapat: '',
    tanggal: '',
    jam_mulai: '',
    jam_selesai: '',
    tempat: '',
    pemimpin_rapat: '',
    jenis_rapat: 'Rutin',
    agenda: '',
    peserta: '',
    status: 'Terjadwal',
    catatan: ''
  });

  const { data: meetings = [], isLoading } = useQuery({
    queryKey: ['meetingSchedules'],
    queryFn: () => base44.entities.MeetingSchedule.list('-tanggal')
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.MeetingSchedule.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['meetingSchedules']);
      toast.success('Jadwal rapat berhasil ditambahkan');
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MeetingSchedule.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['meetingSchedules']);
      toast.success('Jadwal rapat berhasil diperbarui');
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.MeetingSchedule.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['meetingSchedules']);
      toast.success('Jadwal rapat berhasil dihapus');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingMeeting) {
      updateMutation.mutate({ id: editingMeeting.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (meeting) => {
    setEditingMeeting(meeting);
    setFormData(meeting);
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
      judul_rapat: '',
      tanggal: '',
      jam_mulai: '',
      jam_selesai: '',
      tempat: '',
      pemimpin_rapat: '',
      jenis_rapat: 'Rutin',
      agenda: '',
      peserta: '',
      status: 'Terjadwal',
      catatan: ''
    });
    setEditingMeeting(null);
    setShowForm(false);
  };

  const handlePrintPDF = () => {
    const headers = ['Judul', 'Tanggal', 'Waktu', 'Tempat', 'Jenis', 'Status'];
    const rows = meetings.map((item) => [
      item.judul_rapat || '-',
      item.tanggal || '-',
      `${item.jam_mulai || ''} - ${item.jam_selesai || ''}`,
      item.tempat || '-',
      item.jenis_rapat || '-',
      item.status || '-'
    ]);
    exportTableToPDF('Jadwal Rapat', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { key: 'judul_rapat', label: 'Judul Rapat' },
    { key: 'tanggal', label: 'Tanggal' },
    { 
      key: 'jam_mulai', 
      label: 'Waktu',
      render: (row) => `${row.jam_mulai || ''} - ${row.jam_selesai || ''}`
    },
    { key: 'tempat', label: 'Tempat' },
    { key: 'jenis_rapat', label: 'Jenis' },
    { 
      key: 'status', 
      label: 'Status',
      render: (row) => {
        const colors = {
          'Terjadwal': 'bg-blue-100 text-blue-800',
          'Berlangsung': 'bg-green-100 text-green-800',
          'Selesai': 'bg-gray-100 text-gray-800',
          'Ditunda': 'bg-yellow-100 text-yellow-800',
          'Dibatalkan': 'bg-red-100 text-red-800'
        };
        return <Badge className={colors[row.status]}>{row.status}</Badge>;
      }
    }
  ];

  return (
    <div>
      <PageHeader
        title="Jadwal Rapat"
        description={`Kelola jadwal rapat ${schoolWord.toLowerCase()}`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrintPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Jadwal
              </Button>
            )}
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={meetings}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
      />

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingMeeting ? 'Edit Jadwal Rapat' : 'Tambah Jadwal Rapat'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Judul Rapat</Label>
              <Input
                value={formData.judul_rapat}
                onChange={(e) => setFormData({...formData, judul_rapat: e.target.value})}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tanggal</Label>
                <Input
                  type="date"
                  value={formData.tanggal}
                  onChange={(e) => setFormData({...formData, tanggal: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Jenis Rapat</Label>
                <Select value={formData.jenis_rapat} onValueChange={(val) => setFormData({...formData, jenis_rapat: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Rutin">Rutin</SelectItem>
                    <SelectItem value="Insidental">Insidental</SelectItem>
                    <SelectItem value="Evaluasi">Evaluasi</SelectItem>
                    <SelectItem value="Koordinasi">Koordinasi</SelectItem>
                    <SelectItem value="Pleno">Pleno</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Jam Mulai</Label>
                <Input
                  type="time"
                  value={formData.jam_mulai}
                  onChange={(e) => setFormData({...formData, jam_mulai: e.target.value})}
                  required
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tempat</Label>
                <Input
                  value={formData.tempat}
                  onChange={(e) => setFormData({...formData, tempat: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Pemimpin Rapat</Label>
                <Input
                  value={formData.pemimpin_rapat}
                  onChange={(e) => setFormData({...formData, pemimpin_rapat: e.target.value})}
                />
              </div>
            </div>

            <div>
              <Label>Agenda</Label>
              <Textarea
                value={formData.agenda}
                onChange={(e) => setFormData({...formData, agenda: e.target.value})}
                rows={3}
              />
            </div>

            <div>
              <Label>Peserta (pisahkan dengan koma)</Label>
              <Textarea
                value={formData.peserta}
                onChange={(e) => setFormData({...formData, peserta: e.target.value})}
                rows={2}
                placeholder={`Contoh: ${headWord}, Waka Kurikulum, ${teacherWord} Kelas`}
              />
            </div>

            <div>
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Terjadwal">Terjadwal</SelectItem>
                  <SelectItem value="Berlangsung">Berlangsung</SelectItem>
                  <SelectItem value="Selesai">Selesai</SelectItem>
                  <SelectItem value="Ditunda">Ditunda</SelectItem>
                  <SelectItem value="Dibatalkan">Dibatalkan</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Catatan</Label>
              <Textarea
                value={formData.catatan}
                onChange={(e) => setFormData({...formData, catatan: e.target.value})}
                rows={2}
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingMeeting ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Jadwal Rapat"
        description="Apakah Anda yakin ingin menghapus jadwal rapat ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}