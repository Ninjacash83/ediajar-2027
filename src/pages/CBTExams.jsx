import React, { useState, useRef, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import { Plus, Eye, BarChart2, Settings, QrCode, Download, Copy, ExternalLink, BookOpen } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import QRCode from 'qrcode.react';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { useSubjectLabel, formatSubjectLabel, isSubjectPengampu } from '@/hooks/useSubjectLabel';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import ExamListFilters, { EMPTY_EXAM_FILTERS, applyExamFilters } from '@/components/cbt2/ExamListFilters';

export default function CBTExams() {
  const { teacherIdentity, shouldFilterByGuru, validGuruId } = useTeacherIdentity();
  const { isAdmin } = useSubjectLabel();
  const { classWord, studentWord } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const { isViewOnly } = usePageLock('cbt_exams');
  const [showForm, setShowForm] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [showQRDialog, setShowQRDialog] = useState(false);
  const [selectedExamForQR, setSelectedExamForQR] = useState(null);
  const [showPortalDialog, setShowPortalDialog] = useState(false);
  const [filters, setFilters] = useState(EMPTY_EXAM_FILTERS);
  const qrRef = useRef(null);
  const portalQrRef = useRef(null);


  const [formData, setFormData] = useState({
    judul_ujian: '',
    mata_pelajaran_id: '',
    kelas_id: '',
    guru_id: '',
    tanggal_mulai: '',
    tanggal_selesai: '',
    durasi: 90,
    waktu_per_soal: 0,
    jumlah_soal: 0,
    acak_soal: false,
    acak_jawaban: false,
    tampilkan_nilai: true,
    tampilkan_pembahasan: false,
    passing_grade: 75,
    status: 'Draft',
    keterangan: ''
  });

  const { data: exams = [], isLoading } = useQuery({
    queryKey: ['cbtExams'],
    queryFn: () => base44.entities.CBTExam.list('-created_date')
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
    queryFn: () => base44.entities.Teacher.list()
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.Schedule.list()
  });

  const { data: examNames = [] } = useQuery({
    queryKey: ['examNames'],
    queryFn: () => base44.entities.ExamName.list()
  });

  const filteredExams = useMemo(() => {
    if (shouldFilterByGuru && teacherIdentity?.id) {
      return exams.filter(e => e.guru_id === teacherIdentity.id);
    }
    return exams;
  }, [exams, shouldFilterByGuru, teacherIdentity]);

  const filteredSubjects = useMemo(() => {
    // Guru biasa hanya melihat mapel yang diampu (termasuk mapel dengan lebih dari satu guru pengampu)
    let result = shouldFilterByGuru
      ? subjects.filter(s => isSubjectPengampu(s, teacherIdentity.id))
      : subjects;

    if (formData.kelas_id) {
      // Sumber utama: master Subject.kelas_ids; jadwal pelajaran hanya pelengkap
      const byKelas = result.filter(s => !(s.kelas_ids || []).length || (s.kelas_ids || []).includes(formData.kelas_id));
      const scheduledMapelIds = new Set(
        schedules
          .filter(s => s.kelas_id === formData.kelas_id && s.mapel_id && (s.jenis_slot === 'Pelajaran' || !s.jenis_slot))
          .map(s => s.mapel_id)
      );
      const fromSchedule = result.filter(s => scheduledMapelIds.has(s.id));
      result = [...byKelas, ...fromSchedule.filter(s => !byKelas.some(k => k.id === s.id))];
    }

    const seen = new Set();
    return result
      .filter(s => {
        if (seen.has(s.nama_mapel)) return false;
        seen.add(s.nama_mapel);
        return true;
      })
      .sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
  }, [subjects, shouldFilterByGuru, teacherIdentity, formData.kelas_id, schedules]);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CBTExam.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cbtExams'] });
      toast.success('Ujian berhasil dibuat');
      resetForm();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CBTExam.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cbtExams'] });
      toast.success('Ujian berhasil diperbarui');
      resetForm();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CBTExam.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cbtExams'] });
      toast.success('Ujian berhasil dihapus');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.judul_ujian) {
      toast.error('Pilih nama ujian terlebih dahulu');
      return;
    }
    if (editingExam) {
      updateMutation.mutate({ id: editingExam.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (exam) => {
    setEditingExam(exam);
    setFormData({
      judul_ujian: exam.judul_ujian || '',
      mata_pelajaran_id: exam.mata_pelajaran_id || '',
      kelas_id: exam.kelas_id || '',
      guru_id: exam.guru_id || '',
      tanggal_mulai: exam.tanggal_mulai || '',
      tanggal_selesai: exam.tanggal_selesai || '',
      durasi: exam.durasi || 90,
      waktu_per_soal: exam.waktu_per_soal || 0,
      jumlah_soal: exam.jumlah_soal || 0,
      acak_soal: exam.acak_soal || false,
      acak_jawaban: exam.acak_jawaban || false,
      tampilkan_nilai: exam.tampilkan_nilai !== undefined ? exam.tampilkan_nilai : true,
      tampilkan_pembahasan: exam.tampilkan_pembahasan || false,
      passing_grade: exam.passing_grade || 75,
      status: exam.status || 'Draft',
      keterangan: exam.keterangan || ''
    });
    setShowForm(true);
  };

  const handleDelete = (id) => {
    const actualId = typeof id === 'object' && id.id ? id.id : id;
    setDeleteId(actualId);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId);
      setShowDeleteDialog(false);
      setDeleteId(null);
    }
  };

  const resetForm = () => {
    setFormData({
      judul_ujian: '',
      mata_pelajaran_id: '',
      kelas_id: '',
      guru_id: '',
      tanggal_mulai: '',
      tanggal_selesai: '',
      durasi: 90,
      waktu_per_soal: 0,
      jumlah_soal: 0,
      acak_soal: false,
      acak_jawaban: false,
      tampilkan_nilai: true,
      tampilkan_pembahasan: false,
      passing_grade: 75,
      status: 'Draft',
      keterangan: ''
    });
    setEditingExam(null);
    setShowForm(false);
  };

  const handleShowQR = (exam) => {
    setSelectedExamForQR(exam);
    setShowQRDialog(true);
  };

  const getExamLink = (examId) => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/cbt-take-exam-standalone?exam_id=${examId}`;
  };

  const handleDownloadQR = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `qr-ujian-${selectedExamForQR.id}.png`;
      link.click();
      toast.success('QR Code berhasil diunduh');
    }
  };

  const handleCopyLink = () => {
    const link = getExamLink(selectedExamForQR.id);
    navigator.clipboard.writeText(link);
    toast.success('Link berhasil disalin ke clipboard');
  };

  const handleOpenLink = () => {
    window.open(getExamLink(selectedExamForQR.id), '_blank');
  };

  const getPortalLink = () => {
    const baseUrl = window.location.origin;
    return `${baseUrl}${createPageUrl('CBTTakeExamStandalone')}`;
  };

  const handleDownloadPortalQR = () => {
    const canvas = portalQrRef.current?.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = 'qr-portal-cbt-siswa.png';
      link.click();
      toast.success('QR Code berhasil diunduh');
    }
  };

  const handleCopyPortalLink = () => {
    navigator.clipboard.writeText(getPortalLink());
    toast.success('Link berhasil disalin ke clipboard');
  };

  const handleOpenPortal = () => {
    window.open(getPortalLink(), '_blank');
  };



  const visibleExams = [...applyExamFilters(filteredExams, filters)].sort((a, b) => {
    const subA = subjects.find(s => s.id === a.mata_pelajaran_id)?.nama_mapel || '';
    const subB = subjects.find(s => s.id === b.mata_pelajaran_id)?.nama_mapel || '';
    return subA.localeCompare(subB, 'id');
  });

  const columns = [
    { key: 'no', label: 'No', render: (row) => visibleExams.findIndex(e => e.id === row.id) + 1 },
    { key: 'judul_ujian', label: 'Judul Ujian' },
    {
      key: 'mata_pelajaran_id',
      label: 'Mata Pelajaran',
      render: (row) => {
        const subject = subjects.find(s => s.id === row.mata_pelajaran_id);
        return formatSubjectLabel(subject, teachers, isAdmin);
      }
    },
    {
      key: 'guru_id',
      label: 'Guru',
      render: (row) => teachers.find(t => t.id === row.guru_id)?.nama || '-'
    },
    {
      key: 'kelas_id',
      label: classWord,
      render: (row) => {
        const kelas = classes.find(c => c.id === row.kelas_id);
        return kelas?.nama_kelas || '-';
      }
    },
    {
      key: 'tanggal_mulai',
      label: 'Waktu Ujian',
      render: (row) => {
        const start = new Date(row.tanggal_mulai).toLocaleString('id-ID');
        return start;
      }
    },
    {
      key: 'durasi',
      label: 'Durasi',
      render: (row) => `${row.durasi} menit`
    },
    {
      key: 'jumlah_soal',
      label: 'Jumlah Soal'
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const colors = {
          'Draft': 'bg-gray-100 text-gray-700',
          'Aktif': 'bg-green-100 text-green-700',
          'Selesai': 'bg-blue-100 text-blue-700',
          'Ditutup': 'bg-red-100 text-red-700'
        };
        return (
          <span className={`px-2 py-1 rounded text-xs ${colors[row.status] || 'bg-gray-100'}`}>
            {row.status}
          </span>
        );
      }
    }
  ];

  return (
    <div>
      <PageHeader
        title="Daftar Ujian CBT"
        description="Kelola ujian berbasis komputer"
        actions={
          <div className="flex gap-2">
            {!isViewOnly && (
              <Button onClick={() => {
                setFormData(prev => ({ ...prev, guru_id: validGuruId || '' }));
                setShowForm(true);
              }} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Buat Ujian
              </Button>
            )}
            <Button onClick={() => setShowPortalDialog(true)} variant="outline">
              <BookOpen className="w-4 h-4 mr-2" />
              Portal CBT {studentWord}
            </Button>
          </div>
        }
      />

      <ExamListFilters
        filters={filters}
        onChange={setFilters}
        subjects={subjects}
        classes={classes}
        classWord={classWord}
      />

      <DataTable
        columns={columns}
        data={visibleExams}
        isLoading={isLoading}
        onEdit={isViewOnly ? undefined : handleEdit}
        onDelete={isViewOnly ? undefined : handleDelete}
        actions={(row) => (
          <div className="flex gap-2">
            {!isViewOnly && (
              <Link to={createPageUrl('CBTQuestions') + `?exam_id=${row.id}`}>
                <Button variant="outline" size="sm">
                  <Settings className="w-4 h-4 mr-1" />
                  Kelola Soal
                </Button>
              </Link>
            )}
            <Link to={createPageUrl('CBTResults') + `?exam_id=${row.id}`}>
              <Button variant="outline" size="sm">
                <BarChart2 className="w-4 h-4 mr-1" />
                Hasil
              </Button>
            </Link>
          </div>
        )}
      />

      {!isViewOnly && (
        <>
          <Dialog open={showForm} onOpenChange={(open) => !open && resetForm()}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingExam ? 'Edit Ujian' : 'Buat Ujian Baru'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Nama Ujian *</Label>
                  <Select
                    value={formData.judul_ujian}
                    onValueChange={(val) => setFormData({ ...formData, judul_ujian: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih nama ujian" />
                    </SelectTrigger>
                    <SelectContent>
                      {formData.judul_ujian && !examNames.some(e => e.nama_ujian === formData.judul_ujian) && (
                        <SelectItem value={formData.judul_ujian}>{formData.judul_ujian}</SelectItem>
                      )}
                      {examNames.map(e => (
                        <SelectItem key={e.id} value={e.nama_ujian}>
                          {e.nama_ujian}{e.tahun_ajaran ? ` (TA ${e.tahun_ajaran})` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{classWord} *</Label>
                    <Select value={formData.kelas_id} onValueChange={(val) => setFormData({...formData, kelas_id: val, mata_pelajaran_id: ''})}>
                      <SelectTrigger>
                        <SelectValue placeholder={`Pilih ${classWord.toLowerCase()}`} />
                      </SelectTrigger>
                      <SelectContent>
                        {classes.map(kelas => (
                          <SelectItem key={kelas.id} value={kelas.id}>
                            {kelas.nama_kelas}
                          </SelectItem>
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
                        {filteredSubjects.map(subject => (
                          <SelectItem key={subject.id} value={subject.id}>
                            {formatSubjectLabel(subject, teachers, isAdmin)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Guru Pembuat</Label>
                  {validGuruId ? (
                    <Input
                      value={teachers.find(t => t.id === formData.guru_id)?.nama || (teacherIdentity?.name || '')}
                      disabled
                      className="bg-gray-100"
                    />
                  ) : (
                    <Select value={formData.guru_id} onValueChange={(val) => setFormData({...formData, guru_id: val})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih guru" />
                      </SelectTrigger>
                      <SelectContent>
                        {teachers.map(teacher => (
                          <SelectItem key={teacher.id} value={teacher.id}>
                            {teacher.nama}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Tanggal Mulai *</Label>
                    <Input
                      type="datetime-local"
                      value={formData.tanggal_mulai}
                      onChange={(e) => setFormData({...formData, tanggal_mulai: e.target.value})}
                      required
                    />
                  </div>

                  <div>
                    <Label>Tanggal Selesai</Label>
                    <Input
                      type="datetime-local"
                      value={formData.tanggal_selesai}
                      onChange={(e) => setFormData({...formData, tanggal_selesai: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <Label>Durasi Total (menit) *</Label>
                  <Input
                    type="number"
                    value={formData.durasi}
                    onChange={(e) => setFormData({...formData, durasi: parseInt(e.target.value)})}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Jumlah Soal</Label>
                    <Input
                      type="number"
                      value={formData.jumlah_soal}
                      onChange={(e) => setFormData({...formData, jumlah_soal: parseInt(e.target.value)})}
                    />
                  </div>

                  <div>
                    <Label>KKM</Label>
                    <Input
                      type="number"
                      value={formData.passing_grade}
                      onChange={(e) => setFormData({...formData, passing_grade: parseInt(e.target.value)})}
                    />
                  </div>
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
                      <SelectItem value="Selesai">Selesai</SelectItem>
                      <SelectItem value="Ditutup">Ditutup</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Card>
                  <CardContent className="pt-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Acak Urutan Soal</Label>
                      <Switch
                        checked={formData.acak_soal}
                        onCheckedChange={(checked) => setFormData({...formData, acak_soal: checked})}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label>Acak Urutan Jawaban</Label>
                      <Switch
                        checked={formData.acak_jawaban}
                        onCheckedChange={(checked) => setFormData({...formData, acak_jawaban: checked})}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label>Tampilkan Nilai Setelah Selesai</Label>
                      <Switch
                        checked={formData.tampilkan_nilai}
                        onCheckedChange={(checked) => setFormData({...formData, tampilkan_nilai: checked})}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label>Tampilkan Pembahasan</Label>
                      <Switch
                        checked={formData.tampilkan_pembahasan}
                        onCheckedChange={(checked) => setFormData({...formData, tampilkan_pembahasan: checked})}
                      />
                    </div>
                  </CardContent>
                </Card>

                <div>
                  <Label>Keterangan</Label>
                  <Textarea
                    value={formData.keterangan}
                    onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
                    rows={3}
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Batal
                  </Button>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    {editingExam ? 'Perbarui' : 'Simpan'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          <DeleteConfirmDialog
            open={showDeleteDialog}
            onOpenChange={setShowDeleteDialog}
            onConfirm={confirmDelete}
            title="Hapus Ujian"
            description="Apakah Anda yakin ingin menghapus ujian ini? Semua soal dan hasil ujian akan ikut terhapus."
          />
        </>
      )}

      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code Ujian</DialogTitle>
          </DialogHeader>
          {selectedExamForQR && (
            <div className="space-y-6">
              <div className="bg-gray-50 p-6 rounded-lg flex justify-center" ref={qrRef}>
                <QRCode 
                  value={getExamLink(selectedExamForQR.id)}
                  size={256}
                  level="H"
                  includeMargin={true}
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm text-gray-600 font-semibold">Ujian: {selectedExamForQR.judul_ujian}</p>
                <p className="text-xs text-gray-500 break-all">{getExamLink(selectedExamForQR.id)}</p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Button 
                  onClick={handleDownloadQR}
                  variant="outline"
                  className="flex flex-col items-center gap-1"
                >
                  <Download className="w-4 h-4" />
                  <span className="text-xs">Unduh</span>
                </Button>
                <Button 
                  onClick={handleCopyLink}
                  variant="outline"
                  className="flex flex-col items-center gap-1"
                >
                  <Copy className="w-4 h-4" />
                  <span className="text-xs">Copy Link</span>
                </Button>
                <Button 
                  onClick={handleOpenLink}
                  variant="outline"
                  className="flex flex-col items-center gap-1"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span className="text-xs">Buka</span>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showPortalDialog} onOpenChange={setShowPortalDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Portal CBT {studentWord}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="bg-gray-50 p-6 rounded-lg flex justify-center" ref={portalQrRef}>
              <QRCode 
                value={getPortalLink()}
                size={256}
                level="H"
                includeMargin={true}
              />
            </div>

            <div className="space-y-2">
              <p className="text-sm text-gray-600 font-semibold">Link Portal CBT</p>
              <p className="text-xs text-gray-500 break-all">{getPortalLink()}</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Button 
                onClick={handleDownloadPortalQR}
                variant="outline"
                className="flex flex-col items-center gap-1"
              >
                <Download className="w-4 h-4" />
                <span className="text-xs">Unduh QR</span>
              </Button>
              <Button 
                onClick={handleCopyPortalLink}
                variant="outline"
                className="flex flex-col items-center gap-1"
              >
                <Copy className="w-4 h-4" />
                <span className="text-xs">Copy Link</span>
              </Button>
              <Button 
                onClick={handleOpenPortal}
                variant="outline"
                className="flex flex-col items-center gap-1"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="text-xs">Buka</span>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}