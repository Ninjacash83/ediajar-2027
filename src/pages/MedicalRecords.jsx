import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { HeartPulse, Plus, Edit, Trash2, Search, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function MedicalRecords() {
  const { canCreate, canEdit, canDelete } = usePageLock('medical_records');
  const { studentWord } = useSchoolTerminology();
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    siswa_id: '',
    golongan_darah: 'Belum Diketahui',
    rhesus: 'Belum Diketahui',
    tinggi_badan: '',
    berat_badan: '',
    riwayat_penyakit: '',
    alergi: '',
    kontak_darurat: '',
    nama_kontak_darurat: '',
    catatan_khusus: '',
    tanggal_pemeriksaan_terakhir: new Date().toISOString().split('T')[0],
  });

  const { data: records = [], isLoading } = useQuery({
    queryKey: ['medicalRecords'],
    queryFn: () => base44.entities.MedicalRecord.list(),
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
    mutationFn: (data) => base44.entities.MedicalRecord.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicalRecords'] });
      toast.success('Rekam medis berhasil ditambahkan');
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MedicalRecord.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicalRecords'] });
      toast.success('Rekam medis berhasil diupdate');
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.MedicalRecord.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicalRecords'] });
      toast.success('Rekam medis berhasil dihapus');
    },
    onError: (error) => {
      console.error('Error deleting medical record:', error);
      toast.error('Gagal menghapus rekam medis.');
    }
  });

  const resetForm = () => {
    setFormData({
      siswa_id: '',
      golongan_darah: 'Belum Diketahui',
      rhesus: 'Belum Diketahui',
      tinggi_badan: '',
      berat_badan: '',
      riwayat_penyakit: '',
      alergi: '',
      kontak_darurat: '',
      nama_kontak_darurat: '',
      catatan_khusus: '',
      tanggal_pemeriksaan_terakhir: new Date().toISOString().split('T')[0],
    });
    setEditingRecord(null);
    setShowForm(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingRecord) {
      updateMutation.mutate({ id: editingRecord.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setFormData(record);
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

  const filteredRecords = records.filter((record) => {
    const student = students.find(s => s.id === record.siswa_id);
    return student?.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
           student?.nis.includes(searchTerm);
  });

  const handlePrintPDF = () => {
    const headers = ['Nama', 'NIS', 'Gol. Darah', 'TB', 'BB', 'Kontak Darurat'];
    const rows = filteredRecords.map((item) => [
      students.find(s => s.id === item.siswa_id)?.nama || '-',
      students.find(s => s.id === item.siswa_id)?.nis || '-',
      item.golongan_darah || '-',
      `${item.tinggi_badan || '-'} cm`,
      `${item.berat_badan || '-'} kg`,
      item.kontak_darurat || '-'
    ]);
    exportTableToPDF(`Rekam Medis ${studentWord}`, headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { header: `Nama ${studentWord}`, render: (row) => students.find(s => s.id === row.siswa_id)?.nama || '-' },
    { header: 'NIS', render: (row) => students.find(s => s.id === row.siswa_id)?.nis || '-' },
    { header: 'Gol. Darah', accessor: 'golongan_darah' },
    { header: 'TB (cm)', render: (row) => row.tinggi_badan || '-' },
    { header: 'BB (kg)', render: (row) => row.berat_badan || '-' },
    { header: 'Kontak Darurat', render: (row) => row.kontak_darurat || '-' },
  ];

  return (
    <div>
      <PageHeader
        title={`Rekam Medis ${studentWord}`}
        description={`Data kesehatan ${studentWord.toLowerCase()}`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrintPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Rekam Medis
              </Button>
            )}
          </div>
        }
      />

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex gap-2 items-center">
            <Search className="w-5 h-5 text-gray-400" />
            <Input
              placeholder={`Cari nama atau NIS ${studentWord.toLowerCase()}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-md"
            />
          </div>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={filteredRecords}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
      />

      <Dialog open={showForm} onOpenChange={resetForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingRecord ? 'Edit Rekam Medis' : 'Tambah Rekam Medis'}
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
                <Label>Golongan Darah</Label>
                <Select
                  value={formData.golongan_darah}
                  onValueChange={(value) => setFormData({ ...formData, golongan_darah: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">A</SelectItem>
                    <SelectItem value="B">B</SelectItem>
                    <SelectItem value="AB">AB</SelectItem>
                    <SelectItem value="O">O</SelectItem>
                    <SelectItem value="Belum Diketahui">Belum Diketahui</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Rhesus</Label>
                <Select
                  value={formData.rhesus}
                  onValueChange={(value) => setFormData({ ...formData, rhesus: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Positif">Positif (+)</SelectItem>
                    <SelectItem value="Negatif">Negatif (-)</SelectItem>
                    <SelectItem value="Belum Diketahui">Belum Diketahui</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tinggi Badan (cm)</Label>
                <Input
                  type="number"
                  value={formData.tinggi_badan}
                  onChange={(e) => setFormData({ ...formData, tinggi_badan: parseFloat(e.target.value) })}
                />
              </div>

              <div>
                <Label>Berat Badan (kg)</Label>
                <Input
                  type="number"
                  value={formData.berat_badan}
                  onChange={(e) => setFormData({ ...formData, berat_badan: parseFloat(e.target.value) })}
                />
              </div>
            </div>

            <div>
              <Label>Riwayat Penyakit</Label>
              <Textarea
                value={formData.riwayat_penyakit}
                onChange={(e) => setFormData({ ...formData, riwayat_penyakit: e.target.value })}
                placeholder="Riwayat penyakit yang pernah diderita"
              />
            </div>

            <div>
              <Label>Alergi</Label>
              <Textarea
                value={formData.alergi}
                onChange={(e) => setFormData({ ...formData, alergi: e.target.value })}
                placeholder="Alergi makanan, obat, atau lainnya"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nama Kontak Darurat</Label>
                <Input
                  value={formData.nama_kontak_darurat}
                  onChange={(e) => setFormData({ ...formData, nama_kontak_darurat: e.target.value })}
                  placeholder="Nama orang tua/wali"
                />
              </div>

              <div>
                <Label>Nomor Kontak Darurat</Label>
                <Input
                  value={formData.kontak_darurat}
                  onChange={(e) => setFormData({ ...formData, kontak_darurat: e.target.value })}
                  placeholder="08xxxxxxxxxx"
                />
              </div>
            </div>

            <div>
              <Label>Catatan Khusus</Label>
              <Textarea
                value={formData.catatan_khusus}
                onChange={(e) => setFormData({ ...formData, catatan_khusus: e.target.value })}
                placeholder="Catatan kesehatan khusus lainnya"
              />
            </div>

            <div>
              <Label>Tanggal Pemeriksaan Terakhir</Label>
              <Input
                type="date"
                value={formData.tanggal_pemeriksaan_terakhir}
                onChange={(e) => setFormData({ ...formData, tanggal_pemeriksaan_terakhir: e.target.value })}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600">
                {editingRecord ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Rekam Medis"
        description="Apakah Anda yakin ingin menghapus rekam medis ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}