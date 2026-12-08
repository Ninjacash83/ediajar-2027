import React, { useState, useMemo, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import DataTable from '@/components/ui/DataTable';
import { BookOpen, Plus, Upload, FileText, Video, Link as LinkIcon, Printer, QrCode, Download } from 'lucide-react';
import { toast } from 'sonner';
import QRCode from 'qrcode.react';
import usePageLock from '@/components/utils/usePageLock';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function LearningMaterials() {
  const { canCreate, canEdit, canDelete } = usePageLock('learning_materials');
  const { teacherIdentity, shouldFilterByGuru, isAdminGuru: isAdmin } = useTeacherIdentity();
  const { classWord } = useSchoolTerminology();
  const [showForm, setShowForm] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const qrRef = useRef();
  const [editingItem, setEditingItem] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    mata_pelajaran_id: '',
    kelas_id: '',
    judul: '',
    deskripsi: '',
    konten: '',
    tipe_materi: 'Teks',
    file_url: '',
    video_url: '',
    durasi_menit: 0,
    level_kesulitan: 'Sedang',
    status: 'Draft',
    tanggal_publikasi: new Date().toISOString().split('T')[0]
  });

  const queryClient = useQueryClient();

  const { data: materials = [], isLoading } = useQuery({
    queryKey: ['learningMaterials'],
    queryFn: () => base44.entities.LearningMaterial.list('-created_date')
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list()
  });

  const filteredSubjects = useMemo(() => {
    let result = shouldFilterByGuru
      ? subjects.filter(s => s.guru_pengampu_id === teacherIdentity.id)
      : subjects;

    if (formData.kelas_id) {
      const scheduledMapelIds = new Set(
        schedules
          .filter(s => s.kelas_id === formData.kelas_id && s.mapel_id && (s.jenis_slot === 'Pelajaran' || !s.jenis_slot))
          .map(s => s.mapel_id)
      );
      result = result.filter(s => scheduledMapelIds.has(s.id));
    }

    return result.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
  }, [subjects, shouldFilterByGuru, teacherIdentity, formData.kelas_id, schedules]);

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.LearningMaterial.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learningMaterials'] });
      toast.success('Materi berhasil ditambahkan');
      handleCloseForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.LearningMaterial.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learningMaterials'] });
      toast.success('Materi berhasil diperbarui');
      handleCloseForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.LearningMaterial.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learningMaterials'] });
      toast.success('Materi berhasil dihapus');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData(item);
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

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingItem(null);
    setFormData({
      mata_pelajaran_id: '',
      kelas_id: '',
      judul: '',
      deskripsi: '',
      konten: '',
      tipe_materi: 'Teks',
      file_url: '',
      video_url: '',
      durasi_menit: 0,
      level_kesulitan: 'Sedang',
      status: 'Draft',
      tanggal_publikasi: new Date().toISOString().split('T')[0]
    });
  };

  const columns = [
    { key: 'judul', label: 'Judul Materi' },
    { 
      key: 'mata_pelajaran_id', 
      label: 'Mata Pelajaran',
      render: (row) => subjects.find(s => s.id === row.mata_pelajaran_id)?.nama_mapel || '-'
    },
    { 
      key: 'kelas_id', 
      label: classWord,
      render: (row) => classes.find(c => c.id === row.kelas_id)?.nama_kelas || '-'
    },
    { key: 'tipe_materi', label: 'Tipe' },
    { key: 'level_kesulitan', label: 'Level' },
    { key: 'status', label: 'Status' }
  ];

  const getIcon = () => {
    switch(formData.tipe_materi) {
      case 'Video': return <Video className="w-5 h-5" />;
      case 'Dokumen': return <FileText className="w-5 h-5" />;
      case 'Link': return <LinkIcon className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const handleDownloadQR = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'materi-pelajaran-qrcode.png';
      link.href = canvas.toDataURL();
      link.click();
      toast.success('QR Code berhasil diunduh');
    }
  };

  const handleOpenPage = () => {
    const publicUrl = window.location.href.replace('LearningMaterials', 'PublicLearningMaterials');
    window.open(publicUrl, '_blank');
  };

  const handlePrintPDF = () => {
    const headers = ['Judul', 'Mapel', classWord, 'Tipe', 'Level', 'Status'];
    const rows = materials.map((item) => [
      item.judul || '-',
      subjects.find(s => s.id === item.mata_pelajaran_id)?.nama_mapel || '-',
      classes.find(c => c.id === item.kelas_id)?.nama_kelas || '-',
      item.tipe_materi || '-',
      item.level_kesulitan || '-',
      item.status || '-'
    ]);
    exportTableToPDF('Daftar Materi Pelajaran', headers, rows, '', '', schoolProfile);
  };

  return (
    <div>
      <PageHeader
        title="📚 Materi Pelajaran"
        description="Kelola materi pembelajaran digital"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowQRCode(true)}>
              <QrCode className="w-4 h-4 mr-2" />
              Lihat QR Code
            </Button>
            <Button variant="outline" onClick={handlePrintPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Tambah Materi
              </Button>
            )}
          </div>
        }
      />

      <Card>
        <CardContent className="p-6">
          <DataTable
            columns={columns}
            data={materials}
            isLoading={isLoading}
            onEdit={canEdit ? handleEdit : undefined}
            onDelete={canDelete ? handleDelete : undefined}
          />
        </CardContent>
      </Card>

      <Dialog open={showQRCode} onOpenChange={setShowQRCode}>
       <DialogContent className="max-w-md">
         <DialogHeader>
           <DialogTitle>QR Code - Materi Pelajaran</DialogTitle>
         </DialogHeader>
         <div className="flex justify-center p-4 bg-white rounded" ref={qrRef}>
           <QRCode value={window.location.href.replace('LearningMaterials', 'PublicLearningMaterials')} size={256} level="H" />
         </div>
         <p className="text-sm text-gray-600 text-center">Scan QR code untuk membuka halaman materi pelajaran</p>
         <div className="flex gap-2 justify-center pt-4">
           <Button variant="outline" onClick={handleDownloadQR}>
             <Download className="w-4 h-4 mr-2" />
             Download
           </Button>
           <Button onClick={handleOpenPage}>
             <LinkIcon className="w-4 h-4 mr-2" />
             Buka Halaman
           </Button>
         </div>
       </DialogContent>
      </Dialog>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {getIcon()}
              {editingItem ? 'Edit Materi' : 'Tambah Materi Baru'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>{classWord} *</Label>
                <Select value={formData.kelas_id} onValueChange={(val) => setFormData({...formData, kelas_id: val, mata_pelajaran_id: ''})}>
                  <SelectTrigger>
                    <SelectValue placeholder={`Pilih ${classWord}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Mata Pelajaran *</Label>
                <Select value={formData.mata_pelajaran_id} onValueChange={(val) => setFormData({...formData, mata_pelajaran_id: val})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih mata pelajaran" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredSubjects.map(s => (
                      <SelectItem key={s.id} value={s.id}>{formatSubjectLabel(s, teachers, isAdmin)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Judul Materi *</Label>
              <Input
                value={formData.judul}
                onChange={(e) => setFormData({...formData, judul: e.target.value})}
                required
              />
            </div>

            <div>
              <Label>Deskripsi</Label>
              <Textarea
                value={formData.deskripsi}
                onChange={(e) => setFormData({...formData, deskripsi: e.target.value})}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Tipe Materi</Label>
                <Select value={formData.tipe_materi} onValueChange={(val) => setFormData({...formData, tipe_materi: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Teks">Teks</SelectItem>
                    <SelectItem value="Video">Video</SelectItem>
                    <SelectItem value="Dokumen">Dokumen</SelectItem>
                    <SelectItem value="Link">Link</SelectItem>
                    <SelectItem value="Mixed">Mixed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Level Kesulitan</Label>
                <Select value={formData.level_kesulitan} onValueChange={(val) => setFormData({...formData, level_kesulitan: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mudah">Mudah</SelectItem>
                    <SelectItem value="Sedang">Sedang</SelectItem>
                    <SelectItem value="Sulit">Sulit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Aktif">Aktif</SelectItem>
                    <SelectItem value="Arsip">Arsip</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Konten Materi</Label>
              <Textarea
                value={formData.konten}
                onChange={(e) => setFormData({...formData, konten: e.target.value})}
                rows={6}
                placeholder="Tulis konten materi di sini..."
              />
            </div>

            {formData.tipe_materi === 'Video' && (
              <div>
                <Label>URL Video</Label>
                <Input
                  value={formData.video_url}
                  onChange={(e) => setFormData({...formData, video_url: e.target.value})}
                  placeholder="https://youtube.com/..."
                />
              </div>
            )}

            {(formData.tipe_materi === 'Dokumen' || formData.tipe_materi === 'Mixed') && (
              <div>
                <Label>URL File/Dokumen</Label>
                <Input
                  value={formData.file_url}
                  onChange={(e) => setFormData({...formData, file_url: e.target.value})}
                  placeholder="URL file yang sudah diupload"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Durasi (menit)</Label>
                <Input
                  type="number"
                  value={formData.durasi_menit}
                  onChange={(e) => setFormData({...formData, durasi_menit: parseInt(e.target.value) || 0})}
                />
              </div>
              <div>
                <Label>Tanggal Publikasi</Label>
                <Input
                  type="date"
                  value={formData.tanggal_publikasi}
                  onChange={(e) => setFormData({...formData, tanggal_publikasi: e.target.value})}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleCloseForm}>
                Batal
              </Button>
              <Button type="submit">
                {editingItem ? 'Perbarui' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Materi"
        description="Apakah Anda yakin ingin menghapus materi ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}