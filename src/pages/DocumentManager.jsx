import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Folder, FolderOpen, FileText, File, Upload, Download, Trash2,
  Plus, ChevronRight, Home, Search, MoreVertical, Edit, X, Link, ExternalLink,
  ArrowUpDown
} from 'lucide-react';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';

const COLOR_MAP = {
  blue: { bg: 'bg-blue-100', text: 'text-blue-600', icon: 'text-blue-500' },
  green: { bg: 'bg-green-100', text: 'text-green-600', icon: 'text-green-500' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-600', icon: 'text-purple-500' },
  orange: { bg: 'bg-orange-100', text: 'text-orange-600', icon: 'text-orange-500' },
  red: { bg: 'bg-red-100', text: 'text-red-600', icon: 'text-red-500' },
  teal: { bg: 'bg-teal-100', text: 'text-teal-600', icon: 'text-teal-500' },
  pink: { bg: 'bg-pink-100', text: 'text-pink-600', icon: 'text-pink-500' },
  amber: { bg: 'bg-amber-100', text: 'text-amber-600', icon: 'text-amber-500' },
};

const COLOR_OPTIONS = [
  { value: 'blue', label: 'Biru' },
  { value: 'green', label: 'Hijau' },
  { value: 'purple', label: 'Ungu' },
  { value: 'orange', label: 'Oranye' },
  { value: 'red', label: 'Merah' },
  { value: 'teal', label: 'Teal' },
  { value: 'pink', label: 'Pink' },
  { value: 'amber', label: 'Kuning' },
];

const getFileIcon = (ext) => {
  const e = (ext || '').toLowerCase();
  if (['pdf'].includes(e)) return '📄';
  if (['doc', 'docx'].includes(e)) return '📝';
  if (['xls', 'xlsx'].includes(e)) return '📊';
  if (['ppt', 'pptx'].includes(e)) return '📋';
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(e)) return '🖼️';
  if (['mp4', 'avi', 'mov'].includes(e)) return '🎬';
  if (['mp3', 'wav'].includes(e)) return '🎵';
  if (['zip', 'rar', '7z'].includes(e)) return '🗜️';
  return '📁';
};

const formatSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

export default function DocumentManager() {
  const { isViewOnly, canCreate, canEdit, canDelete } = usePageLock('document_manager');
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);

  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [breadcrumb, setBreadcrumb] = useState([]);
  const [search, setSearch] = useState('');
  const [showFolderDialog, setShowFolderDialog] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [editFolder, setEditFolder] = useState(null);
  const [folderForm, setFolderForm] = useState({ nama_folder: '', deskripsi: '', warna: 'blue' });
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadForm, setUploadForm] = useState({ nama_file: '', deskripsi: '', link_url: '' });
  const [isUploading, setIsUploading] = useState(false);
  const [contextMenu, setContextMenu] = useState(null); // { type, id, x, y }

  const { data: allFolders = [] } = useQuery({
    queryKey: ['documentFolders'],
    queryFn: () => base44.entities.DocumentFolder.list(),
  });

  const { data: allFiles = [] } = useQuery({
    queryKey: ['documentFiles'],
    queryFn: () => base44.entities.DocumentFile.list(),
  });

  // Filter berdasarkan folder aktif dan search
  const folders = allFolders.filter(f =>
    (currentFolderId ? f.parent_id === currentFolderId : !f.parent_id) &&
    f.nama_folder?.toLowerCase().includes(search.toLowerCase())
  );

  const files = allFiles.filter(f =>
    f.folder_id === currentFolderId &&
    f.nama_file?.toLowerCase().includes(search.toLowerCase())
  );

  // Mutations folder
  const createFolderMutation = useMutation({
    mutationFn: (data) => base44.entities.DocumentFolder.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['documentFolders'] }); toast.success('Folder berhasil dibuat'); handleCloseFolderDialog(); },
  });

  const updateFolderMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.DocumentFolder.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['documentFolders'] }); toast.success('Folder diperbarui'); handleCloseFolderDialog(); },
  });

  const deleteFolderMutation = useMutation({
    mutationFn: (id) => base44.entities.DocumentFolder.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['documentFolders'] }); toast.success('Folder dihapus'); },
  });

  // Mutations file
  const deleteFileMutation = useMutation({
    mutationFn: (id) => base44.entities.DocumentFile.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['documentFiles'] }); toast.success('File dihapus'); },
  });

  const handleCloseFolderDialog = () => {
    setShowFolderDialog(false);
    setEditFolder(null);
    setFolderForm({ nama_folder: '', deskripsi: '', warna: 'blue' });
  };

  const openFolderDialog = (folder = null) => {
    if (folder) {
      setEditFolder(folder);
      setFolderForm({ nama_folder: folder.nama_folder, deskripsi: folder.deskripsi || '', warna: folder.warna || 'blue' });
    } else {
      setEditFolder(null);
      setFolderForm({ nama_folder: '', deskripsi: '', warna: 'blue' });
    }
    setShowFolderDialog(true);
    setContextMenu(null);
  };

  const handleFolderSubmit = (e) => {
    e.preventDefault();
    if (editFolder) {
      updateFolderMutation.mutate({ id: editFolder.id, data: folderForm });
    } else {
      createFolderMutation.mutate({ ...folderForm, parent_id: currentFolderId || null });
    }
  };

  const navigateToFolder = (folder) => {
    setBreadcrumb(prev => [...prev, { id: folder.id, name: folder.nama_folder }]);
    setCurrentFolderId(folder.id);
    setSearch('');
  };

  const navigateToBreadcrumb = (idx) => {
    if (idx === -1) {
      setBreadcrumb([]);
      setCurrentFolderId(null);
    } else {
      const crumb = breadcrumb[idx];
      setBreadcrumb(breadcrumb.slice(0, idx + 1));
      setCurrentFolderId(crumb.id);
    }
    setSearch('');
  };

  const handleUploadFile = async () => {
    if (!uploadForm.nama_file) { toast.error('Isi nama file'); return; }
    if (!uploadFile && !uploadForm.link_url) { toast.error('Pilih file atau isi link dokumen'); return; }
    setIsUploading(true);
    let file_url = uploadForm.link_url || '';
    let nama_asli = '';
    let tipe_file = 'link';
    let ukuran_file = '';
    if (uploadFile) {
      const result = await base44.integrations.Core.UploadFile({ file: uploadFile });
      file_url = result.file_url;
      nama_asli = uploadFile.name;
      tipe_file = uploadFile.name.split('.').pop();
      ukuran_file = formatSize(uploadFile.size);
    }
    await base44.entities.DocumentFile.create({
      nama_file: uploadForm.nama_file,
      deskripsi: uploadForm.deskripsi,
      folder_id: currentFolderId || null,
      file_url,
      link_url: uploadForm.link_url || '',
      nama_asli,
      tipe_file,
      ukuran_file,
    });
    queryClient.invalidateQueries({ queryKey: ['documentFiles'] });
    toast.success(uploadFile ? 'File berhasil diupload' : 'Link berhasil disimpan');
    setIsUploading(false);
    setShowUploadDialog(false);
    setUploadFile(null);
    setUploadForm({ nama_file: '', deskripsi: '', link_url: '' });
  };

  const handleDownload = (file) => {
    const url = file.link_url || file.file_url;
    const a = document.createElement('a');
    a.href = url;
    a.download = file.nama_asli || file.nama_file;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
  };

  return (
    <div className="p-4 lg:p-6" onClick={() => setContextMenu(null)}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Berkas & Dokumen</h1>
          <p className="text-gray-500 mt-1">Kelola dokumen dan berkas sekolah</p>
        </div>
        {!isViewOnly && (
          <div className="flex gap-2">
            <Button onClick={() => openFolderDialog()} className="bg-blue-600 hover:bg-blue-700 gap-2" disabled={!canCreate}>
              <Plus className="w-4 h-4" /> Buat Folder
            </Button>
            <Button onClick={() => setShowUploadDialog(true)} className="bg-green-600 hover:bg-green-700 gap-2" disabled={!canCreate}>
              <Upload className="w-4 h-4" /> Upload
            </Button>
          </div>
        )}
      </div>

      {/* Breadcrumb */}
      <div className="flex items-center gap-1 text-sm mb-4 flex-wrap">
        <button onClick={() => navigateToBreadcrumb(-1)} className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium">
          <Home className="w-4 h-4" /> Beranda
        </button>
        {breadcrumb.map((crumb, idx) => (
          <React.Fragment key={crumb.id}>
            <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <button
              onClick={() => navigateToBreadcrumb(idx)}
              className={idx === breadcrumb.length - 1 ? 'text-gray-700 font-semibold' : 'text-blue-600 hover:text-blue-800'}
            >
              {crumb.name}
            </button>
          </React.Fragment>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Cari folder atau file..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Content — Tabel Daftar */}
      {folders.length === 0 && files.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <FolderOpen className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="font-medium text-lg">Folder ini kosong</p>
          <p className="text-sm mt-1">Buat folder baru atau upload dokumen untuk memulai</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
          {/* Table Header */}
          <div className="grid grid-cols-[minmax(0,1fr)_120px_100px_140px_100px] gap-3 px-5 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide min-w-[640px]">
            <div className="flex items-center gap-1">
              Nama
              <ArrowUpDown className="w-3 h-3" />
            </div>
            <div>Jenis</div>
            <div>Ukuran</div>
            <div>Tanggal</div>
            <div className="text-right">Aksi</div>
          </div>

          {/* Folders */}
          {folders.map(folder => {
            const c = COLOR_MAP[folder.warna || 'blue'];
            const dateStr = folder.created_date ? new Date(folder.created_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
            return (
              <div
                key={folder.id}
                className="grid grid-cols-[minmax(0,1fr)_120px_100px_140px_100px] gap-3 px-5 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors items-center cursor-pointer group min-w-[640px]"
                onClick={() => navigateToFolder(folder)}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-9 h-9 rounded-lg ${c.bg} flex items-center justify-center flex-shrink-0`}>
                    <Folder className={`w-5 h-5 ${c.icon}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{folder.nama_folder}</p>
                    {folder.deskripsi && <p className="text-xs text-gray-400 truncate">{folder.deskripsi}</p>}
                  </div>
                </div>
                <div className="text-xs text-gray-500">Folder</div>
                <div className="text-xs text-gray-400">—</div>
                <div className="text-xs text-gray-500">{dateStr}</div>
                <div className="flex items-center justify-end gap-1">
                  {!isViewOnly && (
                    <button
                      onClick={(e) => { e.stopPropagation(); setContextMenu({ type: 'folder', id: folder.id, folder, x: e.clientX, y: e.clientY }); }}
                      className="w-7 h-7 rounded-lg hover:bg-gray-200 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-500" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Files */}
          {files.map(file => {
            const dateStr = file.created_date ? new Date(file.created_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
            const fileType = file.link_url ? 'Link' : (file.tipe_file ? `.${file.tipe_file.toUpperCase()}` : 'File');
            return (
              <div
                key={file.id}
                className="grid grid-cols-[minmax(0,1fr)_120px_100px_140px_100px] gap-3 px-5 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors items-center group min-w-[640px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xl flex-shrink-0">{getFileIcon(file.tipe_file)}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{file.nama_file}</p>
                    {file.link_url && (
                      <p className="text-xs text-blue-500 truncate flex items-center gap-1">
                        <Link className="w-3 h-3 flex-shrink-0" />{file.link_url}
                      </p>
                    )}
                    {file.deskripsi && <p className="text-xs text-gray-400 truncate">{file.deskripsi}</p>}
                  </div>
                </div>
                <div className="text-xs text-gray-500">{fileType}</div>
                <div className="text-xs text-gray-500">{file.ukuran_file || '—'}</div>
                <div className="text-xs text-gray-500">{dateStr}</div>
                <div className="flex items-center justify-end gap-1">
                  {file.link_url ? (
                    <Button size="sm" variant="ghost" onClick={() => window.open(file.link_url, '_blank')} title="Buka Link" className="h-7 w-7 p-0">
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => handleDownload(file)} title="Download" className="h-7 w-7 p-0">
                      <Download className="w-4 h-4" />
                    </Button>
                  )}
                  {!isViewOnly && canDelete && (
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                      onClick={() => deleteFileMutation.mutate(file.id)} title="Hapus">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-white rounded-xl shadow-xl border border-gray-100 py-1 min-w-[140px]"
          style={{ top: Math.min(contextMenu.y, window.innerHeight - 120), left: Math.min(contextMenu.x, window.innerWidth - 160) }}
          onClick={e => e.stopPropagation()}
        >
          <button
            className="w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 text-gray-700"
            onClick={() => openFolderDialog(contextMenu.folder)}
          >
            <Edit className="w-4 h-4" /> Edit Folder
          </button>
          <button
            className="w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-red-50 text-red-600"
            onClick={() => { deleteFolderMutation.mutate(contextMenu.id); setContextMenu(null); }}
          >
            <Trash2 className="w-4 h-4" /> Hapus Folder
          </button>
        </div>
      )}

      {/* Folder Dialog */}
      <Dialog open={showFolderDialog} onOpenChange={handleCloseFolderDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editFolder ? 'Edit Folder' : 'Buat Folder Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleFolderSubmit} className="space-y-4 mt-2">
            <div>
              <Label>Nama Folder *</Label>
              <Input
                value={folderForm.nama_folder}
                onChange={e => setFolderForm(p => ({ ...p, nama_folder: e.target.value }))}
                placeholder="Nama folder..."
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Input
                value={folderForm.deskripsi}
                onChange={e => setFolderForm(p => ({ ...p, deskripsi: e.target.value }))}
                placeholder="Keterangan singkat (opsional)..."
                className="mt-1"
              />
            </div>
            <div>
              <Label>Warna Folder</Label>
              <div className="flex gap-2 mt-2 flex-wrap">
                {COLOR_OPTIONS.map(c => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setFolderForm(p => ({ ...p, warna: c.value }))}
                    className={`w-8 h-8 rounded-full ${COLOR_MAP[c.value].bg} border-2 transition-all ${folderForm.warna === c.value ? 'border-gray-800 scale-110' : 'border-transparent'}`}
                    title={c.label}
                  />
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={handleCloseFolderDialog}>Batal</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editFolder ? 'Simpan' : 'Buat Folder'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Upload Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Dokumen</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label>Link Dokumen <span className="text-gray-400 font-normal">(Google Drive, YouTube, dll)</span></Label>
              <div className="relative mt-1">
                <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  className="pl-9"
                  placeholder="https://drive.google.com/... (opsional jika tidak upload file)"
                  value={uploadForm.link_url}
                  onChange={e => setUploadForm(p => ({ ...p, link_url: e.target.value }))}
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400 font-medium">ATAU UPLOAD FILE</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>
            <div>
              <Label>Pilih File</Label>
              <div
                className="mt-1 border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                {uploadFile ? (
                  <div>
                    <p className="text-sm font-medium text-blue-600">{uploadFile.name}</p>
                    <p className="text-xs text-gray-400">{formatSize(uploadFile.size)}</p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Klik untuk pilih file (Word, Excel, PDF, gambar, dll)</p>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept="*/*"
                  onChange={e => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setUploadFile(f);
                      if (!uploadForm.nama_file) setUploadForm(p => ({ ...p, nama_file: f.name.replace(/\.[^/.]+$/, '') }));
                    }
                  }}
                />
              </div>
            </div>
            <div>
              <Label>Nama File *</Label>
              <Input
                className="mt-1"
                placeholder="Nama dokumen..."
                value={uploadForm.nama_file}
                onChange={e => setUploadForm(p => ({ ...p, nama_file: e.target.value }))}
              />
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Input
                className="mt-1"
                placeholder="Keterangan singkat (opsional)..."
                value={uploadForm.deskripsi}
                onChange={e => setUploadForm(p => ({ ...p, deskripsi: e.target.value }))}
              />
            </div>
            {currentFolderId && (
              <p className="text-xs text-blue-600 bg-blue-50 rounded-lg px-3 py-2">
                📁 File akan disimpan di folder: <strong>{breadcrumb[breadcrumb.length - 1]?.name}</strong>
              </p>
            )}
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => { setShowUploadDialog(false); setUploadFile(null); setUploadForm({ nama_file: '', deskripsi: '', link_url: '' }); }}>Batal</Button>
              <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={handleUploadFile} disabled={isUploading}>
                {isUploading ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Mengupload...</span>
                ) : (
                  <><Upload className="w-4 h-4 mr-2" />Upload</>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}