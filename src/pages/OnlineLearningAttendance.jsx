import React, { useState, useMemo, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, QrCode, Users, CheckCircle, Clock, Video, Printer, Download, LinkIcon, Trash2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import QRCode from 'qrcode.react';
import usePageLock from '@/components/utils/usePageLock';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function OnlineLearningAttendance() {
  const { canCreate, canEdit, canDelete } = usePageLock('online_learning_attendance');
  const { teacherIdentity, shouldFilterByGuru, isAdminGuru: isAdmin } = useTeacherIdentity();
  const { classWord } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const qrRef = useRef();

  const [showSessionForm, setShowSessionForm] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [showQRCode, setShowQRCode] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [sessionForm, setSessionForm] = useState({
    judul_sesi: '',
    mata_pelajaran_id: '',
    kelas_id: '',
    tanggal_sesi: new Date().toISOString().split('T')[0],
    jam_mulai: '',
    jam_selesai: '',
    batas_waktu_absen_menit: 15,
    deskripsi: '',
    link_meeting: '',
    status: 'Dijadwalkan'
  });

  const { data: sessions = [], isLoading: loadingSessions } = useQuery({
    queryKey: ['onlineSessions'],
    queryFn: () => base44.entities.OnlineSession.list('-created_date')
  });

  const { data: attendances = [] } = useQuery({
    queryKey: ['onlineAttendances'],
    queryFn: () => base44.entities.OnlineAttendance.list('-created_date')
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

    if (sessionForm.kelas_id) {
      const scheduledMapelIds = new Set(
        schedules
          .filter(s => s.kelas_id === sessionForm.kelas_id && s.mapel_id && (s.jenis_slot === 'Pelajaran' || !s.jenis_slot))
          .map(s => s.mapel_id)
      );
      result = result.filter(s => scheduledMapelIds.has(s.id));
    }

    return result.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
  }, [subjects, shouldFilterByGuru, teacherIdentity, sessionForm.kelas_id, schedules]);

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const createSessionMutation = useMutation({
    mutationFn: (data) => base44.entities.OnlineSession.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onlineSessions'] });
      toast.success('Sesi berhasil dibuat');
      resetSessionForm();
      setShowSessionForm(false);
    }
  });

  const updateSessionMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.OnlineSession.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onlineSessions'] });
      toast.success('Sesi berhasil diperbarui');
      resetSessionForm();
      setShowSessionForm(false);
      setEditingSession(null);
    }
  });

  const deleteSessionMutation = useMutation({
    mutationFn: (id) => base44.entities.OnlineSession.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onlineSessions'] });
      toast.success('Sesi berhasil dihapus');
    }
  });

  const updateAttendanceMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.OnlineAttendance.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onlineAttendances'] });
      toast.success('Data absen diperbarui');
    }
  });

  const resetSessionForm = () => {
    setSessionForm({
      judul_sesi: '',
      mata_pelajaran_id: '',
      kelas_id: '',
      tanggal_sesi: new Date().toISOString().split('T')[0],
      jam_mulai: '',
      jam_selesai: '',
      batas_waktu_absen_menit: 15,
      deskripsi: '',
      link_meeting: '',
      status: 'Dijadwalkan'
    });
  };

  const handleSubmitSession = (e) => {
    e.preventDefault();
    if (editingSession) {
      updateSessionMutation.mutate({ id: editingSession.id, data: sessionForm });
    } else {
      createSessionMutation.mutate(sessionForm);
    }
  };

  const handleEditSession = (session) => {
    setEditingSession(session);
    setSessionForm(session);
    setShowSessionForm(true);
  };

  const handleDeleteSession = (session) => {
    setDeleteTarget(session);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteSessionMutation.mutate(deleteTarget.id);
      setShowDeleteDialog(false);
      setDeleteTarget(null);
    }
  };

  const handleShowQR = (session) => {
    setSelectedSession(session);
    setShowQRCode(true);
  };

  const getPublicAbsenUrl = (session) => {
    return `${window.location.origin}/PublicOnlineAttendance?session_id=${session.id}`;
  };

  const getSessionAttendances = (sessionId) => attendances.filter(a => a.sesi_id === sessionId);

  const getStatusColor = (status) => {
    const map = {
      'Dijadwalkan': 'bg-yellow-100 text-yellow-700',
      'Berlangsung': 'bg-green-100 text-green-700',
      'Selesai': 'bg-gray-100 text-gray-600'
    };
    return map[status] || 'bg-gray-100 text-gray-600';
  };

  const getAbsenStatusColor = (status) => {
    const map = {
      'Hadir': 'bg-green-100 text-green-700',
      'Izin': 'bg-blue-100 text-blue-700',
      'Sakit': 'bg-yellow-100 text-yellow-700',
      'Alpa': 'bg-red-100 text-red-700'
    };
    return map[status] || 'bg-gray-100 text-gray-600';
  };

  const handleDownloadQR = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = `absen-online-${selectedSession?.judul_sesi}.png`;
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  const handlePrintPDF = () => {
    const headers = ['Sesi', 'Mapel', classWord, 'Tanggal', 'Jam', 'Status', 'Hadir'];
    const rows = sessions.map(s => {
      const att = getSessionAttendances(s.id);
      return [
        s.judul_sesi || '-',
        subjects.find(x => x.id === s.mata_pelajaran_id)?.nama_mapel || '-',
        classes.find(x => x.id === s.kelas_id)?.nama_kelas || '-',
        s.tanggal_sesi || '-',
        `${s.jam_mulai} - ${s.jam_selesai || ''}`,
        s.status || '-',
        `${att.filter(a => a.status === 'Hadir').length}/${att.length}`
      ];
    });
    exportTableToPDF('Absensi Pembelajaran Online', headers, rows, '', '', schoolProfile);
  };

  return (
    <div>
      <PageHeader
        title="🖥️ Absensi Pembelajaran Online"
        description="Kelola sesi online dan pantau kehadiran siswa"
        actions={
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" onClick={handlePrintPDF}>
              <Printer className="w-4 h-4 mr-2" /> Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => { resetSessionForm(); setEditingSession(null); setShowSessionForm(true); }}>
                <Plus className="w-4 h-4 mr-2" /> Buat Sesi
              </Button>
            )}
          </div>
        }
      />

      <div className="space-y-4">
        {loadingSessions && <p className="text-center text-gray-400 py-8">Memuat data...</p>}
        {!loadingSessions && sessions.length === 0 && (
          <Card><CardContent className="p-12 text-center text-gray-500">
            <Video className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>Belum ada sesi pembelajaran online</p>
          </CardContent></Card>
        )}

        {sessions.map(session => {
          const att = getSessionAttendances(session.id);
          const hadirCount = att.filter(a => a.status === 'Hadir').length;
          const konfirmasiCount = att.filter(a => a.konfirmasi_tugas).length;
          const subjectName = subjects.find(s => s.id === session.mata_pelajaran_id)?.nama_mapel || '-';
          const className = classes.find(c => c.id === session.kelas_id)?.nama_kelas || '-';

          return (
            <Card key={session.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getStatusColor(session.status)}`}>
                        {session.status}
                      </span>
                      <span className="text-xs text-gray-500 border rounded-full px-2 py-0.5">{subjectName}</span>
                      <span className="text-xs text-gray-500 border rounded-full px-2 py-0.5">{className}</span>
                    </div>
                    <CardTitle className="text-base">{session.judul_sesi}</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">
                      📅 {session.tanggal_sesi} &nbsp;|&nbsp; ⏰ {session.jam_mulai}{session.jam_selesai ? ` - ${session.jam_selesai}` : ''}
                      &nbsp;|&nbsp; ⏱ Batas absen: {session.batas_waktu_absen_menit} menit
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {session.link_meeting && (
                      <a href={session.link_meeting} target="_blank" rel="noreferrer">
                        <Button variant="ghost" size="sm" title="Buka Link Meeting">
                          <ExternalLink className="w-4 h-4 text-blue-500" />
                        </Button>
                      </a>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => handleShowQR(session)} title="QR Code Absen">
                      <QrCode className="w-4 h-4 text-purple-500" />
                    </Button>
                    {canEdit && (
                      <Button variant="ghost" size="sm" onClick={() => handleEditSession(session)}>
                        ✏️
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteSession(session)} className="text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Summary */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="bg-green-50 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-green-700">{hadirCount}</p>
                    <p className="text-xs text-green-600">Hadir</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-blue-700">{att.length}</p>
                    <p className="text-xs text-blue-600">Total Absen</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-purple-700">{konfirmasiCount}</p>
                    <p className="text-xs text-purple-600">Selesaikan Tugas</p>
                  </div>
                </div>

                {/* Attendance List */}
                {att.length > 0 && (
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left px-3 py-2 font-medium text-gray-600">Siswa</th>
                          <th className="text-left px-3 py-2 font-medium text-gray-600">NIS</th>
                          <th className="text-left px-3 py-2 font-medium text-gray-600">Waktu</th>
                          <th className="text-left px-3 py-2 font-medium text-gray-600">Status</th>
                          <th className="text-left px-3 py-2 font-medium text-gray-600">Tugas</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {att.map(a => (
                          <tr key={a.id} className="hover:bg-gray-50">
                            <td className="px-3 py-2 font-medium">{a.siswa_nama}</td>
                            <td className="px-3 py-2 text-gray-500">{a.siswa_nis || '-'}</td>
                            <td className="px-3 py-2 text-gray-500">{a.waktu_absen || '-'}</td>
                            <td className="px-3 py-2">
                              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getAbsenStatusColor(a.status)}`}>
                                {a.status}
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              <button
                                onClick={() => updateAttendanceMutation.mutate({ id: a.id, data: { konfirmasi_tugas: !a.konfirmasi_tugas } })}
                                title="Toggle konfirmasi tugas"
                                className="text-gray-400 hover:text-green-600 transition-colors"
                              >
                                <CheckCircle className={`w-5 h-5 ${a.konfirmasi_tugas ? 'text-green-500 fill-green-100' : ''}`} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {att.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-4">Belum ada siswa yang mengisi absen</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* QR Dialog */}
      <Dialog open={showQRCode} onOpenChange={setShowQRCode}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code Absen — {selectedSession?.judul_sesi}</DialogTitle>
          </DialogHeader>
          {selectedSession && (
            <>
              <div className="flex justify-center p-4 bg-white rounded border" ref={qrRef}>
                <QRCode value={getPublicAbsenUrl(selectedSession)} size={240} level="H" />
              </div>
              <p className="text-xs text-gray-500 text-center break-all">{getPublicAbsenUrl(selectedSession)}</p>
              <div className="flex gap-2 justify-center pt-2">
                <Button variant="outline" onClick={handleDownloadQR}>
                  <Download className="w-4 h-4 mr-2" /> Download QR
                </Button>
                <Button onClick={() => window.open(getPublicAbsenUrl(selectedSession), '_blank')}>
                  <LinkIcon className="w-4 h-4 mr-2" /> Buka Link
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Session Form Dialog */}
      <Dialog open={showSessionForm} onOpenChange={setShowSessionForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingSession ? 'Edit Sesi' : 'Buat Sesi Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitSession} className="space-y-4">
            <div>
              <Label>Judul Sesi *</Label>
              <Input value={sessionForm.judul_sesi} onChange={e => setSessionForm({ ...sessionForm, judul_sesi: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Mata Pelajaran *</Label>
                <Select value={sessionForm.mata_pelajaran_id} onValueChange={v => setSessionForm({ ...sessionForm, mata_pelajaran_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                  <SelectContent>
                    {filteredSubjects.map(s => <SelectItem key={s.id} value={s.id}>{formatSubjectLabel(s, teachers, isAdmin)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{classWord} *</Label>
                <Select value={sessionForm.kelas_id} onValueChange={v => setSessionForm({ ...sessionForm, kelas_id: v, mata_pelajaran_id: '' })}>
                  <SelectTrigger><SelectValue placeholder="Pilih" /></SelectTrigger>
                  <SelectContent>
                    {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Tanggal *</Label>
                <Input type="date" value={sessionForm.tanggal_sesi} onChange={e => setSessionForm({ ...sessionForm, tanggal_sesi: e.target.value })} required />
              </div>
              <div>
                <Label>Jam Mulai *</Label>
                <Input type="time" value={sessionForm.jam_mulai} onChange={e => setSessionForm({ ...sessionForm, jam_mulai: e.target.value })} required />
              </div>
              <div>
                <Label>Jam Selesai</Label>
                <Input type="time" value={sessionForm.jam_selesai} onChange={e => setSessionForm({ ...sessionForm, jam_selesai: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Batas Waktu Absen (menit)</Label>
                <Input type="number" min={5} max={60} value={sessionForm.batas_waktu_absen_menit} onChange={e => setSessionForm({ ...sessionForm, batas_waktu_absen_menit: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Status</Label>
                <Select value={sessionForm.status} onValueChange={v => setSessionForm({ ...sessionForm, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Dijadwalkan">Dijadwalkan</SelectItem>
                    <SelectItem value="Berlangsung">Berlangsung</SelectItem>
                    <SelectItem value="Selesai">Selesai</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Link Meeting (opsional)</Label>
              <Input placeholder="https://meet.google.com/..." value={sessionForm.link_meeting} onChange={e => setSessionForm({ ...sessionForm, link_meeting: e.target.value })} />
            </div>
            <div>
              <Label>Deskripsi/Agenda</Label>
              <Textarea rows={3} value={sessionForm.deskripsi} onChange={e => setSessionForm({ ...sessionForm, deskripsi: e.target.value })} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => { setShowSessionForm(false); setEditingSession(null); }}>Batal</Button>
              <Button type="submit">{editingSession ? 'Perbarui' : 'Simpan'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Sesi"
        description="Apakah Anda yakin ingin menghapus sesi ini?"
      />
    </div>
  );
}