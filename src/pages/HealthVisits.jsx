import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ClipboardCheck, Plus, Calendar, Search, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';

export default function HealthVisits() {
  const { canCreate, canEdit, canDelete } = usePageLock('health_visits');
  const { uksWord, studentWord, classWord } = useSchoolType();
  const [showForm, setShowForm] = useState(false);
  const [editingVisit, setEditingVisit] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    siswa_id: '',
    tanggal_kunjungan: new Date().toISOString().split('T')[0],
    jam_kunjungan: new Date().toTimeString().slice(0, 5),
    keluhan: '',
    diagnosa: '',
    penanganan: '',
    obat_diberikan: '',
    suhu_badan: '',
    tekanan_darah: '',
    status_tindak_lanjut: 'Kembali ke Kelas',
    petugas_uks: '',
    catatan: '',
  });

  const { data: visits = [], isLoading } = useQuery({
    queryKey: ['healthVisits'],
    queryFn: () => base44.entities.HealthVisit.list('-tanggal_kunjungan'),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.HealthVisit.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['healthVisits'] });
      toast.success('Kunjungan berhasil dicatat');
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.HealthVisit.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['healthVisits'] });
      toast.success('Data kunjungan berhasil diupdate');
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.HealthVisit.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['healthVisits'] });
      toast.success('Data kunjungan berhasil dihapus');
    },
    onError: (error) => {
      console.error('Error deleting health visit:', error);
      toast.error('Gagal menghapus data kunjungan.');
    }
  });

  const resetForm = () => {
    setFormData({
      siswa_id: '',
      tanggal_kunjungan: new Date().toISOString().split('T')[0],
      jam_kunjungan: new Date().toTimeString().slice(0, 5),
      keluhan: '',
      diagnosa: '',
      penanganan: '',
      obat_diberikan: '',
      suhu_badan: '',
      tekanan_darah: '',
      status_tindak_lanjut: 'Kembali ke Kelas',
      petugas_uks: '',
      catatan: '',
    });
    setEditingVisit(null);
    setShowForm(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      suhu_badan: formData.suhu_badan ? parseFloat(formData.suhu_badan) : null,
    };
    
    if (editingVisit) {
      updateMutation.mutate({ id: editingVisit.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleEdit = (visit) => {
    setEditingVisit(visit);
    setFormData(visit);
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

  const filteredVisits = visits.filter((visit) => {
    const student = students.find(s => s.id === visit.siswa_id);
    const matchesSearch = student?.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student?.nis.includes(searchTerm);
    const matchesDate = !filterDate || visit.tanggal_kunjungan === filterDate;
    return matchesSearch && matchesDate;
  });

  const statusColors = {
    'Sembuh': 'text-green-600',
    'Dirujuk ke RS': 'text-red-600',
    'Dijemput Ortu': 'text-orange-600',
    'Istirahat di UKS': 'text-blue-600',
    'Kembali ke Kelas': 'text-gray-600',
  };

  const handlePrintPDF = () => {
    const headers = ['Tanggal', 'Jam', `Nama ${studentWord}`, 'Keluhan', 'Penanganan', 'Status'];
    const rows = filteredVisits.map((item) => [
      format(new Date(item.tanggal_kunjungan), 'dd/MM/yyyy'),
      item.jam_kunjungan || '-',
      students.find(s => s.id === item.siswa_id)?.nama || '-',
      item.keluhan || '-',
      item.penanganan || '-',
      item.status_tindak_lanjut || '-'
    ]);
    exportTableToPDF('Riwayat Kunjungan UKS', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { header: 'Tanggal', render: (row) => format(new Date(row.tanggal_kunjungan), 'dd/MM/yyyy') },
    { header: 'Jam', accessor: 'jam_kunjungan' },
    { header: `Nama ${studentWord}`, render: (row) => students.find(s => s.id === row.siswa_id)?.nama || '-' },
    { header: 'Keluhan', accessor: 'keluhan' },
    { 
      header: 'Tindak Lanjut', 
      render: (row) => (
        <span className={statusColors[row.status_tindak_lanjut] || 'text-gray-600'}>
          {row.status_tindak_lanjut}
        </span>
      )
    },
  ];

  return (
    <div>
      <PageHeader
        title={`Riwayat Kunjungan ${uksWord}`}
        description={`Catatan kunjungan ${studentWord.toLowerCase()} ke ${uksWord}`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrintPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600">
                <Plus className="w-4 h-4 mr-2" />
                Catat Kunjungan
              </Button>
            )}
          </div>
        }
      />

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex gap-4 items-center">
            <div className="flex gap-2 items-center flex-1">
              <Search className="w-5 h-5 text-gray-400" />
              <Input
                placeholder={`Cari nama ${studentWord.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2 items-center">
              <Calendar className="w-5 h-5 text-gray-400" />
              <Input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-48"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={filteredVisits}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? (row) => handleDelete(row.id) : undefined}
      />

      <Dialog open={showForm} onOpenChange={resetForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingVisit ? 'Edit Kunjungan' : 'Catat Kunjungan UKS'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>{studentWord} *</Label>
              <Select
                value={formData.siswa_id}
                onValueChange={(value) => setFormData({ ...formData, siswa_id: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder={`Pilih ${studentWord}`} />
                </SelectTrigger>
                <SelectContent>
                  {students.filter(s => !s.tanggal_keluar && !s.alasan_keluar).map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.nama} - {student.nis}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tanggal Kunjungan *</Label>
                <Input
                  type="date"
                  value={formData.tanggal_kunjungan}
                  onChange={(e) => setFormData({ ...formData, tanggal_kunjungan: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label>Jam Kunjungan</Label>
                <Input
                  type="time"
                  value={formData.jam_kunjungan}
                  onChange={(e) => setFormData({ ...formData, jam_kunjungan: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label>Keluhan *</Label>
              <Textarea
                value={formData.keluhan}
                onChange={(e) => setFormData({ ...formData, keluhan: e.target.value })}
                placeholder={`Keluhan yang disampaikan ${studentWord.toLowerCase()}`}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Suhu Badan (°C)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.suhu_badan}
                  onChange={(e) => setFormData({ ...formData, suhu_badan: e.target.value })}
                  placeholder="36.5"
                />
              </div>

              <div>
                <Label>Tekanan Darah</Label>
                <Input
                  value={formData.tekanan_darah}
                  onChange={(e) => setFormData({ ...formData, tekanan_darah: e.target.value })}
                  placeholder="120/80"
                />
              </div>
            </div>

            <div>
              <Label>Diagnosa</Label>
              <Textarea
                value={formData.diagnosa}
                onChange={(e) => setFormData({ ...formData, diagnosa: e.target.value })}
                placeholder={`Diagnosa dari petugas ${uksWord}`}
              />
            </div>

            <div>
              <Label>Penanganan</Label>
              <Textarea
                value={formData.penanganan}
                onChange={(e) => setFormData({ ...formData, penanganan: e.target.value })}
                placeholder="Tindakan yang dilakukan"
              />
            </div>

            <div>
              <Label>Obat yang Diberikan</Label>
              <Input
                value={formData.obat_diberikan}
                onChange={(e) => setFormData({ ...formData, obat_diberikan: e.target.value })}
                placeholder="Nama obat dan dosis"
              />
            </div>

            <div>
              <Label>Status Tindak Lanjut</Label>
              <Select
                value={formData.status_tindak_lanjut}
                onValueChange={(value) => setFormData({ ...formData, status_tindak_lanjut: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sembuh">Sembuh</SelectItem>
                  <SelectItem value="Dirujuk ke RS">Dirujuk ke RS</SelectItem>
                  <SelectItem value="Dijemput Ortu">Dijemput Orang Tua</SelectItem>
                  <SelectItem value="Istirahat di UKS">Istirahat di UKS</SelectItem>
                  <SelectItem value="Kembali ke Kelas">Kembali ke Kelas</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Petugas {uksWord}</Label>
              <Input
                value={formData.petugas_uks}
                onChange={(e) => setFormData({ ...formData, petugas_uks: e.target.value })}
                placeholder="Nama petugas yang menangani"
              />
            </div>

            <div>
              <Label>Catatan</Label>
              <Textarea
                value={formData.catatan}
                onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                placeholder="Catatan tambahan"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600">
                {editingVisit ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Kunjungan"
        description="Apakah Anda yakin ingin menghapus data kunjungan ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}