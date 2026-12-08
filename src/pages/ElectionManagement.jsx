import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PageHeader from '@/components/ui/PageHeader';
import { Calendar, Plus, Edit, Trash2, CheckCircle, Clock, AlertCircle, QrCode, Download, Link2, ExternalLink } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { format } from 'date-fns';
import QRCodeReact from 'qrcode.react';
import { createPageUrl } from '@/utils';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function ElectionManagement() {
  const { isViewOnly, canCreate, canEdit, canDelete } = usePageLock('election_management');
  const { schoolWord, studentWord, osisWord } = useSchoolTerminology();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [formData, setFormData] = useState({
    nama_pemilihan: '',
    deskripsi: '',
    tanggal_mulai: '',
    tanggal_selesai: '',
    status: 'Persiapan',
    keterangan: ''
  });
  const [showQRDialog, setShowQRDialog] = useState(false);
  const qrCodeRef = useRef(null);

  const queryClient = useQueryClient();

  const { data: elections = [], isLoading } = useQuery({
    queryKey: ['elections'],
    queryFn: () => base44.entities.Election.list('-created_date')
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Election.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['elections']);
      toast.success('Pemilihan berhasil ditambahkan');
      setDialogOpen(false);
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Election.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['elections']);
      toast.success('Pemilihan berhasil diperbarui');
      setDialogOpen(false);
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Election.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['elections']);
      toast.success('Pemilihan berhasil dihapus');
    }
  });

  const resetForm = () => {
    setFormData({
      nama_pemilihan: '',
      deskripsi: '',
      tanggal_mulai: '',
      tanggal_selesai: '',
      status: 'Persiapan',
      keterangan: ''
    });
    setEditData(null);
  };

  const handleAdd = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleEdit = (election) => {
    setEditData(election);
    setFormData({
      nama_pemilihan: election.nama_pemilihan,
      deskripsi: election.deskripsi || '',
      tanggal_mulai: election.tanggal_mulai,
      tanggal_selesai: election.tanggal_selesai,
      status: election.status,
      keterangan: election.keterangan || ''
    });
    setDialogOpen(true);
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
    if (confirm('Yakin ingin menghapus pemilihan ini?')) {
      deleteMutation.mutate(id);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Persiapan': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'Berlangsung': return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case 'Selesai': return <CheckCircle className="w-4 h-4 text-green-500" />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Persiapan': return 'bg-yellow-100 text-yellow-800';
      case 'Berlangsung': return 'bg-blue-100 text-blue-800';
      case 'Selesai': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const votingUrl = `${window.location.origin}${createPageUrl('VotingStandalone')}`;

  const handleDownloadQR = () => {
    const canvas = qrCodeRef.current.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = 'qr-voting.png';
      link.click();
      toast.success('QR Code berhasil diunduh');
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(votingUrl);
    toast.success('Link berhasil disalin');
  };

  const handleOpenVoting = () => {
    window.open(votingUrl, '_blank');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Memuat data...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <PageHeader
        title="Manajemen Pemilihan"
        description={`Kelola pemilihan umum di ${schoolWord.toLowerCase()}`}
        actions={
          <>
            <Button onClick={() => setShowQRDialog(true)} variant="outline" className="border-blue-600 text-blue-600 hover:bg-blue-50">
              <QrCode className="w-4 h-4 mr-2" />
              QR Code Voting
            </Button>
            {canCreate && (
              <Button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Pemilihan
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {elections.map((election) => (
          <Card key={election.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{election.nama_pemilihan}</CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    {getStatusIcon(election.status)}
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(election.status)}`}>
                      {election.status}
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">{election.deskripsi}</p>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>Mulai: {format(new Date(election.tanggal_mulai), 'dd/MM/yyyy')}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>Selesai: {format(new Date(election.tanggal_selesai), 'dd/MM/yyyy')}</span>
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                {canEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(election)}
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
                    onClick={() => handleDelete(election.id)}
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

      {elections.length === 0 && (
        <Card className="text-center py-12">
          <p className="text-gray-500">Belum ada data pemilihan</p>
          <Button onClick={handleAdd} className="mt-4">
            <Plus className="w-4 h-4 mr-2" />
            Tambah Pemilihan Pertama
          </Button>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editData ? 'Edit Pemilihan' : 'Tambah Pemilihan'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Nama Pemilihan *</Label>
              <Input
                value={formData.nama_pemilihan}
                onChange={(e) => setFormData({ ...formData, nama_pemilihan: e.target.value })}
                placeholder={`Contoh: Pemilihan ${osisWord} 2024`}
                required
              />
            </div>

            <div>
              <Label>Deskripsi</Label>
              <Textarea
                value={formData.deskripsi}
                onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                placeholder="Deskripsi pemilihan..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tanggal Mulai *</Label>
                <Input
                  type="date"
                  value={formData.tanggal_mulai}
                  onChange={(e) => setFormData({ ...formData, tanggal_mulai: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Tanggal Selesai *</Label>
                <Input
                  type="date"
                  value={formData.tanggal_selesai}
                  onChange={(e) => setFormData({ ...formData, tanggal_selesai: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Persiapan">Persiapan</SelectItem>
                  <SelectItem value="Berlangsung">Berlangsung</SelectItem>
                  <SelectItem value="Selesai">Selesai</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Keterangan</Label>
              <Textarea
                value={formData.keterangan}
                onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                placeholder="Keterangan tambahan..."
                rows={2}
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

      {/* QR Code Dialog */}
      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code Halaman Voting</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-center p-6 bg-white border rounded-lg" ref={qrCodeRef}>
              <QRCodeReact value={votingUrl} size={256} level="H" />
            </div>
            
            <div className="space-y-2">
              <Button 
                onClick={handleDownloadQR} 
                variant="outline" 
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                Unduh QR Code
              </Button>
              
              <Button 
                onClick={handleCopyLink} 
                variant="outline" 
                className="w-full"
              >
                <Link2 className="w-4 h-4 mr-2" />
                Salin Link
              </Button>
              
              <Button 
                onClick={handleOpenVoting} 
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Buka Halaman Voting
              </Button>
            </div>

            <div className="bg-gray-50 border rounded-lg p-3">
              <p className="text-xs text-gray-600 break-all">{votingUrl}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}