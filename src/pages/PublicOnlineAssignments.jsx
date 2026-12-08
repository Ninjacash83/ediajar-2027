import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FileEdit, Search, Loader2, Calendar, Clock, Upload, CheckCircle } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import StudentBackButton from '@/components/student/StudentBackButton';
import AnswerUploadField from '@/components/elearning/AnswerUploadField';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { toast } from 'sonner';

export default function PublicOnlineAssignments() {
  const queryClient = useQueryClient();
  const { studentWord, schoolWord } = useSchoolTerminology();
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submittingAssignment, setSubmittingAssignment] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitForm, setSubmitForm] = useState({
    nama_siswa: '',
    nis: '',
    jawaban_text: '',
    file_url: '',
    file_uploads: [],
  });

  // Ambil identitas siswa dari localStorage
  const studentIdentity = (() => {
    try {
      const saved = localStorage.getItem('app_identity');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  })();

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; }
  });

  const { data: assignments = [], isLoading } = useQuery({
    queryKey: ['publicAssignments'],
    queryFn: () => base44.entities.Assignment.filter({ status: 'Aktif' })
  });

  // Ambil data siswa untuk mendapatkan NIS yang benar
  const { data: currentStudent } = useQuery({
    queryKey: ['currentStudent', studentIdentity?.id],
    queryFn: () => base44.entities.Student.filter({ id: studentIdentity?.id }),
    enabled: !!studentIdentity?.id,
    select: (data) => data[0] || null,
  });

  // Ambil semua submission milik siswa ini
  const { data: mySubmissions = [] } = useQuery({
    queryKey: ['mySubmissions', studentIdentity?.id],
    queryFn: () => base44.entities.AssignmentSubmission.filter({ siswa_id: studentIdentity?.id || 'noid' }),
    enabled: !!studentIdentity?.id,
  });

  // Helper: cek apakah tugas ini sudah dikumpulkan
  const getMySubmission = (assignmentId) =>
    mySubmissions.find(s => s.assignment_id === assignmentId) || null;

  const { data: subjects = [] } = useQuery({
    queryKey: ['publicSubjectsAssign'],
    queryFn: () => base44.entities.Subject.list()
  });

  // Filter tugas berdasarkan kelas siswa yang login
  const studentKelasId = currentStudent?.kelas_id;

  const filteredAssignments = assignments.filter(a => {
    // Jika siswa sudah login dan tugas punya kelas_id, tampilkan hanya tugas sesuai kelas
    const matchKelas = !studentKelasId || !a.kelas_id || a.kelas_id === studentKelasId;
    const matchSubject = !selectedSubject || a.mata_pelajaran_id === selectedSubject;
    const matchSearch = !searchQuery || a.judul.toLowerCase().includes(searchQuery.toLowerCase());

    let matchStatus = true;
    if (selectedStatus) {
      const deadline = new Date(a.tanggal_deadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedStatus === 'upcoming') matchStatus = deadline >= today;
      if (selectedStatus === 'overdue') matchStatus = deadline < today;
    }

    return matchKelas && matchSubject && matchSearch && matchStatus;
  });

  const getSubjectName = (id) => {
    return subjects.find(s => s.id === id)?.nama_mapel || 'N/A';
  };

  const isOverdue = (deadline) => {
    return new Date(deadline) < new Date();
  };

  const submitMutation = useMutation({
    mutationFn: (data) => base44.entities.AssignmentSubmission.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publicAssignments'] });
      queryClient.invalidateQueries({ queryKey: ['mySubmissions', studentIdentity?.id] });
      setSubmitSuccess(true);
    }
  });

  const openSubmitModal = (assignment) => {
    setSubmittingAssignment(assignment);
    setSubmitSuccess(false);
    setSubmitForm({
      nama_siswa: studentIdentity?.name || '',
      nis: currentStudent?.nis || studentIdentity?.nis || '',
      jawaban_text: '',
      file_url: '',
      file_uploads: [],
    });
    setShowSubmitModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!submitForm.nama_siswa.trim()) { toast.error(`Nama ${studentWord.toLowerCase()} harus diisi`); return; }
    if (!submitForm.jawaban_text.trim() && !submitForm.file_url.trim() && submitForm.file_uploads.length === 0) {
      toast.error('Isi jawaban, link file, atau upload file tugas'); return;
    }
    const now = new Date();
    const isLate = isOverdue(submittingAssignment.tanggal_deadline);
    submitMutation.mutate({
      assignment_id: submittingAssignment.id,
      siswa_id: studentIdentity?.id || submitForm.nis || 'unknown',
      siswa_nama: submitForm.nama_siswa,
      siswa_nis: submitForm.nis,
      jawaban_text: submitForm.jawaban_text,
      file_url: submitForm.file_url,
      file_uploads: submitForm.file_uploads,
      file_upload_url: submitForm.file_uploads[0]?.url || '',
      file_upload_name: submitForm.file_uploads[0]?.name || '',
      tanggal_submit: now.toISOString().split('T')[0],
      jam_submit: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      status: isLate ? 'Terlambat' : 'Dikumpulkan',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4">
      <StudentBackButton />
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <FileEdit className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Tugas Online</h1>
          <p className="text-xl text-gray-600">Daftar tugas yang harus dikerjakan</p>
        </div>

        <Card className="shadow-2xl border-0 mb-8">
          <CardContent className="p-8">
            <div className="space-y-4">
              {/* Search */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Cari Tugas</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Cari judul tugas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Mata Pelajaran</label>
                  <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                    <SelectTrigger>
                      <SelectValue placeholder="Semua mata pelajaran" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>Semua mata pelajaran</SelectItem>
                      {subjects.map(subject => (
                        <SelectItem key={subject.id} value={subject.id}>
                          {subject.nama_mapel}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Status</label>
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Semua tugas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>Semua tugas</SelectItem>
                      <SelectItem value="upcoming">Akan Datang</SelectItem>
                      <SelectItem value="overdue">Terlambat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Assignments List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : filteredAssignments.length === 0 ? (
          <Card className="shadow-lg border-0">
            <CardContent className="p-12 text-center">
              <FileEdit className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Tidak ada tugas yang ditemukan</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredAssignments.map(assignment => (
              <Card key={assignment.id} className="shadow-lg border-0 hover:shadow-xl transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 text-lg mb-2">{assignment.judul}</h3>
                      <p className="text-sm text-gray-600 mb-3">{getSubjectName(assignment.mata_pelajaran_id)}</p>
                      
                      {assignment.deskripsi && (
                        <p className="text-gray-600 text-sm mb-3 whitespace-pre-wrap">{assignment.deskripsi}</p>
                      )}

                      <div className="flex flex-wrap gap-3">
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          Deadline: {format(new Date(assignment.tanggal_deadline), 'd MMMM yyyy', { locale: id })}
                        </div>
                        {assignment.jam_deadline && (
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Clock className="w-4 h-4" />
                            {assignment.jam_deadline}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 mt-3">
                        <Badge variant="outline">{assignment.tipe_tugas}</Badge>
                        {isOverdue(assignment.tanggal_deadline) ? (
                          <Badge className="bg-red-100 text-red-800">Terlambat</Badge>
                        ) : (
                          <Badge className="bg-green-100 text-green-800">Aktif</Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 flex-shrink-0 items-end">
                      {(() => {
                        const sub = getMySubmission(assignment.id);
                        if (sub?.nilai != null && sub.nilai !== '') {
                          return (
                            <div className="text-center bg-blue-50 border border-blue-200 rounded-xl px-3 py-2">
                              <p className="text-xs text-blue-600 font-medium">Nilai</p>
                              <p className="text-2xl font-extrabold text-blue-700">{sub.nilai}</p>
                            </div>
                          );
                        }
                        return null;
                      })()}
                      {assignment.file_soal_url && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(assignment.file_soal_url, '_blank')}
                        >
                          Lihat Soal
                        </Button>
                      )}
                      {getMySubmission(assignment.id) ? (
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-600 text-white cursor-default"
                          onClick={() => openSubmitModal(assignment)}
                        >
                          <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                          Sudah Dikumpulkan
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                          onClick={() => openSubmitModal(assignment)}
                          disabled={isOverdue(assignment.tanggal_deadline) && !assignment.allow_late_submission}
                        >
                          <Upload className="w-3.5 h-3.5 mr-1.5" />
                          Kumpulkan
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="text-center mt-8 text-sm text-gray-500">
          <p>© {schoolProfile?.tahun_ajaran?.split('/')[0] || new Date().getFullYear()} {schoolProfile?.nama_sekolah || schoolWord} - Semua Hak Dilindungi</p>
        </div>
      </div>

      {/* Modal Kumpulkan Tugas */}
      <Dialog open={showSubmitModal} onOpenChange={setShowSubmitModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Kumpulkan Tugas</DialogTitle>
          </DialogHeader>

          {(() => {
            const existingSubmission = submittingAssignment ? getMySubmission(submittingAssignment.id) : null;

            if (submitSuccess || existingSubmission) {
              const sub = existingSubmission;
              return (
                <div className="flex flex-col items-center justify-center py-6 gap-4 text-center">
                  <CheckCircle className="w-16 h-16 text-green-500" />
                  <h3 className="text-xl font-bold text-gray-900">Tugas Sudah Dikumpulkan</h3>
                  <p className="text-gray-500">
                    Kamu sudah mengumpulkan tugas <span className="font-semibold">{submittingAssignment?.judul}</span>.
                  </p>
                  {sub && (
                    <div className="w-full bg-green-50 rounded-lg border border-green-200 p-3 text-left text-sm space-y-1">
                      <p className="text-green-800"><span className="font-medium">Tanggal: </span>{sub.tanggal_submit} {sub.jam_submit ? `· ${sub.jam_submit}` : ''}</p>
                      <p className="text-green-800"><span className="font-medium">Status: </span>{sub.status}</p>
                      {(sub.file_uploads?.length
                        ? sub.file_uploads
                        : sub.file_upload_url
                          ? [{ url: sub.file_upload_url, name: sub.file_upload_name }]
                          : []
                      ).map((file, index) => (
                        <p key={index} className="text-green-800">
                          <span className="font-medium">File jawaban{index + 1 > 1 ? ` ${index + 1}` : ''}: </span>
                          <a href={file.url} target="_blank" rel="noreferrer" className="text-blue-600 underline">
                            {file.name || 'Lihat File'}
                          </a>
                        </p>
                      ))}
                      {sub.nilai != null && sub.nilai !== '' ? (
                        <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                          <p className="text-blue-900 font-bold text-lg">Nilai: {sub.nilai}</p>
                          {sub.feedback && <p className="text-blue-700 text-xs mt-1"><span className="font-medium">Feedback Guru: </span>{sub.feedback}</p>}
                        </div>
                      ) : (
                        <p className="text-yellow-700 text-xs italic">Belum dinilai oleh guru</p>
                      )}
                    </div>
                  )}
                  <Button onClick={() => setShowSubmitModal(false)} className="mt-1">Tutup</Button>
                </div>
              );
            }

            return (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm font-semibold text-blue-800">{submittingAssignment?.judul}</p>
                  <p className="text-xs text-blue-600 mt-0.5">
                    Deadline: {submittingAssignment && format(new Date(submittingAssignment.tanggal_deadline), 'd MMMM yyyy', { locale: id })}
                    {submittingAssignment?.jam_deadline ? ` · ${submittingAssignment.jam_deadline}` : ''}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Nama Lengkap</Label>
                    <Input
                      value={submitForm.nama_siswa}
                      readOnly
                      className="bg-gray-100 cursor-not-allowed text-gray-700"
                    />
                  </div>
                  <div>
                    <Label>NIS</Label>
                    <Input
                      value={submitForm.nis}
                      readOnly
                      className="bg-gray-100 cursor-not-allowed text-gray-700"
                    />
                  </div>
                </div>

                <div>
                  <Label>Jawaban / Catatan</Label>
                  <Textarea
                    value={submitForm.jawaban_text}
                    onChange={(e) => setSubmitForm(p => ({ ...p, jawaban_text: e.target.value }))}
                    placeholder="Tulis jawaban atau catatan di sini..."
                    rows={4}
                  />
                </div>

                <div>
                  <Label>Link File Tugas</Label>
                  <Input
                    value={submitForm.file_url}
                    onChange={(e) => setSubmitForm(p => ({ ...p, file_url: e.target.value }))}
                    placeholder="https://drive.google.com/... (opsional)"
                  />
                  <p className="text-xs text-gray-400 mt-1">Tempel link Google Drive, Dropbox, dll.</p>
                </div>

                <AnswerUploadField
                  files={submitForm.file_uploads}
                  onChange={(files) => setSubmitForm(p => ({ ...p, file_uploads: files }))}
                />

                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setShowSubmitModal(false)}>Batal</Button>
                  <Button type="submit" disabled={submitMutation.isPending} className="bg-blue-600 hover:bg-blue-700">
                    <Upload className="w-4 h-4 mr-2" />
                    {submitMutation.isPending ? 'Mengirim...' : 'Kumpulkan Tugas'}
                  </Button>
                </div>
              </form>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}