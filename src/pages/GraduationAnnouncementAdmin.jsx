import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Pencil, Trash2, GraduationCap, Users, QrCode, Download, Copy, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import StudentGraduationManager from '@/components/graduation/StudentGraduationManager';
import QRCode from 'qrcode.react';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const emptyForm = {
  tahun_ajaran: '',
  judul: '',
  tanggal_pengumuman: '',
  waktu_pengumuman: '',
  pesan: '',
  status: 'Draft',
};

const TABS = [
  { key: 'pengumuman', label: 'Pengumuman', icon: GraduationCap },
  { key: 'siswa', label: 'Data Siswa Lulus', icon: Users },
];

export default function GraduationAnnouncementAdmin() {
  const { studentWord } = useSchoolTerminology();
  const tabs = TABS.map(t => t.key === 'siswa' ? { ...t, label: `Data ${studentWord} Lulus` } : t);
  const [activeTab, setActiveTab] = useState('pengumuman');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [showQRCode, setShowQRCode] = useState(false);
  const queryClient = useQueryClient();
  const { canCreate, canEdit, canDelete } = usePageLock('graduation_announcement_admin');

  const publicUrl = `${window.location.origin}/GraduationAnnouncementPublic`;

  const downloadQRCode = () => {
    const canvas = document.getElementById('graduation-qr-canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = 'pengumuman-kelulusan-qrcode.png';
      link.click();
      toast.success('QR Code berhasil diunduh');
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    toast.success('Link berhasil disalin');
  };

  const openPage = () => {
    window.open(publicUrl, '_blank');
  };

  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ['graduation_announcements'],
    queryFn: () => base44.entities.GraduationAnnouncement.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.GraduationAnnouncement.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['graduation_announcements'] });
      toast.success('Pengumuman berhasil dibuat');
      setShowForm(false);
      setForm(emptyForm);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.GraduationAnnouncement.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['graduation_announcements'] });
      toast.success('Pengumuman berhasil diperbarui');
      setShowForm(false);
      setEditItem(null);
      setForm(emptyForm);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.GraduationAnnouncement.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['graduation_announcements'] });
      toast.success('Pengumuman berhasil dihapus');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editItem) {
      updateMutation.mutate({ id: editItem.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({
      tahun_ajaran: item.tahun_ajaran || '',
      judul: item.judul || '',
      tanggal_pengumuman: item.tanggal_pengumuman || '',
      waktu_pengumuman: item.waktu_pengumuman || '',
      pesan: item.pesan || '',
      status: item.status || 'Draft',
    });
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditItem(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pengumuman Kelulusan</h1>
            <p className="text-sm text-gray-500">Kelola pengumuman dan data {studentWord.toLowerCase()} yang lulus</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => setShowQRCode(true)} className="flex items-center gap-2">
          <QrCode className="w-4 h-4" />
          Halaman Publik
        </Button>
      </div>

      {/* QR Code Dialog */}
      <Dialog open={showQRCode} onOpenChange={setShowQRCode}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">Halaman Publik Kelulusan</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <QRCode id="graduation-qr-canvas" value={publicUrl} size={256} level="H" />
            </div>
            <p className="text-sm text-gray-600 text-center">
              Scan QR code untuk membuka halaman pengumuman kelulusan
            </p>
            <div className="flex flex-col gap-2 w-full">
              <Button onClick={downloadQRCode} className="w-full" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Unduh QR Code
              </Button>
              <Button onClick={copyLink} className="w-full" variant="outline">
                <Copy className="w-4 h-4 mr-2" />
                Salin Link
              </Button>
              <Button onClick={openPage} className="w-full">
                <ExternalLink className="w-4 h-4 mr-2" />
                Buka Halaman
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Tabs */}
      <div className="flex rounded-xl bg-gray-100 p-1 gap-1 max-w-sm">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key ? 'bg-white shadow text-green-700' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Pengumuman */}
      {activeTab === 'pengumuman' && (
        <div className="space-y-4">
          {canCreate && (
            <div className="flex justify-end">
              <Button onClick={handleAdd} className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Pengumuman
              </Button>
            </div>
          )}

          {isLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : announcements.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Belum ada pengumuman kelulusan. Klik "Tambah Pengumuman" untuk memulai.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {announcements.map((item) => (
                <Card key={item.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-5 flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-semibold text-gray-900 truncate">{item.judul}</h3>
                        <Badge className={item.status === 'Dipublikasikan' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}>
                          {item.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>Tahun Ajaran: {item.tahun_ajaran}</span>
                        <span>Tanggal: {item.tanggal_pengumuman ? format(new Date(item.tanggal_pengumuman), 'dd MMMM yyyy') : '-'}</span>
                      </div>
                      {item.pesan && (
                        <p className="text-sm text-gray-600 mt-1 line-clamp-1">{item.pesan}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {canEdit && (
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                          <Pencil className="w-4 h-4 text-blue-500" />
                        </Button>
                      )}
                      {canDelete && (
                        <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(item.id)}>
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Data Siswa Lulus */}
      {activeTab === 'siswa' && (
        <StudentGraduationManager />
      )}

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => { setShowForm(open); if (!open) { setEditItem(null); setForm(emptyForm); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editItem ? 'Edit Pengumuman' : 'Tambah Pengumuman Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Judul Pengumuman</label>
              <Input
                value={form.judul}
                onChange={(e) => setForm({ ...form, judul: e.target.value })}
                placeholder="Contoh: Pengumuman Kelulusan Kelas IX TA 2024/2025"
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Tahun Ajaran</label>
                <Input
                  value={form.tahun_ajaran}
                  onChange={(e) => setForm({ ...form, tahun_ajaran: e.target.value })}
                  placeholder="Contoh: 2024/2025"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Tanggal Pengumuman</label>
                <Input
                  type="date"
                  value={form.tanggal_pengumuman}
                  onChange={(e) => setForm({ ...form, tanggal_pengumuman: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Waktu Pengumuman</label>
                <Input
                  type="time"
                  value={form.waktu_pengumuman}
                  onChange={(e) => setForm({ ...form, waktu_pengumuman: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Pesan / Konten Pengumuman</label>
              <textarea
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none resize-none"
                rows={4}
                value={form.pesan}
                onChange={(e) => setForm({ ...form, pesan: e.target.value })}
                placeholder="Tuliskan pesan pengumuman kelulusan di sini..."
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Status</label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Dipublikasikan">Dipublikasikan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
              <Button type="submit" className="bg-green-600 hover:bg-green-700">
                {editItem ? 'Simpan Perubahan' : 'Buat Pengumuman'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}