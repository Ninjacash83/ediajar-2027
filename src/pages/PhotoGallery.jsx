import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Plus, Search, Image, Trash2, Eye, X, Upload, Calendar, Tag, Download } from 'lucide-react';
import { getDirectImageUrl } from '@/lib/utils';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const CATEGORIES = [
  'Semua',
  'Umum',
  'Acara Sekolah',
  'Kegiatan Ekstrakurikuler',
  'Karya Seni Siswa',
  'Studi Tur',
  'Perayaan',
  'Prestasi Siswa',
  'Fasilitas Sekolah',
  'Lainnya',
];

const CATEGORY_COLORS = {
  'Umum': 'bg-gray-100 text-gray-700',
  'Acara Sekolah': 'bg-blue-100 text-blue-700',
  'Kegiatan Ekstrakurikuler': 'bg-green-100 text-green-700',
  'Karya Seni Siswa': 'bg-purple-100 text-purple-700',
  'Studi Tur': 'bg-yellow-100 text-yellow-700',
  'Perayaan': 'bg-red-100 text-red-700',
  'Prestasi Siswa': 'bg-orange-100 text-orange-700',
  'Fasilitas Sekolah': 'bg-teal-100 text-teal-700',
  'Lainnya': 'bg-slate-100 text-slate-700',
};

const defaultForm = {
  title: '',
  description: '',
  category: 'Umum',
  event_date: new Date().toISOString().split('T')[0],
  photo_url: '',
  is_public: true,
};

const defaultMultiForm = {
  title: '',
  description: '',
  category: 'Umum',
  event_date: new Date().toISOString().split('T')[0],
};

export default function PhotoGallery() {
  const queryClient = useQueryClient();
  const { isViewOnly } = usePageLock('photo_gallery');
  const { schoolWord } = useSchoolType();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [showForm, setShowForm] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [form, setForm] = useState(defaultMultiForm);
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]); // [{file, previewUrl, uploaded_url}]
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  const { data: photos = [], isLoading } = useQuery({
    queryKey: ['photoGallery'],
    queryFn: () => base44.entities.PhotoGallery.list('-event_date'),
  });

  const createMutation = useMutation({
    mutationFn: (dataArr) => base44.entities.PhotoGallery.bulkCreate(dataArr),
    onSuccess: (_, dataArr) => {
      queryClient.invalidateQueries({ queryKey: ['photoGallery'] });
      toast.success(`${dataArr.length} foto berhasil diunggah!`);
      setShowForm(false);
      setForm(defaultMultiForm);
      setSelectedFiles([]);
      setUploadProgress(0);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PhotoGallery.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['photoGallery'] });
      toast.success('Foto berhasil dihapus!');
      setPreviewPhoto(null);
    },
  });

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const invalidFiles = files.filter(f => !f.type.startsWith('image/'));
    if (invalidFiles.length > 0) {
      toast.error('Harap pilih file gambar saja (JPG, PNG, WebP)!');
      return;
    }
    const newFiles = files.map(file => ({
      file,
      previewUrl: URL.createObjectURL(file),
      uploaded_url: null,
    }));
    setSelectedFiles(prev => [...prev, ...newFiles]);
    // reset input agar bisa pilih file yang sama lagi
    e.target.value = '';
  };

  const removeSelectedFile = (idx) => {
    setSelectedFiles(prev => {
      URL.revokeObjectURL(prev[idx].previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.event_date || !form.category) {
      toast.error('Harap lengkapi semua field yang wajib!');
      return;
    }
    if (selectedFiles.length === 0 && !form.photo_url?.trim()) {
      toast.error('Harap pilih minimal satu foto atau isi URL foto!');
      return;
    }
    setUploading(true);
    setUploadProgress(0);
    // Upload semua file satu per satu
    const uploadedUrls = [];
    for (let i = 0; i < selectedFiles.length; i++) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: selectedFiles[i].file });
      uploadedUrls.push(file_url);
      setUploadProgress(Math.round(((i + 1) / selectedFiles.length) * 100));
    }
    setUploading(false);
    // Jika ada URL foto, tambahkan ke list
    if (form.photo_url?.trim()) {
      uploadedUrls.push(form.photo_url.trim());
    }
    // Buat record untuk setiap foto dengan judul yang sama
    const dataArr = uploadedUrls.map(url => ({
      ...form,
      photo_url: url,
    }));
    createMutation.mutate(dataArr);
  };

  const filtered = photos.filter(p => {
    const matchSearch = p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = selectedCategory === 'Semua' || p.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  const categoryCounts = CATEGORIES.slice(1).reduce((acc, cat) => {
    acc[cat] = photos.filter(p => p.category === cat).length;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 flex items-center gap-2">
            <Image className="w-7 h-7 text-blue-600" />
            Galeri Foto {schoolWord}
          </h1>
          <p className="text-gray-500 mt-1">Koleksi foto kegiatan dan dokumentasi {schoolWord.toLowerCase()}</p>
        </div>
        {!isViewOnly && <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700 gap-2">
          <Plus className="w-4 h-4" />
          Unggah Foto
        </Button>}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="border-0 shadow-sm bg-blue-50">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-700">{photos.length}</p>
            <p className="text-xs text-blue-600 mt-1">Total Foto</p>
          </CardContent>
        </Card>
        {['Acara Sekolah', 'Prestasi Siswa', 'Kegiatan Ekstrakurikuler'].map(cat => (
          <Card key={cat} className="border-0 shadow-sm bg-gray-50">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-gray-700">{categoryCounts[cat] || 0}</p>
              <p className="text-xs text-gray-500 mt-1 leading-tight">{cat}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Cari foto atau kegiatan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full sm:w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map(cat => (
              <SelectItem key={cat} value={cat}>
                {cat} {cat !== 'Semua' && categoryCounts[cat] ? `(${categoryCounts[cat]})` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="aspect-square bg-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Image className="w-16 h-16 mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium">Belum ada foto</p>
          <p className="text-sm">Klik "Unggah Foto" untuk menambahkan dokumentasi</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map(photo => (
            <div
              key={photo.id}
              className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-lg transition-all duration-200"
              onClick={() => setPreviewPhoto(photo)}
            >
              <img
                src={getDirectImageUrl(photo.photo_url)}
                alt={photo.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <p className="text-white text-xs font-semibold line-clamp-2">{photo.title}</p>
                  <p className="text-white/70 text-xs mt-0.5">
                    {photo.event_date ? format(new Date(photo.event_date), 'dd MMM yyyy', { locale: id }) : ''}
                  </p>
                </div>
              </div>
              <div className="absolute top-2 left-2">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_COLORS[photo.category] || 'bg-gray-100 text-gray-700'}`}>
                  {photo.category}
                </span>
              </div>
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-7 h-7 bg-white/90 rounded-full flex items-center justify-center">
                  <Eye className="w-3.5 h-3.5 text-gray-700" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Form Dialog */}
      <Dialog open={showForm} onOpenChange={(o) => { setShowForm(o); if (!o) { setForm(defaultMultiForm); setSelectedFiles([]); setUploadProgress(0); } }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-blue-600" />
              Unggah Foto Kegiatan
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Photo Upload Area */}
            <div>
              <Label className="text-sm font-medium">
                Foto <span className="text-red-500">*</span>
                <span className="text-gray-400 font-normal ml-1">(bisa pilih banyak sekaligus)</span>
              </Label>
              <div
                onClick={() => !uploading && fileInputRef.current?.click()}
                className="mt-1 border-2 border-dashed border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all"
              >
                {uploading ? (
                  <div className="py-4 text-blue-500">
                    <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-sm font-medium">Mengunggah foto... {uploadProgress}%</p>
                    <div className="w-full bg-blue-100 rounded-full h-2 mt-2">
                      <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  </div>
                ) : (
                  <div className="py-4 text-gray-400">
                    <Image className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-medium text-gray-600">Klik untuk pilih foto</p>
                    <p className="text-xs mt-1">JPG, PNG, WebP — bisa pilih banyak sekaligus</p>
                    <p className="text-[11px] mt-1 text-gray-400">Maks 2 MB per foto · Disarankan 1600×1200 px</p>
                  </div>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFileChange} className="hidden" />
            </div>

            {/* Preview foto yang dipilih */}
            {selectedFiles.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">{selectedFiles.length} foto dipilih:</p>
                <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                  {selectedFiles.map((f, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden group">
                      <img src={f.previewUrl} alt={`foto-${idx}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeSelectedFile(idx)}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {/* tombol tambah lebih banyak */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all"
                  >
                    <Plus className="w-5 h-5 text-gray-400" />
                  </div>
                </div>
              </div>
            )}

            <div>
              <Label className="text-sm font-medium">
                <span className="text-blue-600">Atau, tempel URL foto</span>
                <span className="text-gray-400 font-normal ml-1">(Google Drive, dsb.)</span>
              </Label>
              <Input
                placeholder="https://drive.google.com/..."
                value={form.photo_url || ''}
                onChange={(e) => setForm(prev => ({ ...prev, photo_url: e.target.value }))}
                className="mt-1"
              />
              {form.photo_url && (
                <div className="mt-2 w-32 h-20 rounded-lg overflow-hidden bg-gray-100 border">
                  <img src={getDirectImageUrl(form.photo_url)} alt="Preview URL" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                </div>
              )}
            </div>

            <div>
              <Label className="text-sm font-medium">Judul Foto <span className="text-red-500">*</span></Label>
              <Input
                placeholder="Masukkan judul foto/kegiatan"
                value={form.title}
                onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
                className="mt-1"
              />
              {selectedFiles.length > 1 && (
                <p className="text-xs text-blue-600 mt-1">Judul ini akan digunakan untuk semua {selectedFiles.length} foto</p>
              )}
            </div>

            <div>
              <Label className="text-sm font-medium">Deskripsi</Label>
              <textarea
                placeholder="Deskripsi singkat kegiatan (opsional)"
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1 w-full px-3 py-2 border border-input rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-ring resize-none h-20"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium">Kategori <span className="text-red-500">*</span></Label>
                <Select value={form.category} onValueChange={(v) => setForm(prev => ({ ...prev, category: v }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.slice(1).map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-medium">Tanggal Kegiatan <span className="text-red-500">*</span></Label>
                <Input
                  type="date"
                  value={form.event_date}
                  onChange={(e) => setForm(prev => ({ ...prev, event_date: e.target.value }))}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => { setShowForm(false); setForm(defaultMultiForm); setSelectedFiles([]); setUploadProgress(0); }}>
                Batal
              </Button>
              <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700" disabled={createMutation.isPending || uploading}>
                {createMutation.isPending ? 'Menyimpan...' : uploading ? `Mengunggah... ${uploadProgress}%` : `Simpan ${selectedFiles.length > 0 ? selectedFiles.length + ' Foto' : 'Foto'}`}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={!!previewPhoto} onOpenChange={(o) => !o && setPreviewPhoto(null)}>
        <DialogContent className="max-w-2xl">
          {previewPhoto && (
            <>
              <DialogHeader>
                <DialogTitle className="text-lg pr-8">{previewPhoto.title}</DialogTitle>
              </DialogHeader>
              <img
                src={getDirectImageUrl(previewPhoto.photo_url)}
                alt={previewPhoto.title}
                className="w-full max-h-[60vh] object-contain rounded-xl bg-gray-100"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1.5">
                  <Tag className="w-4 h-4" />
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[previewPhoto.category] || ''}`}>
                    {previewPhoto.category}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  {previewPhoto.event_date
                    ? format(new Date(previewPhoto.event_date), 'dd MMMM yyyy', { locale: id })
                    : '-'}
                </div>
              </div>
              {previewPhoto.description && (
                <p className="text-sm text-gray-600">{previewPhoto.description}</p>
              )}
              <div className="flex justify-between items-center">
                <a
                  href={previewPhoto.photo_url}
                  download={previewPhoto.title || 'foto'}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="sm" className="gap-2">
                    <Download className="w-4 h-4" />
                    Unduh Foto
                  </Button>
                </a>
                {!isViewOnly && (
                  <Button
                    variant="destructive"
                    size="sm"
                    className="gap-2"
                    onClick={() => deleteMutation.mutate(previewPhoto.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                    Hapus Foto
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}