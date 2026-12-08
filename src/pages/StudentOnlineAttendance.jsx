import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, Video, ExternalLink, ArrowLeft, Clock, BookOpen, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const STORAGE_KEY = 'app_identity';

export default function StudentOnlineAttendance() {
  const navigate = useNavigate();
  const [identity, setIdentity] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [formData, setFormData] = useState({ status: 'Hadir', keterangan: '' });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const id = saved ? JSON.parse(saved) : null;
      if (id?.type === 'Siswa') setIdentity(id);
    } catch {}
  }, []);

  // Ambil data siswa untuk mendapatkan kelas_id
  const { data: currentStudent } = useQuery({
    queryKey: ['studentData', identity?.id],
    queryFn: async () => {
      const result = await base44.entities.Student.filter({ id: identity.id });
      return result[0] || null;
    },
    enabled: !!identity?.id,
  });

  const { data: allSessions = [], isLoading, refetch } = useQuery({
    queryKey: ['activeOnlineSessions'],
    queryFn: async () => {
      const sessions = await base44.entities.OnlineSession.filter({ status: 'Berlangsung' });
      return sessions;
    },
    refetchInterval: 30000,
  });

  // Filter sesi sesuai kelas siswa
  const activeSessions = allSessions.filter(s =>
    !currentStudent?.kelas_id || !s.kelas_id || s.kelas_id === currentStudent.kelas_id
  );

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: existingAttendances = [] } = useQuery({
    queryKey: ['onlineAttendances', selectedSession?.id],
    queryFn: () => base44.entities.OnlineAttendance.filter({ sesi_id: selectedSession?.id }),
    enabled: !!selectedSession?.id,
  });

  const queryClient = useQueryClient();

  const submitMutation = useMutation({
    mutationFn: (data) => base44.entities.OnlineAttendance.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onlineAttendances'] });
      setSubmitted(true);
    },
  });

  const alreadySubmitted = existingAttendances.some(a =>
    (identity?.id && a.siswa_id === identity.id) ||
    (identity?.name && a.siswa_nama?.toLowerCase() === identity.name.toLowerCase())
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (alreadySubmitted) return toast.error('Kamu sudah mengisi absen untuk sesi ini!');

    const now = new Date();
    submitMutation.mutate({
      sesi_id: selectedSession.id,
      siswa_id: identity?.id || '',
      siswa_nama: identity?.name || '',
      siswa_nis: identity?.nis || '',
      mata_pelajaran_id: selectedSession.mata_pelajaran_id || '',
      kelas_id: selectedSession.kelas_id || '',
      tanggal_sesi: selectedSession.tanggal_sesi || now.toISOString().split('T')[0],
      waktu_absen: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      status: formData.status,
      keterangan: formData.keterangan,
      konfirmasi_tugas: false,
    });
  };

  const subjectName = (id) => subjects.find(s => s.id === id)?.nama_mapel || '';
  const className = (id) => classes.find(c => c.id === id)?.nama_kelas || '';

  // Success screen
  if (submitted && selectedSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl">
          <CardContent className="p-8 text-center space-y-4">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-green-800">Absen Berhasil!</h2>
            <p className="text-green-700 font-medium">{identity?.name}</p>
            <div className="bg-white rounded-xl p-4 text-left space-y-2 text-sm">
              <p><span className="text-gray-500">Sesi:</span> <span className="font-semibold">{selectedSession.judul_sesi}</span></p>
              <p><span className="text-gray-500">Mapel:</span> <span className="font-semibold">{subjectName(selectedSession.mata_pelajaran_id)}</span></p>
              <p><span className="text-gray-500">Status:</span> <span className="font-semibold text-green-600">{formData.status}</span></p>
            </div>
            {selectedSession.link_meeting && (
              <a href={selectedSession.link_meeting} target="_blank" rel="noreferrer">
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  <ExternalLink className="w-4 h-4 mr-2" /> Masuk ke Ruang Meeting
                </Button>
              </a>
            )}
            <Button variant="outline" className="w-full" onClick={() => { setSubmitted(false); setSelectedSession(null); }}>
              Kembali ke Daftar Sesi
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Form absen
  if (selectedSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="hidden lg:block fixed top-6 left-6">
          <button
            onClick={() => setSelectedSession(null)}
            className="flex items-center gap-2 text-blue-700 hover:text-blue-900 bg-white shadow rounded-lg px-4 py-2 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>
        </div>
        <Card className="w-full max-w-md shadow-xl">
          <CardContent className="p-0">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-xl p-6 text-white text-center">
              <Video className="w-10 h-10 mx-auto mb-2 opacity-90" />
              <h1 className="text-xl font-bold">{selectedSession.judul_sesi}</h1>
              <p className="text-blue-100 text-sm mt-1">
                {subjectName(selectedSession.mata_pelajaran_id)} — {className(selectedSession.kelas_id)}
              </p>
              <p className="text-blue-200 text-xs mt-1">
                📅 {selectedSession.tanggal_sesi} &nbsp;⏰ {selectedSession.jam_mulai}
                {selectedSession.jam_selesai ? ` - ${selectedSession.jam_selesai}` : ''}
              </p>
            </div>
            <div className="p-6">
              {alreadySubmitted ? (
                <div className="text-center py-6 space-y-3">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
                  <p className="font-semibold text-gray-700">Kamu sudah mengisi absen untuk sesi ini</p>
                  <Button variant="outline" onClick={() => setSelectedSession(null)}>Kembali</Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="bg-blue-50 rounded-lg px-4 py-3 text-sm text-blue-800">
                    Mengisi sebagai: <span className="font-semibold">{identity?.name}</span>
                  </div>
                  <div>
                    <Label>Status Kehadiran *</Label>
                    <Select value={formData.status} onValueChange={v => setFormData({ ...formData, status: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Hadir">✅ Hadir</SelectItem>
                        <SelectItem value="Izin">📋 Izin</SelectItem>
                        <SelectItem value="Sakit">🤒 Sakit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {(formData.status === 'Izin' || formData.status === 'Sakit') && (
                    <div>
                      <Label>Keterangan</Label>
                      <Textarea
                        value={formData.keterangan}
                        onChange={e => setFormData({ ...formData, keterangan: e.target.value })}
                        rows={2}
                        placeholder="Tulis keteranganmu..."
                      />
                    </div>
                  )}
                  <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={submitMutation.isPending}>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    {submitMutation.isPending ? 'Menyimpan...' : 'Isi Absen Sekarang'}
                  </Button>
                  {selectedSession.link_meeting && (
                    <a href={selectedSession.link_meeting} target="_blank" rel="noreferrer" className="block">
                      <Button type="button" variant="outline" className="w-full border-blue-300 text-blue-600">
                        <ExternalLink className="w-4 h-4 mr-2" /> Buka Link Meeting
                      </Button>
                    </a>
                  )}
                  <button type="button" onClick={() => setSelectedSession(null)} className="w-full text-sm text-gray-400 hover:text-gray-600 py-1 lg:hidden">
                    ← Kembali
                  </button>
                </form>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Daftar sesi aktif
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-md mx-auto">
        {/* Back button desktop */}
        <div className="hidden lg:flex mb-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-blue-700 hover:text-blue-900 bg-white shadow rounded-lg px-4 py-2 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>
        </div>

        {/* Mobile back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-blue-700 mb-4 text-sm font-medium lg:hidden">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Kehadiran Online</h1>
            <p className="text-gray-500 text-sm">Pilih sesi yang sedang berlangsung</p>
          </div>
          <button onClick={() => refetch()} className="p-2 rounded-full bg-white shadow text-blue-600 hover:bg-blue-50 transition-colors" title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
          </div>
        ) : activeSessions.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-600">Tidak ada sesi aktif saat ini</p>
              <p className="text-gray-400 text-sm mt-1">Silakan coba lagi nanti</p>
              <Button variant="outline" className="mt-4" onClick={() => refetch()}>
                <RefreshCw className="w-4 h-4 mr-2" /> Refresh
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {activeSessions.map(session => (
              <Card
                key={session.id}
                className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-green-500"
                onClick={() => { setSelectedSession(session); setSubmitted(false); setFormData({ status: 'Hadir', keterangan: '' }); }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 text-sm leading-tight">{session.judul_sesi}</h3>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                        <BookOpen className="w-3 h-3" />
                        {subjectName(session.mata_pelajaran_id)}
                        {session.kelas_id && <span>— {className(session.kelas_id)}</span>}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                        <Clock className="w-3 h-3" />
                        {session.jam_mulai}{session.jam_selesai ? ` - ${session.jam_selesai}` : ''}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <Badge className="bg-green-100 text-green-700 text-xs">Berlangsung</Badge>
                      <span className="text-blue-600 text-xs font-medium">Isi Absen →</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}