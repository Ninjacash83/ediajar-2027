import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import PageHeader from '@/components/ui/PageHeader';
import { Plus, Edit, Trash2, Upload, User } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import UploadSizeHint from '@/components/ui/UploadSizeHint';

export default function Candidates() {
  const { isViewOnly, canCreate, canEdit, canDelete } = usePageLock('candidates');
  const { studentWord, classWord } = useSchoolTerminology();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [selectedElection, setSelectedElection] = useState('');
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    election_id: '',
    nomor_urut: '',
    nama: '',
    foto_url: '',
    visi: '',
    misi: '',
    kelas_id: ''
  });

  const queryClient = useQueryClient();

  const { data: elections = [] } = useQuery({
    queryKey: ['elections'],
    queryFn: () => base44.entities.Election.list('-created_date')
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: candidates = [], isLoading } = useQuery({
    queryKey: ['candidates', selectedElection],
    queryFn: () => {
      if (!selectedElection) return [];
      return base44.entities.Candidate.filter({ election_id: selectedElection }, 'nomor_urut');
    },
    enabled: !!selectedElection
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Candidate.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['candidates']);
      toast.success('Kandidat berhasil ditambahkan');
      setDialogOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Candidate.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['candidates']);
      toast.success('Kandidat berhasil diperbarui');
      setDialogOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Candidate.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['candidates']);
      toast.success('Kandidat berhasil dihapus');
    }
  });

  const resetForm = () => {
    setFormData({
      election_id: selectedElection,
      nomor_urut: '',
      nama: '',
      siswa_id: '',
      foto_url: '',
      visi: '',
      misi: '',
      kelas_id: ''
    });
    setEditData(null);
  };

  const handleAdd = () => {
    if (!selectedElection) {
      toast.error('Pilih pemilihan terlebih dahulu');
      return;
    }
    resetForm();
    setDialogOpen(true);
  };

  const handleEdit = (candidate) => {
    setEditData(candidate);
    setFormData({
      election_id: candidate.election_id,
      nomor_urut: candidate.nomor_urut,
      nama: candidate.nama,
      siswa_id: candidate.siswa_id || '',
      foto_url: candidate.foto_url || '',
      visi: candidate.visi || '',
      misi: candidate.misi || '',
      kelas_id: candidate.kelas_id || ''
    });
    setDialogOpen(true);
  };

  const handleStudentSelect = (siswa_id) => {
    const student = students.find(s => s.id === siswa_id);
    if (student) {
      setFormData({
        ...formData,
        siswa_id: siswa_id,
        nama: student.nama,
        kelas_id: student.kelas_id || '',
        foto_url: student.foto_url || formData.foto_url || ''
      });
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, foto_url: result.file_url });
      toast.success('Foto berhasil diunggah');
    } catch (error) {
      toast.error('Gagal mengunggah foto');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editData) {
      updateMutation.mutate({ id: editData.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id) => {
    if (confirm('Yakin ingin menghapus kandidat ini?')) {
      deleteMutation.mutate(id);
    }
  };

  const getClassName = (kelas_id) => {
    const kelas = classes.find(c => c.id === kelas_id);
    return kelas?.nama_kelas || '-';
  };

  return (
    <div className="container mx-auto p-6">
      <PageHeader
        title="Kandidat"
        description="Kelola kandidat pemilihan"
        actions={
          <div className="flex gap-2">
            <Select value={selectedElection} onValueChange={setSelectedElection}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Pilih Pemilihan" />
              </SelectTrigger>
              <SelectContent>
                {elections.map((election) => (
                  <SelectItem key={election.id} value={election.id}>
                    {election.nama_pemilihan}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {canCreate && (
              <Button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-700" disabled={!selectedElection}>
                <Plus className="w-4 h-4 mr-2" />
                Tambah Kandidat
              </Button>
            )}
          </div>
        }
      />

      {!selectedElection && (
        <Card className="text-center py-12">
          <p className="text-gray-500">Pilih pemilihan untuk melihat kandidat</p>
        </Card>
      )}

      {selectedElection && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {candidates.map((candidate) => (
            <Card key={candidate.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative bg-gradient-to-br from-blue-50 to-purple-50 p-6">
                <div className="absolute top-4 left-4 bg-blue-600 text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg">
                  {candidate.nomor_urut}
                </div>
                <div className="flex justify-center pt-8">
                  {candidate.foto_url ? (
                    <img
                      src={candidate.foto_url}
                      alt={candidate.nama}
                      className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center border-4 border-white shadow-lg">
                      <User className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                </div>
              </div>
              <CardContent className="pt-4">
                <h3 className="text-xl font-bold text-center mb-1">{candidate.nama}</h3>
                <p className="text-sm text-gray-600 text-center mb-4">{classWord}: {getClassName(candidate.kelas_id)}</p>
                
                {candidate.visi && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-gray-700 mb-1">VISI:</p>
                    <p className="text-sm text-gray-600 line-clamp-3">{candidate.visi}</p>
                  </div>
                )}
                
                {candidate.misi && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-700 mb-1">MISI:</p>
                    <p className="text-sm text-gray-600 line-clamp-3">{candidate.misi}</p>
                  </div>
                )}

                <div className="flex gap-2">
                  {canEdit && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(candidate)}
                      className="flex-1"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(candidate.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {selectedElection && candidates.length === 0 && !isLoading && (
        <Card className="text-center py-12">
          <p className="text-gray-500">Belum ada kandidat</p>
          <Button onClick={handleAdd} className="mt-4">
            <Plus className="w-4 h-4 mr-2" />
            Tambah Kandidat
          </Button>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editData ? 'Edit Kandidat' : 'Tambah Kandidat'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Nomor Urut *</Label>
              <Input
                type="number"
                value={formData.nomor_urut}
                onChange={(e) => setFormData({ ...formData, nomor_urut: parseInt(e.target.value) })}
                placeholder="1"
                required
              />
            </div>

            <div>
              <Label>Pilih {studentWord} *</Label>
              <Select value={formData.siswa_id} onValueChange={handleStudentSelect} required>
                <SelectTrigger>
                  <SelectValue placeholder={`Pilih ${studentWord}`} />
                </SelectTrigger>
                <SelectContent>
                  {students.filter(s => !s.tanggal_keluar && !s.alasan_keluar).map((student) => {
                    const kelas = classes.find(c => c.id === student.kelas_id);
                    return (
                      <SelectItem key={student.id} value={student.id}>
                        {student.nama} - {kelas?.nama_kelas || `Tanpa ${classWord}`}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Nama Kandidat</Label>
              <Input
                value={formData.nama}
                disabled
                className="bg-gray-100"
              />
            </div>

            <div>
              <Label>{classWord}</Label>
              <Input
                value={getClassName(formData.kelas_id)}
                disabled
                className="bg-gray-100"
              />
            </div>

            <div>
              <Label>Foto Kandidat</Label>
              <div className="space-y-2">
                {formData.foto_url && (
                  <img src={formData.foto_url} alt="Preview" className="w-32 h-32 rounded-lg object-cover" />
                )}
                <div className="flex gap-2">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="flex-1"
                  />
                  {uploading && <span className="text-sm text-gray-500">Mengunggah...</span>}
                </div>
                <UploadSizeHint guide="candidate_photo" />
              </div>
            </div>

            <div>
              <Label>Visi</Label>
              <Textarea
                value={formData.visi}
                onChange={(e) => setFormData({ ...formData, visi: e.target.value })}
                placeholder="Visi kandidat..."
                rows={3}
              />
            </div>

            <div>
              <Label>Misi</Label>
              <Textarea
                value={formData.misi}
                onChange={(e) => setFormData({ ...formData, misi: e.target.value })}
                placeholder="Misi kandidat..."
                rows={4}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editData ? 'Perbarui' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}