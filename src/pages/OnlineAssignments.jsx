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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DataTable from '@/components/ui/DataTable';
import { FileEdit, Plus, Star, Clock, Printer, QrCode, Download, LinkIcon } from 'lucide-react';
import { toast } from 'sonner';
import QRCode from 'qrcode.react';
import { Badge } from '@/components/ui/badge';
import usePageLock from '@/components/utils/usePageLock';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function OnlineAssignments() {
  const { canCreate, canEdit, canDelete } = usePageLock('online_assignments');
  const { teacherIdentity, shouldFilterByGuru, validGuruId, isAdminGuru: isAdmin } = useTeacherIdentity();
  const { classWord } = useSchoolTerminology();
  const [showForm, setShowForm] = useState(false);
  const [showGradeForm, setShowGradeForm] = useState(false);
  const [gradingSubmission, setGradingSubmission] = useState(null);
  const [gradeData, setGradeData] = useState({ nilai: '', feedback: '' });
  const [showQRCode, setShowQRCode] = useState(false);
  const qrRef = useRef();
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    mata_pelajaran_id: '',
    kelas_id: '',
    guru_id: '',
    judul: '',
    deskripsi: '',
    tipe_tugas: 'Upload File',
    file_soal_url: '',
    tanggal_dibuat: new Date().toISOString().split('T')[0],
    tanggal_deadline: '',
    jam_deadline: '23:59',
    nilai_maksimal: 100,
    status: 'Draft',
    allow_late_submission: false
  });



  const queryClient = useQueryClient();

  const { data: assignments = [], isLoading } = useQuery({
    queryKey: ['assignments'],
    queryFn: () => base44.entities.Assignment.list('-created_date')
  });

  const { data: submissions = [] } = useQuery({
    queryKey: ['assignmentSubmissions'],
    queryFn: () => base44.entities.AssignmentSubmission.list('-created_date')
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

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Assignment.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Tugas berhasil ditambahkan');
      handleCloseForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Assignment.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Tugas berhasil diperbarui');
      handleCloseForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Assignment.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Tugas berhasil dihapus');
    }
  });

  const gradeMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.AssignmentSubmission.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignmentSubmissions'] });
      toast.success('Nilai berhasil disimpan');
      setShowGradeForm(false);
      setGradingSubmission(null);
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

  const handleOpenGradeForm = (submission) => {
    setGradingSubmission(submission);
    setGradeData({ nilai: submission.nilai || '', feedback: submission.feedback || '' });
    setShowGradeForm(true);
  };

  const handleSaveGrade = (e) => {
    e.preventDefault();
    gradeMutation.mutate({
      id: gradingSubmission.id,
      data: {
        nilai: Number(gradeData.nilai),
        feedback: gradeData.feedback,
        status: 'Dinilai',
        tanggal_dinilai: new Date().toISOString().split('T')[0],
      }
    });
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

  const confirmDelete = async () => {
    if (deleteId) {
      // Hapus semua submission terkait terlebih dahulu
      const relatedSubmissions = submissions.filter(s => s.assignment_id === deleteId);
      await Promise.all(relatedSubmissions.map(s => base44.entities.AssignmentSubmission.delete(s.id)));
      deleteMutation.mutate(deleteId);
      queryClient.invalidateQueries({ queryKey: ['assignmentSubmissions'] });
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
      guru_id: '',
      judul: '',
      deskripsi: '',
      tipe_tugas: 'Upload File',
      file_soal_url: '',
      tanggal_dibuat: new Date().toISOString().split('T')[0],
      tanggal_deadline: '',
      jam_deadline: '23:59',
      nilai_maksimal: 100,
      status: 'Draft',
      allow_late_submission: false
    });
  };

  const assignmentColumns = [
    { header: 'Judul Tugas', accessor: 'judul' },
    { 
      header: 'Mata Pelajaran',
      render: (row) => subjects.find(s => s.id === row.mata_pelajaran_id)?.nama_mapel || '-'
    },
    { 
      header: classWord,
      render: (row) => classes.find(c => c.id === row.kelas_id)?.nama_kelas || '-'
    },
    { header: 'Deadline', accessor: 'tanggal_deadline' },
    { 
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'Aktif' ? 'default' : 'secondary'}>
          {row.status}
        </Badge>
      )
    }
  ];

  const submissionColumns = [
    { 
      header: 'Tugas',
      render: (row) => assignments.find(a => a.id === row.assignment_id)?.judul || '-'
    },
    { 
      header: 'Siswa',
      render: (row) => row.siswa_nama || students.find(s => s.id === row.siswa_id)?.nama || '-'
    },
    {
      header: 'NIS',
      render: (row) => row.siswa_nis || students.find(s => s.id === row.siswa_id)?.nis || '-'
    },
    { header: 'Tgl Submit', accessor: 'tanggal_submit' },
    { header: 'Jam', accessor: 'jam_submit' },
    { 
      header: 'Status',
      render: (row) => {
        const color = row.status === 'Dinilai' ? 'default' : row.status === 'Terlambat' ? 'destructive' : 'secondary';
        return <Badge variant={color}>{row.status}</Badge>;
      }
    },
    { 
      header: 'File/Jawaban',
      render: (row) => (
        <div className="flex flex-col gap-1 text-xs">
          {(row.file_uploads?.length
            ? row.file_uploads
            : row.file_upload_url
              ? [{ url: row.file_upload_url, name: row.file_upload_name }]
              : []
          ).map((file, index) => (
            <a key={index} href={file.url} target="_blank" rel="noreferrer" className="text-blue-600 underline">
              {file.name || 'File Jawaban'}
            </a>
          ))}
          {row.file_url && (
            <a href={row.file_url} target="_blank" rel="noreferrer" className="text-blue-600 underline">Lihat Link File</a>
          )}
          {!(row.file_uploads?.length || row.file_upload_url) && !row.file_url && (row.jawaban_text
            ? <span className="text-gray-600 line-clamp-1">{row.jawaban_text}</span>
            : <span>-</span>)}
        </div>
      )
    },
    { header: 'Nilai', render: (row) => row.nilai != null && row.nilai !== '' ? <span className="font-bold text-green-700">{row.nilai}</span> : '-' },
    {
      header: 'Aksi',
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => handleOpenGradeForm(row)} className="text-xs">
          <Star className="w-3 h-3 mr-1" />
          {row.nilai ? 'Edit Nilai' : 'Beri Nilai'}
        </Button>
      )
    }
  ];

  const handleDownloadQR = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'tugas-online-qrcode.png';
      link.href = canvas.toDataURL();
      link.click();
      toast.success('QR Code berhasil diunduh');
    }
  };

  const handleOpenPage = () => {
    const publicUrl = window.location.href.replace('OnlineAssignments', 'PublicOnlineAssignments');
    window.open(publicUrl, '_blank');
  };

  const handlePrintPDF = () => {
    const headers = ['Judul', 'Mapel', classWord, 'Deadline', 'Status'];
    const rows = assignments.map((item) => [
      item.judul || '-',
      subjects.find(s => s.id === item.mata_pelajaran_id)?.nama_mapel || '-',
      classes.find(c => c.id === item.kelas_id)?.nama_kelas || '-',
      item.tanggal_deadline || '-',
      item.status || '-'
    ]);
    exportTableToPDF('Daftar Tugas Online', headers, rows, '', '', schoolProfile);
  };

  return (
    <div>
      <PageHeader
        title="✍️ Tugas Online"
        description="Kelola tugas dan pengumpulan siswa"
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
              <Button onClick={() => {
                setFormData(prev => ({ ...prev, guru_id: validGuruId || '' }));
                setShowForm(true);
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Buat Tugas
              </Button>
            )}
          </div>
        }
      />

      <Tabs defaultValue="assignments" className="space-y-4">
        <TabsList>
          <TabsTrigger value="assignments">Daftar Tugas</TabsTrigger>
          <TabsTrigger value="submissions">Pengumpulan</TabsTrigger>
        </TabsList>

        <TabsContent value="assignments">
          <Card>
            <CardContent className="p-6">
              <DataTable
                columns={assignmentColumns}
                data={assignments}
                isLoading={isLoading}
                onEdit={canEdit ? handleEdit : undefined}
                onDelete={canDelete ? handleDelete : undefined}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="submissions">
          <Card>
            <CardContent className="p-6">
              <DataTable
                columns={submissionColumns}
                data={submissions}
                isLoading={false}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showQRCode} onOpenChange={setShowQRCode}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code - Tugas Online</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center p-4 bg-white rounded" ref={qrRef}>
            <QRCode value={window.location.href.replace('OnlineAssignments', 'PublicOnlineAssignments')} size={256} level="H" />
          </div>
          <p className="text-sm text-gray-600 text-center">Scan QR code untuk membuka halaman tugas online</p>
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
            <DialogTitle>
              {editingItem ? 'Edit Tugas' : 'Buat Tugas Baru'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{classWord} *</Label>
                <Select value={formData.kelas_id} onValueChange={(val) => setFormData({...formData, kelas_id: val, mata_pelajaran_id: ''})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih" />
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
                    <SelectValue placeholder="Pilih" />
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
              <Label>Judul Tugas *</Label>
              <Input
                value={formData.judul}
                onChange={(e) => setFormData({...formData, judul: e.target.value})}
                required
              />
            </div>

            <div>
              <Label>Deskripsi/Instruksi</Label>
              <Textarea
                value={formData.deskripsi}
                onChange={(e) => setFormData({...formData, deskripsi: e.target.value})}
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tipe Tugas</Label>
                <Select value={formData.tipe_tugas} onValueChange={(val) => setFormData({...formData, tipe_tugas: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Upload File">Upload File</SelectItem>
                    <SelectItem value="Essay">Essay</SelectItem>
                    <SelectItem value="Pilihan Ganda">Pilihan Ganda</SelectItem>
                    <SelectItem value="Praktik">Praktik</SelectItem>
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
                    <SelectItem value="Ditutup">Ditutup</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tanggal Deadline *</Label>
                <Input
                  type="date"
                  value={formData.tanggal_deadline}
                  onChange={(e) => setFormData({...formData, tanggal_deadline: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Jam Deadline</Label>
                <Input
                  type="time"
                  value={formData.jam_deadline}
                  onChange={(e) => setFormData({...formData, jam_deadline: e.target.value})}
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

      <Dialog open={showGradeForm} onOpenChange={setShowGradeForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Beri Nilai</DialogTitle>
          </DialogHeader>
          {gradingSubmission && (
            <div className="mb-3 p-3 bg-gray-50 rounded-lg text-sm space-y-1">
              <p><span className="font-medium">Siswa:</span> {gradingSubmission.siswa_nama}</p>
              <p><span className="font-medium">Tugas:</span> {assignments.find(a => a.id === gradingSubmission.assignment_id)?.judul || '-'}</p>
              {gradingSubmission.jawaban_text && <p><span className="font-medium">Jawaban:</span> {gradingSubmission.jawaban_text}</p>}
              {gradingSubmission.file_url && (
                <p><span className="font-medium">File:</span> <a href={gradingSubmission.file_url} target="_blank" rel="noreferrer" className="text-blue-600 underline">Lihat File</a></p>
              )}
              {(gradingSubmission.file_uploads?.length
                ? gradingSubmission.file_uploads
                : gradingSubmission.file_upload_url
                  ? [{ url: gradingSubmission.file_upload_url, name: gradingSubmission.file_upload_name }]
                  : []
              ).map((file, index) => (
                <p key={index}>
                  <span className="font-medium">File Upload{index + 1 > 1 ? ` ${index + 1}` : ''}:</span>{' '}
                  <a href={file.url} target="_blank" rel="noreferrer" className="text-blue-600 underline">{file.name || 'Lihat File'}</a>
                </p>
              ))}
            </div>
          )}
          <form onSubmit={handleSaveGrade} className="space-y-4">
            <div>
              <Label>Nilai (0-100) *</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={gradeData.nilai}
                onChange={(e) => setGradeData({ ...gradeData, nilai: e.target.value })}
                required
                placeholder="Masukkan nilai..."
              />
            </div>
            <div>
              <Label>Feedback / Komentar</Label>
              <Textarea
                value={gradeData.feedback}
                onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })}
                rows={3}
                placeholder="Tulis feedback untuk siswa (opsional)..."
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setShowGradeForm(false)}>Batal</Button>
              <Button type="submit" disabled={gradeMutation.isPending}>
                <Star className="w-4 h-4 mr-2" />
                Simpan Nilai
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Tugas"
        description="Apakah Anda yakin ingin menghapus tugas ini? Tindakan ini tidak dapat dibatalkan."
      />
    </div>
  );
}