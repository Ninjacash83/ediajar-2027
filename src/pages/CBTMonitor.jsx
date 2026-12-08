import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Activity, Users, AlertTriangle, CheckCircle2, Clock, RotateCcw,
  RefreshCw, Eye, Radio, Timer,
} from 'lucide-react';
import { toast } from 'sonner';
import { logActivity } from '@/lib/activityLogger';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';

function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export default function CBTMonitor() {
  const queryClient = useQueryClient();
  const { classWord, studentWord } = useSchoolTerminology();
  const { isAdmin } = useTeacherIdentity();
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedExam, setSelectedExam] = useState('');
  const [resetTarget, setResetTarget] = useState(null);
  const [logTarget, setLogTarget] = useState(null);
  const [now, setNow] = useState(Date.now());

  // Ticking clock agar durasi/sisa waktu peserta terus diperbarui
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const { data: exams = [] } = useQuery({
    queryKey: ['cbtMonitorExams'],
    queryFn: () => base44.entities.CBTExam.list('-tanggal_mulai'),
  });
  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });

  const { data: liveResults = [], isFetching } = useQuery({
    queryKey: ['cbtMonitorLive', selectedExam],
    queryFn: () => selectedExam
      ? base44.entities.CBTResult.filter({ ujian_id: selectedExam, status: 'Sedang Mengerjakan' })
      : base44.entities.CBTResult.filter({ status: 'Sedang Mengerjakan' }),
    refetchInterval: 5000,
  });

  const { data: finishedResults = [] } = useQuery({
    queryKey: ['cbtMonitorFinished', selectedExam],
    queryFn: () => selectedExam ? base44.entities.CBTResult.filter({ ujian_id: selectedExam, status: 'Selesai' }) : [],
    enabled: !!selectedExam,
    refetchInterval: 20000,
  });

  const getExam = (id) => exams.find(e => e.id === id);
  const getStudent = (id) => students.find(s => s.id === id);
  const getClass = (id) => classes.find(c => c.id === id);
  const getSubject = (id) => subjects.find(s => s.id === id);

  const activeExams = exams.filter(e => {
    if (e.status !== 'Aktif') return false;
    const start = e.tanggal_mulai ? new Date(e.tanggal_mulai).getTime() : null;
    const end = e.tanggal_selesai ? new Date(e.tanggal_selesai).getTime() : null;
    if (start === null) return false;
    return start <= now && (!end || now <= end);
  });

  const filteredLive = liveResults.filter(r => {
    if (!selectedClass) return true;
    return getStudent(r.siswa_id)?.kelas_id === selectedClass;
  });

  const elapsedOf = (r) => (r.waktu_mulai ? Math.max(0, Math.floor((now - new Date(r.waktu_mulai).getTime()) / 1000)) : 0);

  const rowState = (r) => {
    const exam = getExam(r.ujian_id);
    if (exam?.durasi && elapsedOf(r) > exam.durasi * 60 + 60) {
      return { label: 'Waktu Habis', cls: 'bg-red-100 text-red-700' };
    }
    const last = r.last_activity || r.waktu_mulai;
    const idle = last ? Math.floor((now - new Date(last).getTime()) / 1000) : Infinity;
    if (idle > 120) return { label: 'Tidak Aktif', cls: 'bg-gray-200 text-gray-700' };
    return { label: 'Mengerjakan', cls: 'bg-emerald-100 text-emerald-700' };
  };

  const progressOf = (r) => {
    const exam = getExam(r.ujian_id);
    const total = exam?.jumlah_soal || 0;
    if (!total) return 0;
    return Math.min(100, Math.round(((r.soal_terjawab || 0) / total) * 100));
  };

  const totalViolations = filteredLive.reduce((sum, r) => sum + (r.jumlah_pelanggaran || 0), 0);
  const avgProgress = filteredLive.length
    ? Math.round(filteredLive.reduce((sum, r) => sum + progressOf(r), 0) / filteredLive.length)
    : 0;

  const parseLogs = (str) => {
    try { return JSON.parse(str || '[]'); } catch { return []; }
  };

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['cbtMonitorLive'] });
    queryClient.invalidateQueries({ queryKey: ['cbtMonitorFinished'] });
    queryClient.invalidateQueries({ queryKey: ['cbtMonitorExams'] });
  };

  const confirmReset = async () => {
    if (!resetTarget) return;
    const nama = getStudent(resetTarget.siswa_id)?.nama || 'Peserta';
    try {
      await base44.entities.CBTResult.delete(resetTarget.id);
      logActivity({
        activity_type: 'delete',
        module: 'Pemantauan Ujian CBT',
        description: `Reset ujian peserta: ${nama}`,
      });
      toast.success(`Ujian ${nama} berhasil direset`);
      refresh();
    } catch {
      toast.error('Gagal mereset ujian peserta');
    }
    setResetTarget(null);
  };

  return (
    <div>
      <PageHeader
        title="Pemantauan Ujian CBT"
        description={`Pantau ujian yang sedang berlangsung secara langsung (real-time)`}
        actions={
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-100 text-emerald-700 text-xs animate-pulse">
              <Activity className="w-3 h-3 mr-1" /> LIVE
            </Badge>
            <Button variant="outline" onClick={refresh} disabled={isFetching}>
              <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
              Segarkan
            </Button>
          </div>
        }
      />

      {/* Filter */}
      <Card className="mt-6 mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="w-full md:w-64">
              <Label>Filter {classWord}</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder={`Semua ${classWord}`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Semua {classWord}</SelectItem>
                  {classes.map(cls => (
                    <SelectItem key={cls.id} value={cls.id}>{cls.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label>Filter Ujian</Label>
              <Select value={selectedExam} onValueChange={setSelectedExam}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Semua ujian" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Semua ujian</SelectItem>
                  {exams
                    .filter(exam => !selectedClass || exam.kelas_id === selectedClass)
                    .map(exam => {
                      const subj = getSubject(exam.mata_pelajaran_id);
                      return (
                        <SelectItem key={exam.id} value={exam.id}>
                          {exam.judul_ujian}{subj ? ` - ${formatSubjectLabel(subj, teachers, isAdmin)}` : ''}
                        </SelectItem>
                      );
                    })}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ringkasan */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="border-emerald-200 bg-emerald-50">
          <CardContent className="pt-6 text-center">
            <Users className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
            <p className="text-3xl font-bold text-emerald-700">{filteredLive.length}</p>
            <p className="text-xs text-emerald-600 mt-1">Sedang Mengerjakan</p>
          </CardContent>
        </Card>
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6 text-center">
            <CheckCircle2 className="w-5 h-5 text-blue-600 mx-auto mb-1" />
            <p className="text-3xl font-bold text-blue-700">{selectedExam ? finishedResults.length : '-'}</p>
            <p className="text-xs text-blue-600 mt-1">Selesai{selectedExam ? '' : ' (pilih ujian)'}</p>
          </CardContent>
        </Card>
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6 text-center">
            <Timer className="w-5 h-5 text-orange-600 mx-auto mb-1" />
            <p className="text-3xl font-bold text-orange-700">{avgProgress}%</p>
            <p className="text-xs text-orange-600 mt-1">Rata-rata Progres</p>
          </CardContent>
        </Card>
        <Card className={totalViolations > 0 ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-gray-50'}>
          <CardContent className="pt-6 text-center">
            <AlertTriangle className={`w-5 h-5 mx-auto mb-1 ${totalViolations > 0 ? 'text-red-600' : 'text-gray-400'}`} />
            <p className={`text-3xl font-bold ${totalViolations > 0 ? 'text-red-700' : 'text-gray-500'}`}>{totalViolations}</p>
            <p className={`text-xs mt-1 ${totalViolations > 0 ? 'text-red-600' : 'text-gray-500'}`}>Total Pelanggaran</p>
          </CardContent>
        </Card>
      </div>

      {/* Ujian Sedang Berlangsung */}
      {activeExams.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-600 animate-pulse" /> Ujian Sedang Berlangsung
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeExams.map(e => {
              const subj = getSubject(e.mata_pelajaran_id);
              const cls = getClass(e.kelas_id);
              const working = liveResults.filter(r => r.ujian_id === e.id).length;
              return (
                <Card
                  key={e.id}
                  className={`cursor-pointer hover:shadow-md transition-shadow ${selectedExam === e.id ? 'border-emerald-400 ring-1 ring-emerald-300' : 'border-emerald-200'}`}
                  onClick={() => setSelectedExam(e.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-gray-800 truncate">{e.judul_ujian}</p>
                        <p className="text-xs text-gray-500 truncate">{subj ? formatSubjectLabel(subj, teachers, isAdmin) : 'Mata Pelajaran'}</p>
                        <p className="text-xs text-gray-400">{cls?.nama_kelas || classWord}</p>
                      </div>
                      <Badge className="bg-emerald-100 text-emerald-700 text-xs flex-shrink-0">{working} aktif</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                      <Clock className="w-3 h-3" /> {e.durasi} menit · {e.jumlah_soal || 0} soal
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Tabel Peserta Live */}
      <Card>
        <CardContent className="pt-6">
          {filteredLive.length === 0 ? (
            <div className="text-center py-14">
              <Activity className="w-14 h-14 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">Belum ada {studentWord.toLowerCase()} yang sedang mengerjakan ujian</p>
              <p className="text-xs text-gray-400 mt-1">Tabel akan terisi otomatis saat peserta memulai ujian</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    <th className="text-left px-3 py-3 font-semibold text-gray-600">No</th>
                    <th className="text-left px-3 py-3 font-semibold text-gray-600">Nama {studentWord}</th>
                    <th className="text-left px-3 py-3 font-semibold text-gray-600">{classWord}</th>
                    <th className="text-left px-3 py-3 font-semibold text-gray-600">Mata Pelajaran</th>
                    <th className="text-left px-3 py-3 font-semibold text-gray-600">Mulai</th>
                    <th className="text-center px-3 py-3 font-semibold text-gray-600">Berjalan</th>
                    <th className="text-center px-3 py-3 font-semibold text-gray-600">Sisa</th>
                    <th className="text-center px-3 py-3 font-semibold text-gray-600">Progres</th>
                    <th className="text-center px-3 py-3 font-semibold text-gray-600">Pelanggaran</th>
                    <th className="text-center px-3 py-3 font-semibold text-gray-600">Status</th>
                    <th className="text-center px-3 py-3 font-semibold text-gray-600">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLive.map((r, idx) => {
                    const student = getStudent(r.siswa_id);
                    const exam = getExam(r.ujian_id);
                    const subj = getSubject(exam?.mata_pelajaran_id);
                    const kelas = getClass(student?.kelas_id);
                    const elapsed = elapsedOf(r);
                    const remaining = exam?.durasi ? exam.durasi * 60 - elapsed : null;
                    const progress = progressOf(r);
                    const state = rowState(r);
                    const violations = r.jumlah_pelanggaran || 0;
                    return (
                      <tr key={r.id} className="border-b hover:bg-gray-50">
                        <td className="px-3 py-3 text-gray-500">{idx + 1}</td>
                        <td className="px-3 py-3 font-medium">{student?.nama || 'Tidak Diketahui'}</td>
                        <td className="px-3 py-3 text-gray-600">{kelas?.nama_kelas || '-'}</td>
                        <td className="px-3 py-3 text-gray-600">{subj ? formatSubjectLabel(subj, teachers, isAdmin) : '-'}</td>
                        <td className="px-3 py-3 text-gray-500 text-xs">
                          {r.waktu_mulai ? new Date(r.waktu_mulai).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-'}
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-gray-700">{formatDuration(elapsed)}</td>
                        <td className={`px-3 py-3 text-center font-mono font-semibold ${remaining !== null && remaining < 300 ? 'text-red-600' : 'text-gray-700'}`}>
                          {remaining !== null ? formatDuration(Math.max(0, remaining)) : '-'}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2 min-w-[110px]">
                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500 transition-all" style={{ width: `${progress}%` }} />
                            </div>
                            <span className="text-xs text-gray-600 font-semibold w-9 text-right">{progress}%</span>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-center">
                          {violations > 0 ? (
                            <Badge className="bg-red-100 text-red-700 text-xs">{violations}x</Badge>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <Badge className={state.cls + ' text-xs'}>{state.label}</Badge>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center justify-center gap-1">
                            {violations > 0 && (
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setLogTarget(r)}>
                                <Eye className="w-3.5 h-3.5" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-2 text-xs border-red-200 text-red-600 hover:bg-red-50"
                              onClick={() => setResetTarget(r)}
                            >
                              <RotateCcw className="w-3.5 h-3.5 mr-1" /> Reset
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reset Confirm */}
      <AlertDialog open={!!resetTarget} onOpenChange={(open) => !open && setResetTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset Ujian Peserta</AlertDialogTitle>
            <AlertDialogDescription>
              Reset ujian untuk <b>{resetTarget && getStudent(resetTarget.siswa_id)?.nama}</b>?
              Hasil pengerjaan saat ini akan dihapus dan peserta dapat mengulang ujian dari awal.
              Gunakan fitur ini bila peserta terdeteksi berpindah tab/window.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmReset} className="bg-red-600 hover:bg-red-700">
              Reset Ujian
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Log Pelanggaran */}
      <Dialog open={!!logTarget} onOpenChange={(open) => !open && setLogTarget(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              Log Pelanggaran
            </DialogTitle>
          </DialogHeader>
          {logTarget && (() => {
            const student = getStudent(logTarget.siswa_id);
            const logs = parseLogs(logTarget.log_pelanggaran);
            return (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="font-semibold">{student?.nama || 'Tidak Diketahui'}</p>
                  <p className="text-sm text-gray-500">NIS: {student?.nis || '-'}</p>
                  <p className="text-sm text-red-600 mt-1 font-medium">
                    Total {logTarget.jumlah_pelanggaran || 0} kali pindah tab/window
                  </p>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {logs.length === 0 ? (
                    <p className="text-gray-500 text-sm text-center py-4">Tidak ada log detail</p>
                  ) : (
                    logs.map((log, idx) => (
                      <div key={idx} className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-lg p-3">
                        <div className="w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-red-700">Pindah Tab/Window</p>
                          <p className="text-xs text-gray-500">
                            {new Date(log.waktu).toLocaleString('id-ID', {
                              day: '2-digit', month: 'long', year: 'numeric',
                              hour: '2-digit', minute: '2-digit', second: '2-digit',
                            })}
                          </p>
                          {log.soal_ke !== undefined && (
                            <p className="text-xs text-gray-500">Sedang di soal nomor: {log.soal_ke + 1}</p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}