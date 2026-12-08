import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Plus, FileText, Printer } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { Textarea } from '@/components/ui/textarea';
import usePageLock from '@/components/utils/usePageLock';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function MeetingMinutes() {
  const { canCreate, canEdit, canDelete } = usePageLock('meeting_minutes');
  const { schoolWord } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingMinute, setEditingMinute] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [formData, setFormData] = useState({
    meeting_id: '',
    notulis: '',
    pembahasan: '',
    keputusan: '',
    lampiran_url: ''
  });

  const { data: minutes = [], isLoading } = useQuery({
    queryKey: ['meetingMinutes'],
    queryFn: () => base44.entities.MeetingMinutes.list()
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
    mutationFn: (data) => base44.entities.MeetingMinutes.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['meetingMinutes']);
      toast.success('Notulen berhasil ditambahkan');
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MeetingMinutes.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['meetingMinutes']);
      toast.success('Notulen berhasil diperbarui');
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.MeetingMinutes.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['meetingMinutes']);
      toast.success('Notulen berhasil dihapus');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingMinute) {
      updateMutation.mutate({ id: editingMinute.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (minute) => {
    setEditingMinute(minute);
    setFormData(minute);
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
      notulis: '',
      pembahasan: '',
      keputusan: '',
      lampiran_url: ''
    });
    setEditingMinute(null);
    setShowForm(false);
  };

  const handlePrintPDF = () => {
    const headers = ['Rapat', 'Notulis', 'Pembahasan', 'Keputusan'];
    const rows = minutes.map((item) => {
      const meeting = meetings.find(m => m.id === item.meeting_id);
      return [
        meeting ? `${meeting.judul_rapat} (${meeting.tanggal})` : '-',
        item.notulis || '-',
        item.pembahasan ? item.pembahasan.substring(0, 80) + '...' : '-',
        item.keputusan ? item.keputusan.substring(0, 60) + '...' : '-'
      ];
    });
    exportTableToPDF('Notulen Rapat', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { 
      key: 'meeting_id', 
      label: 'Rapat',
      render: (row) => {
        const meeting = meetings.find(m => m.id === row.meeting_id);
        return meeting ? `${meeting.judul_rapat} (${meeting.tanggal})` : '-';
      }
    },
    { key: 'notulis', label: 'Notulis' },
    { 
      key: 'pembahasan', 
      label: 'Pembahasan',
      render: (row) => row.pembahasan ? row.pembahasan.substring(0, 50) + '...' : '-'
    }
  ];

  return (
    <div>
      <PageHeader
        title="Notulen Rapat"
        description={`Kelola notulen hasil rapat ${schoolWord.toLowerCase()}`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrintPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Notulen
              </Button>
            )}
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={minutes}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
      />

      <Dialog open={showForm} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingMinute ? 'Edit Notulen' : 'Tambah Notulen'}</DialogTitle>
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
              <Label>Notulis</Label>
              <Input
                value={formData.notulis}
                onChange={(e) => setFormData({...formData, notulis: e.target.value})}
              />
            </div>

            <div>
              <Label>Pembahasan</Label>
              <Textarea
                value={formData.pembahasan}
                onChange={(e) => setFormData({...formData, pembahasan: e.target.value})}
                rows={6}
                required
              />
            </div>

            <div>
              <Label>Keputusan</Label>
              <Textarea
                value={formData.keputusan}
                onChange={(e) => setFormData({...formData, keputusan: e.target.value})}
                rows={4}
              />
            </div>

            <div>
              <Label>URL Lampiran</Label>
              <Input
                value={formData.lampiran_url}
                onChange={(e) => setFormData({...formData, lampiran_url: e.target.value})}
                placeholder="https://..."
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingMinute ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Notulen"
        description="Apakah Anda yakin ingin menghapus notulen ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}