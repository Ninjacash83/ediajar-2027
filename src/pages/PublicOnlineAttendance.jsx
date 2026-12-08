import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle, Clock, AlertCircle, Video, ExternalLink, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function PublicOnlineAttendance() {
  const urlParams = new URLSearchParams(window.location.search);
  const sessionId = urlParams.get('session_id');
  const { studentWord } = useSchoolTerminology();

  const [step, setStep] = useState('form'); // form | success | closed
  const [formData, setFormData] = useState({
    siswa_nama: '',
    siswa_nis: '',
    status: 'Hadir',
    keterangan: ''
  });

  // Prefill dari localStorage identity
  useEffect(() => {
    try {
      const saved = localStorage.getItem('app_identity');
      const id = saved ? JSON.parse(saved) : null;
      if (id?.name) setFormData(f => ({ ...f, siswa_nama: id.name }));
      if (id?.nis) setFormData(f => ({ ...f, siswa_nis: id.nis }));
    } catch {}
  }, []);

  const { data: sessionData, isLoading: loadingSession } = useQuery({
    queryKey: ['onlineSession', sessionId],
    queryFn: async () => {
      if (!sessionId) return null;
      const results = await base44.entities.OnlineSession.filter({ id: sessionId });
      return results[0] || null;
    },
    enabled: !!sessionId
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: existingAttendances = [] } = useQuery({
    queryKey: ['onlineAttendances', sessionId],
    queryFn: () => base44.entities.OnlineAttendance.filter({ sesi_id: sessionId }),
    enabled: !!sessionId
  });

  const queryClient = useQueryClient();

  const submitMutation = useMutation({
    mutationFn: (data) => base44.entities.OnlineAttendance.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onlineAttendances'] });
      setStep('success');
    }
  });

  const isSessionOpen = () => {
    if (!sessionData) return false;
    if (sessionData.status === 'Selesai') return false;
    if (sessionData.status === 'Berlangsung') return true;

    // Cek batas waktu jika status Dijadwalkan
    const now = new Date();
    const sessionDate = new Date(`${sessionData.tanggal_sesi}T${sessionData.jam_mulai}`);
    const diffMinutes = (now - sessionDate) / (1000 * 60);
    return diffMinutes >= 0 && diffMinutes <= (sessionData.batas_waktu_absen_menit || 15);
  };

  const alreadySubmitted = () => {
    if (!formData.siswa_nis && !formData.siswa_nama) return false;
    return existingAttendances.some(a =>
      (a.siswa_nis && a.siswa_nis === formData.siswa_nis) ||
      (a.siswa_nama && a.siswa_nama.toLowerCase() === formData.siswa_nama.toLowerCase())
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.siswa_nama.trim()) return toast.error('Nama harus diisi');

    if (alreadySubmitted()) {
      return toast.error('Kamu sudah mengisi absen untuk sesi ini!');
    }

    const now = new Date();
    submitMutation.mutate({
      sesi_id: sessionId,
      siswa_nama: formData.siswa_nama.trim(),
      siswa_nis: formData.siswa_nis.trim(),
      mata_pelajaran_id: sessionData?.mata_pelajaran_id || '',
      kelas_id: sessionData?.kelas_id || '',
      tanggal_sesi: sessionData?.tanggal_sesi || now.toISOString().split('T')[0],
      waktu_absen: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      status: formData.status,
      keterangan: formData.keterangan,
      konfirmasi_tugas: false
    });
  };

  const subjectName = subjects.find(s => s.id === sessionData?.mata_pelajaran_id)?.nama_mapel || '';
  const className = classes.find(c => c.id === sessionData?.kelas_id)?.nama_kelas || '';

  if (!sessionId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-gray-800">Link tidak valid</h2>
            <p className="text-gray-500 text-sm mt-1">Scan QR Code dari gurumu untuk mengisi absen.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loadingSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!sessionData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-gray-800">Sesi tidak ditemukan</h2>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl">
          <CardContent className="p-8 text-center space-y-4">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-green-800">Absen Berhasil!</h2>
            <p className="text-green-700 font-medium">{formData.siswa_nama}</p>
            <div className="bg-white rounded-xl p-4 text-left space-y-2 text-sm">
              <p><span className="text-gray-500">Sesi:</span> <span className="font-semibold">{sessionData.judul_sesi}</span></p>
              <p><span className="text-gray-500">Mapel:</span> <span className="font-semibold">{subjectName}</span></p>
              <p><span className="text-gray-500">Tanggal:</span> <span className="font-semibold">{sessionData.tanggal_sesi}</span></p>
              <p><span className="text-gray-500">Status:</span> <span className="font-semibold text-green-600">{formData.status}</span></p>
            </div>
            {sessionData.link_meeting && (
              <a href={sessionData.link_meeting} target="_blank" rel="noreferrer">
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  <ExternalLink className="w-4 h-4 mr-2" /> Masuk ke Ruang Meeting
                </Button>
              </a>
            )}
            <p className="text-xs text-gray-400">Jangan lupa kerjakan tugas yang diberikan!</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const sessionClosed = sessionData.status === 'Selesai';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="hidden lg:block fixed top-6 left-6">
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-2 text-blue-700 hover:text-blue-900 bg-white shadow rounded-lg px-4 py-2 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>
      </div>
      <Card className="w-full max-w-md shadow-xl">
        <CardContent className="p-0">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-xl p-6 text-white text-center">
            <Video className="w-10 h-10 mx-auto mb-2 opacity-90" />
            <h1 className="text-xl font-bold">{sessionData.judul_sesi}</h1>
            <p className="text-blue-100 text-sm mt-1">{subjectName} — {className}</p>
            <p className="text-blue-200 text-xs mt-1">
              📅 {sessionData.tanggal_sesi} &nbsp;⏰ {sessionData.jam_mulai}{sessionData.jam_selesai ? ` - ${sessionData.jam_selesai}` : ''}
            </p>
          </div>

          <div className="p-6">
            {sessionClosed ? (
              <div className="text-center py-6 space-y-3">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto" />
                <p className="font-semibold text-gray-700">Sesi telah selesai</p>
                <p className="text-sm text-gray-500">Absensi tidak lagi tersedia.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Nama Lengkap *</Label>
                  <Input
                    value={formData.siswa_nama}
                    onChange={e => setFormData({ ...formData, siswa_nama: e.target.value })}
                    placeholder="Masukkan nama lengkapmu..."
                    required
                  />
                </div>
                <div>
                  <Label>NIS (opsional)</Label>
                  <Input
                    value={formData.siswa_nis}
                    onChange={e => setFormData({ ...formData, siswa_nis: e.target.value })}
                    placeholder={`Nomor Induk ${studentWord}`}
                  />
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
                <Button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={submitMutation.isPending}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {submitMutation.isPending ? 'Menyimpan...' : 'Isi Absen Sekarang'}
                </Button>

                {sessionData.link_meeting && (
                  <a href={sessionData.link_meeting} target="_blank" rel="noreferrer" className="block">
                    <Button type="button" variant="outline" className="w-full border-blue-300 text-blue-600">
                      <ExternalLink className="w-4 h-4 mr-2" /> Buka Link Meeting
                    </Button>
                  </a>
                )}
              </form>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}