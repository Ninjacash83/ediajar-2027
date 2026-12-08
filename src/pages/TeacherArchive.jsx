import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Archive, FileText, Database, HelpCircle, Sparkles, Eye, Upload, Download, Trash2, FolderOpen, File } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function TeacherArchive() {
  const { validGuruId, shouldFilterByGuru } = useTeacherIdentity();
  const { teacherWord } = useSchoolTerminology();
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [viewType, setViewType] = useState('');
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [uploadForm, setUploadForm] = useState({ nama_file: '', deskripsi: '', kategori: 'Lainnya' });
  const [uploadFile, setUploadFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: rppListRaw = [], isLoading: rppLoading } = useQuery({
    queryKey: ['rpp'],
    queryFn: () => base44.entities.RPP.list('-created_date')
  });

  const { data: questionListRaw = [], isLoading: questionLoading } = useQuery({
    queryKey: ['questions'],
    queryFn: () => base44.entities.QuestionBank.list('-created_date')
  });

  const { data: quizListRaw = [], isLoading: quizLoading } = useQuery({
    queryKey: ['quiz'],
    queryFn: () => base44.entities.InteractiveQuiz.list('-created_date')
  });

  const { data: iceBreakingListRaw = [], isLoading: iceBreakingLoading } = useQuery({
    queryKey: ['icebreaking'],
    queryFn: () => base44.entities.IceBreaking.list('-created_date')
  });

  const rppList = shouldFilterByGuru
    ? rppListRaw.filter(r => r.guru_id === validGuruId)
    : rppListRaw;

  const questionList = shouldFilterByGuru
    ? questionListRaw.filter(r => r.guru_id === validGuruId)
    : questionListRaw;

  const quizList = shouldFilterByGuru
    ? quizListRaw.filter(r => r.guru_id === validGuruId)
    : quizListRaw;

  const iceBreakingList = shouldFilterByGuru
    ? iceBreakingListRaw.filter(r => r.guru_id === validGuruId)
    : iceBreakingListRaw;

  const { data: archiveFilesRaw = [], isLoading: archiveFilesLoading } = useQuery({
    queryKey: ['teacherArchiveFiles'],
    queryFn: () => base44.entities.TeacherArchiveFile.list('-created_date')
  });

  const archiveFiles = shouldFilterByGuru
    ? archiveFilesRaw.filter(f => f.guru_id === validGuruId)
    : archiveFilesRaw;

  const deleteFileMutation = useMutation({
    mutationFn: (id) => base44.entities.TeacherArchiveFile.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacherArchiveFiles'] });
      toast.success('File berhasil dihapus');
    }
  });

  const rppColumns = [
    { header: 'Judul', accessor: 'judul' },
    { header: 'Mata Pelajaran', accessor: 'mata_pelajaran_nama' },
    { header: 'Kelas', accessor: 'kelas_nama' },
    { header: 'Fase', accessor: 'fase' },
    { header: 'Sumber', accessor: (row) => row.generated_by_ai ? '🤖 AI' : '✍️ Manual' }
  ];

  const questionColumns = [
    { header: 'Topik', accessor: 'topik_materi' },
    { header: 'Mata Pelajaran', accessor: 'mata_pelajaran_nama' },
    { header: 'Bentuk Soal', accessor: 'bentuk_soal' },
    { header: 'Tingkat', accessor: 'tingkat_kesulitan' },
    { header: 'Sumber', accessor: (row) => row.generated_by_ai ? '🤖 AI' : '✍️ Manual' }
  ];

  const quizColumns = [
    { header: 'Topik', accessor: 'topik_materi' },
    { header: 'Mata Pelajaran', accessor: 'mata_pelajaran_nama' },
    { header: 'Jenis', accessor: 'jenis_kuis' },
    { header: 'Durasi', accessor: (row) => `${row.durasi_menit || 0} menit` },
    { header: 'Sumber', accessor: (row) => row.generated_by_ai ? '🤖 AI' : '✍️ Manual' }
  ];

  const iceBreakingColumns = [
    { header: 'Judul', accessor: 'judul' },
    { header: 'Kategori', accessor: 'kategori' },
    { header: 'Durasi', accessor: (row) => `${row.durasi_menit || 0} menit` },
    { header: 'Peserta', accessor: 'jumlah_peserta' },
    { header: 'Sumber', accessor: (row) => row.generated_by_ai ? '🤖 AI' : '✍️ Manual' }
  ];

  const getFileIcon = (tipe) => {
    const ext = (tipe || '').toLowerCase();
    if (['pdf'].includes(ext)) return '📄';
    if (['doc', 'docx'].includes(ext)) return '📝';
    if (['xls', 'xlsx'].includes(ext)) return '📊';
    if (['ppt', 'pptx'].includes(ext)) return '📋';
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return '🖼️';
    if (['mp4', 'avi', 'mov'].includes(ext)) return '🎬';
    if (['mp3', 'wav'].includes(ext)) return '🎵';
    if (['zip', 'rar', '7z'].includes(ext)) return '🗜️';
    return '📁';
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '-';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleUploadFile = async () => {
    if (!uploadFile) { toast.error('Pilih file terlebih dahulu'); return; }
    if (!uploadForm.nama_file) { toast.error('Isi nama file terlebih dahulu'); return; }
    setIsUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: uploadFile });
      const ext = uploadFile.name.split('.').pop();
      let guruIdToSave = validGuruId;
      if (!guruIdToSave) {
        try {
          const s = localStorage.getItem('app_identity');
          const identity = s ? JSON.parse(s) : null;
          if (identity?.type === 'Guru' && identity?.id && identity.id !== 'admin_backdoor') guruIdToSave = identity.id;
        } catch {}
      }
      await base44.entities.TeacherArchiveFile.create({
        nama_file: uploadForm.nama_file,
        deskripsi: uploadForm.deskripsi,
        kategori: uploadForm.kategori,
        file_url,
        nama_asli: uploadFile.name,
        ukuran_file: formatFileSize(uploadFile.size),
        tipe_file: ext,
        guru_id: guruIdToSave,
      });
      queryClient.invalidateQueries({ queryKey: ['teacherArchiveFiles'] });
      toast.success('File berhasil diupload');
      setShowUploadDialog(false);
      setUploadForm({ nama_file: '', deskripsi: '', kategori: 'Lainnya' });
      setUploadFile(null);
    } catch (err) {
      toast.error('Gagal upload file');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = (file) => {
    const a = document.createElement('a');
    a.href = file.file_url;
    a.download = file.nama_asli || file.nama_file;
    a.target = '_blank';
    a.click();
  };

  const handleView = (item, type) => {
    setSelectedItem(item);
    setViewType(type);
    setShowViewDialog(true);
  };

  const renderViewContent = () => {
    if (!selectedItem) return null;

    switch (viewType) {
      case 'rpp':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-500">Mata Pelajaran</Label>
                <p className="font-medium">{selectedItem.mata_pelajaran_nama}</p>
              </div>
              <div>
                <Label className="text-gray-500">Kelas</Label>
                <p className="font-medium">{selectedItem.kelas_nama}</p>
              </div>
              <div>
                <Label className="text-gray-500">Fase</Label>
                <p className="font-medium">{selectedItem.fase}</p>
              </div>
              <div>
                <Label className="text-gray-500">Alokasi Waktu</Label>
                <p className="font-medium">{selectedItem.alokasi_waktu || '-'}</p>
              </div>
            </div>
            <div>
              <Label className="text-gray-500">Capaian Pembelajaran</Label>
              <p className="whitespace-pre-wrap mt-1">{selectedItem.capaian_pembelajaran || '-'}</p>
            </div>
            <div>
              <Label className="text-gray-500">Tujuan Pembelajaran</Label>
              <p className="whitespace-pre-wrap mt-1">{selectedItem.tujuan_pembelajaran || '-'}</p>
            </div>
            <div>
              <Label className="text-gray-500">Kegiatan Pembelajaran</Label>
              <p className="whitespace-pre-wrap mt-1">{selectedItem.kegiatan_pembelajaran || '-'}</p>
            </div>
          </div>
        );

      case 'question':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-500">Mata Pelajaran</Label>
                <p className="font-medium">{selectedItem.mata_pelajaran_nama}</p>
              </div>
              <div>
                <Label className="text-gray-500">Bentuk Soal</Label>
                <p className="font-medium">{selectedItem.bentuk_soal}</p>
              </div>
            </div>
            <div>
              <Label className="text-gray-500">Konten Soal</Label>
              <div className="mt-2 p-4 bg-gray-50 rounded-lg whitespace-pre-wrap">
                {selectedItem.konten_soal}
              </div>
            </div>
          </div>
        );

      case 'quiz':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-500">Mata Pelajaran</Label>
                <p className="font-medium">{selectedItem.mata_pelajaran_nama}</p>
              </div>
              <div>
                <Label className="text-gray-500">Kelas</Label>
                <p className="font-medium">{selectedItem.kelas_nama}</p>
              </div>
              <div>
                <Label className="text-gray-500">Jenis Kuis</Label>
                <p className="font-medium">{selectedItem.jenis_kuis}</p>
              </div>
              <div>
                <Label className="text-gray-500">Durasi</Label>
                <p className="font-medium">{selectedItem.durasi_menit} menit</p>
              </div>
            </div>
            <div>
              <Label className="text-gray-500">Konten Kuis</Label>
              <div className="mt-2 p-4 bg-gray-50 rounded-lg whitespace-pre-wrap">
                {selectedItem.konten_kuis}
              </div>
            </div>
          </div>
        );

      case 'icebreaking':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-500">Kategori</Label>
                <p className="font-medium">{selectedItem.kategori}</p>
              </div>
              <div>
                <Label className="text-gray-500">Durasi</Label>
                <p className="font-medium">{selectedItem.durasi_menit} menit</p>
              </div>
            </div>
            <div>
              <Label className="text-gray-500">Tujuan</Label>
              <p className="whitespace-pre-wrap mt-1">{selectedItem.tujuan || '-'}</p>
            </div>
            <div>
              <Label className="text-gray-500">Cara Bermain</Label>
              <p className="whitespace-pre-wrap mt-1">{selectedItem.cara_bermain}</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const totalItems = rppList.length + questionList.length + quizList.length + iceBreakingList.length + archiveFiles.length;
  const aiGenerated = [
    ...rppList.filter(r => r.generated_by_ai),
    ...questionList.filter(q => q.generated_by_ai),
    ...quizList.filter(q => q.generated_by_ai),
    ...iceBreakingList.filter(i => i.generated_by_ai)
  ].length;

  return (
    <div className="space-y-6">
      <PageHeader 
        title={`Arsip ${teacherWord} Pintar`}
        description="Koleksi lengkap semua konten yang telah dibuat"
      />

      <div className="flex justify-end mb-2">
        <Button onClick={() => setShowUploadDialog(true)} className="bg-blue-600 hover:bg-blue-700">
          <Upload className="w-4 h-4 mr-2" />
          Upload File
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-500">Total Konten</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{totalItems}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-500">RPP/Modul Ajar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{rppList.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-500">Bank Soal & Kuis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">{questionList.length + quizList.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-500">Generated AI</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">{aiGenerated}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-500">File Diupload</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-teal-600">{archiveFiles.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="rpp" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="rpp">
            <FileText className="w-4 h-4 mr-2" />
            RPP ({rppList.length})
          </TabsTrigger>
          <TabsTrigger value="questions">
            <Database className="w-4 h-4 mr-2" />
            Bank Soal ({questionList.length})
          </TabsTrigger>
          <TabsTrigger value="quiz">
            <HelpCircle className="w-4 h-4 mr-2" />
            Kuis ({quizList.length})
          </TabsTrigger>
          <TabsTrigger value="icebreaking">
            <Sparkles className="w-4 h-4 mr-2" />
            Ice Breaking ({iceBreakingList.length})
          </TabsTrigger>
          <TabsTrigger value="files">
            <FolderOpen className="w-4 h-4 mr-2" />
            File Arsip ({archiveFiles.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rpp">
          <DataTable
            columns={rppColumns}
            data={rppList}
            isLoading={rppLoading}
            emptyMessage="Belum ada RPP"
            actions={(row) => (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleView(row, 'rpp')}
              >
                <Eye className="w-4 h-4" />
              </Button>
            )}
          />
        </TabsContent>

        <TabsContent value="questions">
          <DataTable
            columns={questionColumns}
            data={questionList}
            isLoading={questionLoading}
            emptyMessage="Belum ada bank soal"
            actions={(row) => (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleView(row, 'question')}
              >
                <Eye className="w-4 h-4" />
              </Button>
            )}
          />
        </TabsContent>

        <TabsContent value="quiz">
          <DataTable
            columns={quizColumns}
            data={quizList}
            isLoading={quizLoading}
            emptyMessage="Belum ada kuis"
            actions={(row) => (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleView(row, 'quiz')}
              >
                <Eye className="w-4 h-4" />
              </Button>
            )}
          />
        </TabsContent>

        <TabsContent value="icebreaking">
          <DataTable
            columns={iceBreakingColumns}
            data={iceBreakingList}
            isLoading={iceBreakingLoading}
            emptyMessage="Belum ada ice breaking"
            actions={(row) => (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleView(row, 'icebreaking')}
              >
                <Eye className="w-4 h-4" />
              </Button>
            )}
          />
        </TabsContent>
        <TabsContent value="files">
          <Card>
            <CardContent className="p-0">
              {archiveFilesLoading ? (
                <div className="p-8 text-center text-gray-500">Memuat...</div>
              ) : archiveFiles.length === 0 ? (
                <div className="p-12 text-center">
                  <FolderOpen className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">Belum ada file yang diupload</p>
                  <Button className="mt-4 bg-blue-600 hover:bg-blue-700" onClick={() => setShowUploadDialog(true)}>
                    <Upload className="w-4 h-4 mr-2" /> Upload File Pertama
                  </Button>
                </div>
              ) : (
                <div className="divide-y">
                  {archiveFiles.map((file) => (
                    <div key={file.id} className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50">
                      <span className="text-2xl">{getFileIcon(file.tipe_file)}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{file.nama_file}</p>
                        <p className="text-xs text-gray-500 truncate">
                          {file.nama_asli} • {file.ukuran_file || '-'} • {file.kategori} 
                          {file.created_date && ` • ${format(new Date(file.created_date), 'dd/MM/yyyy')}`}
                        </p>
                        {file.deskripsi && <p className="text-xs text-gray-400 truncate">{file.deskripsi}</p>}
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <Button size="sm" variant="outline" onClick={() => handleDownload(file)}>
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          onClick={() => deleteFileMutation.mutate(file.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Upload Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Upload File Arsip</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label>Pilih File <span className="text-red-500">*</span></Label>
              <div
                className="mt-1 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <File className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                {uploadFile ? (
                  <p className="text-sm font-medium text-blue-600">{uploadFile.name}</p>
                ) : (
                  <p className="text-sm text-gray-500">Klik untuk pilih file (Word, Excel, PDF, dll)</p>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept="*/*"
                  onChange={(e) => {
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
              <Label>Nama File <span className="text-red-500">*</span></Label>
              <Input
                className="mt-1"
                placeholder="Nama file arsip..."
                value={uploadForm.nama_file}
                onChange={(e) => setUploadForm(p => ({ ...p, nama_file: e.target.value }))}
              />
            </div>
            <div>
              <Label>Kategori</Label>
              <Select value={uploadForm.kategori} onValueChange={(v) => setUploadForm(p => ({ ...p, kategori: v }))}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['RPP', 'Bank Soal', 'Kuis', 'Materi', 'Administrasi', 'Lainnya'].map(k => (
                    <SelectItem key={k} value={k}>{k}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Input
                className="mt-1"
                placeholder="Keterangan singkat (opsional)..."
                value={uploadForm.deskripsi}
                onChange={(e) => setUploadForm(p => ({ ...p, deskripsi: e.target.value }))}
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowUploadDialog(false)}>Batal</Button>
              <Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={handleUploadFile} disabled={isUploading}>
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

      {/* View Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedItem?.judul}</DialogTitle>
          </DialogHeader>
          {renderViewContent()}
        </DialogContent>
      </Dialog>
    </div>
  );
}