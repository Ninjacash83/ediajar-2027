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
import { Plus, CheckCircle, Printer } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { Textarea } from '@/components/ui/textarea';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function MeetingFollowUp() {
  const { canCreate, canEdit, canDelete } = usePageLock('meeting_follow_up');
  const { schoolWord } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingFollowUp, setEditingFollowUp] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [formData, setFormData] = useState({
    meeting_id: '',
    tugas: '',
    penanggung_jawab: '',
    deadline: '',
    status: 'Belum Dikerjakan',
    keterangan: '',
    tanggal_selesai: ''
  });

  const { data: followUps = [], isLoading } = useQuery({
    queryKey: ['meetingFollowUps'],
    queryFn: () => base44.entities.MeetingFollowUp.list()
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
    mutationFn: (data) => base44.entities.MeetingFollowUp.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['meetingFollowUps']);
      toast.success('Tindak lanjut berhasil ditambahkan');
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MeetingFollowUp.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['meetingFollowUps']);
      toast.success('Tindak lanjut berhasil diperbarui');
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.MeetingFollowUp.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['meetingFollowUps']);
      toast.success('Tindak lanjut berhasil dihapus');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingFollowUp) {
      updateMutation.mutate({ id: editingFollowUp.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (followUp) => {
    setEditingFollowUp(followUp);
    setFormData(followUp);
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
      meeting_id: '',
      tugas: '',
      penanggung_jawab: '',
      deadline: '',
      status: 'Belum Dikerjakan',
      keterangan: '',
      tanggal_selesai: ''
    });
    setEditingFollowUp(null);
    setShowForm(false);
  };

  const handlePrintPDF = () => {
    const headers = ['Rapat', 'Tugas', 'PJ', 'Deadline', 'Status'];
    const rows = followUps.map((item) => {
      const meeting = meetings.find(m => m.id === item.meeting_id);
      return [
        meeting ? meeting.judul_rapat : '-',
        item.tugas ? item.tugas.substring(0, 50) + '...' : '-',
        item.penanggung_jawab || '-',
        item.deadline || '-',
        item.status || '-'
      ];
    });
    exportTableToPDF('Follow Up Tindak Lanjut Rapat', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { 
      key: 'meeting_id', 
      label: 'Rapat',
      render: (row) => {
        const meeting = meetings.find(m => m.id === row.meeting_id);
        return meeting ? meeting.judul_rapat : '-';
      }
    },
    { 
      key: 'tugas', 
      label: 'Tugas',
      render: (row) => row.tugas ? row.tugas.substring(0, 40) + (row.tugas.length > 40 ? '...' : '') : '-'
    },
    { key: 'penanggung_jawab', label: 'Penanggung Jawab' },
    { key: 'deadline', label: 'Deadline' },
    { 
      key: 'status', 
      label: 'Status',
      render: (row) => {
        const colors = {
          'Belum Dikerjakan': 'bg-gray-100 text-gray-800',
          'Dalam Proses': 'bg-blue-100 text-blue-800',
          'Selesai': 'bg-green-100 text-green-800',
          'Terlambat': 'bg-red-100 text-red-800'
        };
        return <Badge className={colors[row.status]}>{row.status}</Badge>;
      }
    }
  ];

  return (
    <div>
      <PageHeader
        title="Follow Up Rapat"
        description={`Kelola tindak lanjut hasil rapat ${schoolWord.toLowerCase()}`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrintPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Follow Up
              </Button>
            )}
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={followUps}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
      />

      <Dialog open={showForm} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingFollowUp ? 'Edit Follow Up' : 'Tambah Follow Up'}</DialogTitle>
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
              <Label>Tugas</Label>
              <Textarea
                value={formData.tugas}
                onChange={(e) => setFormData({...formData, tugas: e.target.value})}
                rows={3}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Penanggung Jawab</Label>
                <Input
                  value={formData.penanggung_jawab}
                  onChange={(e) => setFormData({...formData, penanggung_jawab: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Deadline</Label>
                <Input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Belum Dikerjakan">Belum Dikerjakan</SelectItem>
                    <SelectItem value="Dalam Proses">Dalam Proses</SelectItem>
                    <SelectItem value="Selesai">Selesai</SelectItem>
                    <SelectItem value="Terlambat">Terlambat</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tanggal Selesai</Label>
                <Input
                  type="date"
                  value={formData.tanggal_selesai}
                  onChange={(e) => setFormData({...formData, tanggal_selesai: e.target.value})}
                />
              </div>
            </div>

            <div>
              <Label>Keterangan</Label>
              <Textarea
                value={formData.keterangan}
                onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingFollowUp ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Tindak Lanjut"
        description="Apakah Anda yakin ingin menghapus tindak lanjut ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}