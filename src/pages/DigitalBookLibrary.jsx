import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Plus, Search, Trash2, Download, Upload, X, FileText, Eye, EyeOff, Link, ExternalLink } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

const JENIS_KOLEKSI = [
  'Buku Teks Pelajaran',
  'Buku Referensi',
  'Buku Fiksi',
  'Buku Non-Fiksi',
  'Jurnal & Makalah',
  'Modul Pembelajaran',
  'Ensiklopedia',
  'Biografi',
  'Agama',
  'Sains & Teknologi',
  'Lainnya',
];

const JENIS_COLOR = {
  'Buku Teks Pelajaran': 'bg-blue-100 text-blue-700',
  'Buku Referensi': 'bg-indigo-100 text-indigo-700',
  'Buku Fiksi': 'bg-pink-100 text-pink-700',
  'Buku Non-Fiksi': 'bg-teal-100 text-teal-700',
  'Jurnal & Makalah': 'bg-orange-100 text-orange-700',
  'Modul Pembelajaran': 'bg-green-100 text-green-700',
  'Ensiklopedia': 'bg-yellow-100 text-yellow-700',
  'Biografi': 'bg-purple-100 text-purple-700',
  'Agama': 'bg-emerald-100 text-emerald-700',
  'Sains & Teknologi': 'bg-cyan-100 text-cyan-700',
  'Lainnya': 'bg-gray-100 text-gray-700',
};

const EMPTY_FORM = {
  judul: '', pengarang: '', penerbit: '', tahun_terbit: '', isbn: '',
  jenis_koleksi: 'Buku Teks Pelajaran', deskripsi: '',
  file_url: '', nama_file: '', ukuran_file: '', tipe_file: '',
  link_buku: '', aktif: true,
};

export default function DigitalBookLibrary() {
  const { isViewOnly } = usePageLock('digital_book_library');
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState('Semua');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  const { data: books = [], isLoading } = useQuery({
    queryKey: ['digitalBooks'],
    queryFn: () => base44.entities.DigitalBook.list('-created_date', 200),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.DigitalBook.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['digitalBooks'] });
      setShowForm(false);
      setForm(EMPTY_FORM);
      toast.success('Buku digital berhasil ditambahkan');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.DigitalBook.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['digitalBooks'] });
      toast.success('Buku digital dihapus');
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, aktif }) => base44.entities.DigitalBook.update(id, { aktif }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['digitalBooks'] }),
  });

  const downloadCountMutation = useMutation({
    mutationFn: ({ id, count }) => base44.entities.DigitalBook.update(id, { jumlah_download: count }),
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setUploadProgress('Mengupload file...');
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    const ext = file.name.split('.').pop().toLowerCase();
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(prev => ({
      ...prev,
      file_url,
      nama_file: file.name,
      ukuran_file: `${sizeMB} MB`,
      tipe_file: ext,
    }));
    setUploading(false);
    setUploadProgress('');
    toast.success('File berhasil diupload');
  };

  const handleDownload = (book) => {
    window.open(book.file_url, '_blank');
    downloadCountMutation.mutate({ id: book.id, count: (book.jumlah_download || 0) + 1 });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.judul) return toast.error('Judul wajib diisi');
    if (!form.pengarang) return toast.error('Pengarang wajib diisi');
    if (!form.file_url && !form.link_buku) return toast.error('Upload file atau masukkan link buku');
    createMutation.mutate(form);
  };

  const handleOpenBook = (book) => {
    const url = book.file_url || book.link_buku;
    if (!url) return;
    window.open(url, '_blank');
    downloadCountMutation.mutate({ id: book.id, count: (book.jumlah_download || 0) + 1 });
  };

  const filtered = books.filter(b => {
    const matchSearch = b.judul?.toLowerCase().includes(search.toLowerCase()) ||
      b.pengarang?.toLowerCase().includes(search.toLowerCase());
    const matchJenis = filterJenis === 'Semua' || b.jenis_koleksi === filterJenis;
    return matchSearch && matchJenis;
  });

  // Group by jenis_koleksi
  const grouped = JENIS_KOLEKSI.reduce((acc, jenis) => {
    const items = filtered.filter(b => b.jenis_koleksi === jenis);
    if (items.length > 0) acc[jenis] = items;
    return acc;
  }, {});
  if (filtered.some(b => !JENIS_KOLEKSI.includes(b.jenis_koleksi))) {
    grouped['Lainnya'] = (grouped['Lainnya'] || []).concat(filtered.filter(b => !JENIS_KOLEKSI.includes(b.jenis_koleksi)));
  }

  const displayList = filterJenis !== 'Semua' ? { [filterJenis]: filtered } : grouped;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Buku Digital</h1>
          <p className="text-gray-500 text-sm mt-1">Koleksi buku digital yang dapat diunduh</p>
        </div>
        {!isViewOnly && (
          <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" /> Tambah Buku Digital
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardContent className="p-4">
            <p className="text-blue-100 text-xs">Total Buku</p>
            <p className="text-2xl font-bold">{books.length}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-green-500 to-green-600 text-white">
          <CardContent className="p-4">
            <p className="text-green-100 text-xs">Aktif</p>
            <p className="text-2xl font-bold">{books.filter(b => b.aktif).length}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <CardContent className="p-4">
            <p className="text-purple-100 text-xs">Jenis Koleksi</p>
            <p className="text-2xl font-bold">{new Set(books.map(b => b.jenis_koleksi)).size}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <CardContent className="p-4">
            <p className="text-orange-100 text-xs">Total Download</p>
            <p className="text-2xl font-bold">{books.reduce((s, b) => s + (b.jumlah_download || 0), 0)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <Input placeholder="Cari judul / pengarang..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={filterJenis} onValueChange={setFilterJenis}>
            <SelectTrigger className="md:w-56">
              <SelectValue placeholder="Semua Jenis" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua">Semua Jenis Koleksi</SelectItem>
              {JENIS_KOLEKSI.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Books grouped by jenis */}
      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Memuat data...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Belum ada buku digital</p>
        </div>
      ) : (
        Object.entries(displayList).map(([jenis, items]) => items.length > 0 && (
          <div key={jenis}>
            <div className="flex items-center gap-2 mb-3">
              <Badge className={`${JENIS_COLOR[jenis] || 'bg-gray-100 text-gray-700'} border-0 text-sm px-3 py-1`}>{jenis}</Badge>
              <span className="text-gray-400 text-sm">({items.length} buku)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
              {items.map(book => (
                <Card key={book.id} className={`border shadow-sm hover:shadow-md transition-shadow ${!book.aktif ? 'opacity-60' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      {!isViewOnly && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => toggleActiveMutation.mutate({ id: book.id, aktif: !book.aktif })}
                            className={`p-1 rounded transition-colors ${book.aktif ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-50'}`}
                            title={book.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                          >
                            {book.aktif ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => deleteMutation.mutate(book.id)}
                            className="p-1 rounded text-red-400 hover:bg-red-50 transition-colors"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                    <h3 className="font-bold text-gray-800 text-sm mb-1 line-clamp-2">{book.judul}</h3>
                    <p className="text-gray-500 text-xs mb-1">{book.pengarang}</p>
                    {book.penerbit && <p className="text-gray-400 text-xs mb-2">{book.penerbit} {book.tahun_terbit && `· ${book.tahun_terbit}`}</p>}
                    {book.deskripsi && <p className="text-gray-500 text-xs mb-3 line-clamp-2">{book.deskripsi}</p>}
                    <div className="flex items-center justify-between mt-auto pt-2 border-t">
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Download className="w-3 h-3" />
                        <span>{book.jumlah_download || 0}x</span>
                        {book.ukuran_file && <span>· {book.ukuran_file}</span>}
                      </div>
                      <div className="flex gap-1">
                       {book.file_url && (
                         <>
                           <Button
                             size="sm"
                             variant="outline"
                             className="h-7 text-xs border-green-300 text-green-600 hover:bg-green-50"
                             onClick={() => handleOpenBook(book)}
                             disabled={!book.aktif}
                             title="Baca buku"
                           >
                             <Eye className="w-3 h-3 mr-1" /> Baca
                           </Button>
                           <Button
                             size="sm"
                             className="h-7 text-xs bg-blue-600 hover:bg-blue-700"
                             onClick={() => handleDownload(book)}
                             disabled={!book.aktif}
                             title="Unduh file"
                           >
                             <Download className="w-3 h-3 mr-1" /> Unduh
                           </Button>
                         </>
                       )}
                       {book.link_buku && (
                         <Button
                           size="sm"
                           variant="outline"
                           className="h-7 text-xs border-blue-300 text-blue-600 hover:bg-blue-50"
                           onClick={() => handleOpenBook(book)}
                           disabled={!book.aktif}
                           title="Buka link buku"
                         >
                           <ExternalLink className="w-3 h-3 mr-1" /> Buka
                         </Button>
                       )}
                       {!book.file_url && !book.link_buku && (
                         <span className="text-xs text-gray-400">Tidak tersedia</span>
                       )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Tambah Buku Digital</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Judul Buku *</label>
              <Input value={form.judul} onChange={e => setForm({...form, judul: e.target.value})} placeholder="Judul buku" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Pengarang *</label>
                <Input value={form.pengarang} onChange={e => setForm({...form, pengarang: e.target.value})} placeholder="Nama pengarang" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Penerbit</label>
                <Input value={form.penerbit} onChange={e => setForm({...form, penerbit: e.target.value})} placeholder="Nama penerbit" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Tahun Terbit</label>
                <Input value={form.tahun_terbit} onChange={e => setForm({...form, tahun_terbit: e.target.value})} placeholder="2024" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">ISBN</label>
                <Input value={form.isbn} onChange={e => setForm({...form, isbn: e.target.value})} placeholder="ISBN" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Jenis Koleksi *</label>
              <Select value={form.jenis_koleksi} onValueChange={v => setForm({...form, jenis_koleksi: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {JENIS_KOLEKSI.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Deskripsi / Sinopsis</label>
              <textarea
                value={form.deskripsi}
                onChange={e => setForm({...form, deskripsi: e.target.value})}
                placeholder="Deskripsi singkat buku..."
                rows={3}
                className="w-full border border-input rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Upload File Buku</label>
              {form.file_url ? (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <FileText className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-green-800 truncate">{form.nama_file}</p>
                    <p className="text-xs text-green-600">{form.ukuran_file} · {form.tipe_file?.toUpperCase()}</p>
                  </div>
                  <button type="button" onClick={() => setForm({...form, file_url: '', nama_file: '', ukuran_file: '', tipe_file: ''})} className="text-red-400 hover:text-red-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center gap-2 p-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                  <Upload className="w-6 h-6 text-gray-400" />
                  <span className="text-sm text-gray-500">{uploading ? uploadProgress : 'Klik untuk upload file (PDF, EPUB, dll)'}</span>
                  <input type="file" className="hidden" accept=".pdf,.epub,.doc,.docx" onChange={handleFileUpload} disabled={uploading} />
                </label>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block flex items-center gap-1">
                <Link className="w-3.5 h-3.5" /> Link Buku (opsional)
              </label>
              <Input
                value={form.link_buku}
                onChange={e => setForm({...form, link_buku: e.target.value})}
                placeholder="https://drive.google.com/... atau link buku lainnya"
                type="url"
              />
              <p className="text-xs text-gray-400 mt-1">Masukkan link eksternal jika tidak upload file (Google Drive, Scribd, dll)</p>
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setShowForm(false)}>Batal</Button>
              <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700" disabled={createMutation.isPending || uploading}>
                {createMutation.isPending ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}