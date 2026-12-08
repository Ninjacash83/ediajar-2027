import React, { useState, useMemo } from 'react';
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
import { Badge } from '@/components/ui/badge';
import { Library, Plus, Download, Eye, FileText, Video, Music, Link as LinkIcon, Printer, QrCode } from 'lucide-react';
import { toast } from 'sonner';
import QRCode from 'qrcode.react';
import { useRef } from 'react';
import usePageLock from '@/components/utils/usePageLock';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';

export default function DigitalLibrary() {
  const { canCreate, canEdit, canDelete } = usePageLock('digital_library');
  const { teacherIdentity, shouldFilterByGuru, isAdminGuru: isAdmin } = useTeacherIdentity();
  const [showForm, setShowForm] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const qrRef = useRef();
  const [editingItem, setEditingItem] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    judul: '',
    deskripsi: '',
    kategori: 'E-Book',
    mata_pelajaran_id: '',
    file_url: '',
    external_url: '',
    thumbnail_url: '',
    ukuran_file_mb: 0,
    jumlah_download: 0,
    jumlah_view: 0,
    penulis: '',
    tags: '',
    status: 'Aktif'
  });

  const queryClient = useQueryClient();

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ['digitalResources'],
    queryFn: () => base44.entities.DigitalResource.list('-created_date')
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const filteredSubjects = useMemo(() => {
    let result = shouldFilterByGuru
      ? subjects.filter(s => s.guru_pengampu_id === teacherIdentity.id)
      : subjects;
    return result.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
  }, [subjects, shouldFilterByGuru, teacherIdentity]);

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.DigitalResource.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['digitalResources'] });
      toast.success('Sumber belajar berhasil ditambahkan');
      handleCloseForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.DigitalResource.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['digitalResources'] });
      toast.success('Sumber belajar berhasil diperbarui');
      handleCloseForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.DigitalResource.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['digitalResources'] });
      toast.success('Sumber belajar berhasil dihapus');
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
      judul: '',
      deskripsi: '',
      kategori: 'E-Book',
      mata_pelajaran_id: '',
      file_url: '',
      external_url: '',
      thumbnail_url: '',
      ukuran_file_mb: 0,
      jumlah_download: 0,
      jumlah_view: 0,
      penulis: '',
      tags: '',
      status: 'Aktif'
    });
  };

  const getCategoryIcon = (kategori) => {
    switch(kategori) {
      case 'Video': return <Video className="w-4 h-4" />;
      case 'Audio': return <Music className="w-4 h-4" />;
      case 'Link External': return <LinkIcon className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const handleDownloadQR = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'pustaka-digital-qrcode.png';
      link.href = canvas.toDataURL();
      link.click();
      toast.success('QR Code berhasil diunduh');
    }
  };

  const handleOpenPage = () => {
    const publicUrl = window.location.href.replace('DigitalLibrary', 'PublicDigitalLibrary');
    window.open(publicUrl, '_blank');
  };

  const handlePrintPDF = () => {
    const headers = ['Judul', 'Kategori', 'Mapel', 'Penulis', 'Views', 'Downloads'];
    const rows = resources.map((item) => [
      item.judul || '-',
      item.kategori || '-',
      subjects.find(s => s.id === item.mata_pelajaran_id)?.nama_mapel || '-',
      item.penulis || '-',
      (item.jumlah_view || 0).toString(),
      (item.jumlah_download || 0).toString()
    ]);
    exportTableToPDF('Katalog Pustaka Digital', headers, rows, '', '', schoolProfile);
  };

  const columns = [
    { 
      header: 'Judul', 
      render: (row) => (
        <div className="flex items-center gap-2">
          {getCategoryIcon(row.kategori)}
          <span>{row.judul}</span>
        </div>
      )
    },
    { 
      header: 'Kategori',
      render: (row) => <Badge variant="outline">{row.kategori}</Badge>
    },
    { 
      header: 'Mata Pelajaran',
      render: (row) => subjects.find(s => s.id === row.mata_pelajaran_id)?.nama_mapel || '-'
    },
    { 
      header: 'Views',
      render: (row) => (
        <div className="flex items-center gap-1 text-gray-600">
          <Eye className="w-4 h-4" />
          <span>{row.jumlah_view || 0}</span>
        </div>
      )
    },
    { 
      header: 'Downloads',
      render: (row) => (
        <div className="flex items-center gap-1 text-gray-600">
          <Download className="w-4 h-4" />
          <span>{row.jumlah_download || 0}</span>
        </div>
      )
    }
  ];

  return (
    <div>
      <PageHeader
        title="📚 Pustaka Digital"
        description="Kumpulan sumber belajar dan materi pembelajaran"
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
                Tambah Sumber Belajar
              </Button>
            )}
          </div>
        }
      />

      <Card>
        <CardContent className="p-6">
          <DataTable
            columns={columns}
            data={resources}
            isLoading={isLoading}
            onEdit={canEdit ? handleEdit : undefined}
            onDelete={canDelete ? handleDelete : undefined}
          />
        </CardContent>
      </Card>

      <Dialog open={showQRCode} onOpenChange={setShowQRCode}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code - Pustaka Digital</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center p-4 bg-white rounded" ref={qrRef}>
            <QRCode value={window.location.href.replace('DigitalLibrary', 'PublicDigitalLibrary')} size={256} level="H" />
          </div>
          <p className="text-sm text-gray-600 text-center">Scan QR code untuk membuka halaman pustaka digital</p>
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Library className="w-5 h-5" />
              {editingItem ? 'Edit Sumber Belajar' : 'Tambah Sumber Belajar Baru'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Judul *</Label>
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Kategori *</Label>
                <Select value={formData.kategori} onValueChange={(val) => setFormData({...formData, kategori: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="E-Book">E-Book</SelectItem>
                    <SelectItem value="Video">Video</SelectItem>
                    <SelectItem value="Audio">Audio</SelectItem>
                    <SelectItem value="Artikel">Artikel</SelectItem>
                    <SelectItem value="Presentasi">Presentasi</SelectItem>
                    <SelectItem value="Worksheet">Worksheet</SelectItem>
                    <SelectItem value="Link External">Link External</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Mata Pelajaran</Label>
                <Select value={formData.mata_pelajaran_id} onValueChange={(val) => setFormData({...formData, mata_pelajaran_id: val})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih (opsional)" />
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
              <Label>URL File</Label>
              <Input
                value={formData.file_url}
                onChange={(e) => setFormData({...formData, file_url: e.target.value})}
                placeholder="URL file yang sudah diupload"
              />
            </div>

            <div>
              <Label>URL External (YouTube, website, dll)</Label>
              <Input
                value={formData.external_url}
                onChange={(e) => setFormData({...formData, external_url: e.target.value})}
                placeholder="https://..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Penulis/Pembuat</Label>
                <Input
                  value={formData.penulis}
                  onChange={(e) => setFormData({...formData, penulis: e.target.value})}
                />
              </div>
              <div>
                <Label>Ukuran File (MB)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.ukuran_file_mb}
                  onChange={(e) => setFormData({...formData, ukuran_file_mb: parseFloat(e.target.value) || 0})}
                />
              </div>
            </div>

            <div>
              <Label>Tags (pisahkan dengan koma)</Label>
              <Input
                value={formData.tags}
                onChange={(e) => setFormData({...formData, tags: e.target.value})}
                placeholder="fisika, gerak, momentum"
              />
            </div>

            <div>
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(val) => setFormData({...formData, status: val})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Aktif">Aktif</SelectItem>
                  <SelectItem value="Arsip">Arsip</SelectItem>
                </SelectContent>
              </Select>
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
        title="Hapus Sumber Belajar"
        description="Apakah Anda yakin ingin menghapus sumber belajar ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}