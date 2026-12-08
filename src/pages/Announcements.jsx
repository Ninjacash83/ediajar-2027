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
import { Plus, QrCode, ExternalLink, Download, Copy, Check } from 'lucide-react';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import { toast } from 'react-hot-toast';
import { Textarea } from '@/components/ui/textarea';
import QRCode from 'qrcode.react';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';

export default function Announcements() {
  const { canCreate, canEdit, canDelete } = usePageLock('announcements');
  const { schoolWord } = useSchoolType();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [copied, setCopied] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [formData, setFormData] = useState({
    judul: '',
    konten: '',
    kategori: 'Umum',
    prioritas: 'Sedang',
    target_audiens: 'Semua',
    target_kelas_id: '',
    tanggal_publikasi: '',
    tanggal_berakhir: '',
    status: 'Draft',
    lampiran_url: '',
    penulis: ''
  });

  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: () => base44.entities.Announcement.list('-tanggal_publikasi')
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Announcement.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['announcements']);
      toast.success('Pengumuman berhasil ditambahkan');
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Announcement.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['announcements']);
      toast.success('Pengumuman berhasil diperbarui');
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Announcement.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['announcements']);
      toast.success('Pengumuman berhasil dihapus');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingAnnouncement) {
      updateMutation.mutate({ id: editingAnnouncement.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (announcement) => {
    setEditingAnnouncement(announcement);
    setFormData(announcement);
    setShowForm(true);
  };

  const handleDelete = (row) => {
    setDeleteTarget(row);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteMutation.mutate(deleteTarget.id);
      setShowDeleteDialog(false);
      setDeleteTarget(null);
    }
  };

  const resetForm = () => {
    setFormData({
      judul: '',
      konten: '',
      kategori: 'Umum',
      prioritas: 'Sedang',
      target_audiens: 'Semua',
      target_kelas_id: '',
      tanggal_publikasi: '',
      tanggal_berakhir: '',
      status: 'Draft',
      lampiran_url: '',
      penulis: ''
    });
    setEditingAnnouncement(null);
    setShowForm(false);
  };

  const publicUrl = `${window.location.origin}/PublicAnnouncements`;

  const downloadQRCode = () => {
    const canvas = document.getElementById('qr-code-canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'qr-code-pengumuman.png';
      link.href = url;
      link.click();
      toast.success('QR Code berhasil didownload');
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    toast.success('Link berhasil disalin');
    setTimeout(() => setCopied(false), 2000);
  };

  const openPublicPage = () => {
    window.open(publicUrl, '_blank');
  };

  const columns = [
    { key: 'judul', label: 'Judul' },
    { key: 'kategori', label: 'Kategori' },
    { 
      key: 'prioritas', 
      label: 'Prioritas',
      render: (row) => {
        const colors = {
          'Rendah': 'bg-gray-100 text-gray-800',
          'Sedang': 'bg-blue-100 text-blue-800',
          'Tinggi': 'bg-orange-100 text-orange-800',
          'Mendesak': 'bg-red-100 text-red-800'
        };
        return <Badge className={colors[row.prioritas]}>{row.prioritas}</Badge>;
      }
    },
    { 
      key: 'target_audiens', 
      label: 'Target',
      render: (row) => {
        if (row.target_audiens === 'Kelas Tertentu' && row.target_kelas_id) {
          const cls = classes.find(c => c.id === row.target_kelas_id);
          return <span className="text-sm">{cls?.nama_kelas || row.target_kelas_id}</span>;
        }
        return <span className="text-sm">{row.target_audiens}</span>;
      }
    },
    { key: 'tanggal_publikasi', label: 'Tanggal' },
    { 
      key: 'status', 
      label: 'Status',
      render: (row) => {
        const colors = {
          'Draft': 'bg-gray-100 text-gray-800',
          'Aktif': 'bg-green-100 text-green-800',
          'Kedaluwarsa': 'bg-red-100 text-red-800'
        };
        return <Badge className={colors[row.status]}>{row.status}</Badge>;
      }
    }
  ];

  return (
    <div>
      <PageHeader
        title="Pengumuman"
        description={`Kelola pengumuman ${schoolWord.toLowerCase()}`}
        actions={
          <>
            <Button variant="outline" onClick={() => setShowQR(true)}>
              <QrCode className="w-4 h-4 mr-2" />
              QR Code
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Pengumuman
              </Button>
            )}
          </>
        }
      />

      <DataTable
        columns={columns}
        data={announcements}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
      />

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => !open && resetForm()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingAnnouncement ? 'Edit Pengumuman' : 'Tambah Pengumuman'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Judul</Label>
              <Input
                value={formData.judul}
                onChange={(e) => setFormData({...formData, judul: e.target.value})}
                required
              />
            </div>

            <div>
              <Label>Konten</Label>
              <Textarea
                value={formData.konten}
                onChange={(e) => setFormData({...formData, konten: e.target.value})}
                rows={6}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Kategori</Label>
                <Select value={formData.kategori} onValueChange={(val) => setFormData({...formData, kategori: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Akademik">Akademik</SelectItem>
                    <SelectItem value="Kesiswaan">Kesiswaan</SelectItem>
                    <SelectItem value="Ekstrakurikuler">Ekstrakurikuler</SelectItem>
                    <SelectItem value="Ujian">Ujian</SelectItem>
                    <SelectItem value="Libur">Libur</SelectItem>
                    <SelectItem value="Acara">Acara</SelectItem>
                    <SelectItem value="Umum">Umum</SelectItem>
                    <SelectItem value="Penting">Penting</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Prioritas</Label>
                <Select value={formData.prioritas} onValueChange={(val) => setFormData({...formData, prioritas: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Rendah">Rendah</SelectItem>
                    <SelectItem value="Sedang">Sedang</SelectItem>
                    <SelectItem value="Tinggi">Tinggi</SelectItem>
                    <SelectItem value="Mendesak">Mendesak</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Target Audiens</Label>
              <Select value={formData.target_audiens} onValueChange={(val) => setFormData({...formData, target_audiens: val, target_kelas_id: val !== 'Kelas Tertentu' ? '' : formData.target_kelas_id})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Semua">Semua</SelectItem>
                  <SelectItem value="Siswa">Siswa</SelectItem>
                  <SelectItem value="Guru">Guru</SelectItem>
                  <SelectItem value="Orang Tua">Orang Tua</SelectItem>
                  <SelectItem value="Kelas Tertentu">Kelas Tertentu</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.target_audiens === 'Kelas Tertentu' && (
              <div>
                <Label>Pilih Kelas</Label>
                <Select value={formData.target_kelas_id} onValueChange={(val) => setFormData({...formData, target_kelas_id: val})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kelas target" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map(cls => (
                      <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tanggal Publikasi</Label>
                <Input
                  type="date"
                  value={formData.tanggal_publikasi}
                  onChange={(e) => setFormData({...formData, tanggal_publikasi: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Tanggal Berakhir</Label>
                <Input
                  type="date"
                  value={formData.tanggal_berakhir}
                  onChange={(e) => setFormData({...formData, tanggal_berakhir: e.target.value})}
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
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Aktif">Aktif</SelectItem>
                    <SelectItem value="Kedaluwarsa">Kedaluwarsa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Penulis</Label>
                <Input
                  value={formData.penulis}
                  onChange={(e) => setFormData({...formData, penulis: e.target.value})}
                />
              </div>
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
                {editingAnnouncement ? 'Update' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Pengumuman"
        description={`Apakah Anda yakin ingin menghapus pengumuman "${deleteTarget?.judul}"?`}
      />

      {/* QR Code Dialog */}
      <Dialog open={showQR} onOpenChange={setShowQR}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code Halaman Pengumuman</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-white p-6 rounded-lg flex justify-center border-2 border-gray-200">
              <QRCode id="qr-code-canvas" value={publicUrl} size={256} level="H" />
            </div>
            
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                Scan QR Code atau akses link untuk melihat pengumuman publik
              </p>
              
              {/* Link with Copy Button */}
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <Input
                  value={publicUrl}
                  readOnly
                  className="bg-white text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={copyLink}
                  className="flex-shrink-0"
                >
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={downloadQRCode}
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download QR
                </Button>
                <Button
                  type="button"
                  onClick={openPublicPage}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Buka Halaman
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}