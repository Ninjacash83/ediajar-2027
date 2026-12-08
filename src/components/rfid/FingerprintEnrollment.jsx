import React, { useState, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Fingerprint, Trash2, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

const STEPS = [
  'Menunggu mesin', 'Mesin siap', 'Menunggu RFID', 'RFID terdeteksi',
  'Tempelkan jari pertama', 'Angkat jari', 'Tempelkan jari kedua',
  'Memproses fingerprint', 'Fingerprint berhasil', 'Menyimpan data', 'Selesai',
];

export default function FingerprintEnrollment() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('siswa');
  const [selected, setSelected] = useState(null);
  const [enrolling, setEnrolling] = useState(false);
  const [progress, setProgress] = useState(-1);
  const [status, setStatus] = useState(null);
  const pollTimer = useRef(null);

  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const classMap = Object.fromEntries(classes.map(c => [c.id, c.nama_kelas]));

  const list = tab === 'siswa' ? students.filter(s => !s.tanggal_keluar) : teachers.filter(t => t.status_aktif !== false);

  const startEnroll = async () => {
    if (!selected) return;
    setEnrolling(true);
    setProgress(0);
    setStatus(null);
    try {
      const res = await base44.functions.invoke('rfidProxy', { action: 'enroll_fingerprint', user_type: tab, user_id: selected.id });
      if (res.status === 'BERHASIL') {
        toast.success(`Enrollment dimulai — Finger ID: ${res.finger_id}`);
        queryClient.invalidateQueries({ queryKey: ['students'] });
        queryClient.invalidateQueries({ queryKey: ['teachers'] });
        pollProgress();
      } else {
        toast.error(res.error || 'Gagal memulai enrollment');
        setEnrolling(false);
      }
    } catch (e) {
      toast.error(e.message || 'Gagal memulai enrollment');
      setEnrolling(false);
    }
  };

  const pollProgress = () => {
    let attempts = 0;
    const poll = async () => {
      attempts++;
      try {
        const res = await base44.functions.invoke('rfidProxy', { action: 'enroll_status', user_type: tab, user_id: selected?.id });
        if (res.status === 'progress') {
          const idx = STEPS.findIndex(s => (res.raw || '').includes(s));
          setProgress(idx >= 0 ? idx : progress + 1);
          if ((res.raw || '').includes('Selesai') || (res.raw || '').includes('berhasil')) {
            setStatus('success');
            setEnrolling(false);
            toast.success('Fingerprint berhasil diregistrasikan');
            return;
          }
        }
      } catch {}
      if (attempts < 60) {
        pollTimer.current = setTimeout(poll, 1500);
      } else {
        setStatus('timeout');
        setEnrolling(false);
        toast.error('Proses registrasi timeout');
      }
    };
    poll();
  };

  const cancelEnroll = () => {
    if (pollTimer.current) clearTimeout(pollTimer.current);
    setEnrolling(false);
    setProgress(-1);
  };

  const deleteFingerprint = async (user) => {
    if (!confirm(`Hapus fingerprint ${user.nama}?`)) return;
    try {
      await base44.functions.invoke('rfidProxy', { action: 'delete_fingerprint', user_type: tab, user_id: user.id, finger_id: user.fingerprint_id });
      toast.success('Fingerprint berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
    } catch (e) {
      toast.error(e.message || 'Gagal menghapus fingerprint');
    }
  };

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Fingerprint className="w-5 h-5 text-purple-600" />
          <h3 className="font-semibold text-gray-800">Registrasi Fingerprint</h3>
        </div>

        <div className="flex gap-2 mb-4">
          <Button size="sm" variant={tab === 'siswa' ? 'default' : 'outline'} onClick={() => { setTab('siswa'); setSelected(null); }}>Siswa</Button>
          <Button size="sm" variant={tab === 'guru' ? 'default' : 'outline'} onClick={() => { setTab('guru'); setSelected(null); }}>Guru</Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="max-h-80 overflow-y-auto border rounded-lg">
            {list.slice(0, 80).map(u => (
              <button key={u.id} onClick={() => setSelected(u)}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm border-b hover:bg-gray-50 ${selected?.id === u.id ? 'bg-purple-50' : ''}`}>
                <div className="text-left">
                  <p className="font-medium text-gray-800">{u.nama}</p>
                  <p className="text-xs text-gray-500">{tab === 'siswa' ? (classMap[u.kelas_id] || '-') : (u.jabatan || '-')}</p>
                </div>
                {u.fingerprint_id ? <Badge className="bg-purple-100 text-purple-700">FP: {u.fingerprint_id}</Badge> : <Badge variant="outline">Belum</Badge>}
              </button>
            ))}
          </div>

          <div className="flex flex-col items-center justify-center border rounded-lg p-6 min-h-80">
            {!selected ? (
              <p className="text-sm text-gray-400 text-center">Pilih {tab === 'siswa' ? 'siswa' : 'guru'} untuk memulai enrollment fingerprint</p>
            ) : enrolling ? (
              <>
                <Loader2 className="w-12 h-12 text-purple-500 mb-3 animate-spin" />
                <p className="font-semibold text-gray-800 mb-1">{selected.nama}</p>
                <p className="text-sm text-purple-600 mb-3">{progress >= 0 ? STEPS[progress] : 'Memulai...'} ({progress + 1}/11)</p>
                <div className="w-full max-w-xs bg-gray-100 rounded-full h-2 mb-4">
                  <div className="bg-purple-500 h-2 rounded-full transition-all" style={{ width: `${((progress + 1) / 11) * 100}%` }} />
                </div>
                <Button variant="outline" size="sm" onClick={cancelEnroll}>Batal</Button>
              </>
            ) : status === 'success' ? (
              <>
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-3" />
                <p className="font-semibold text-gray-800 mb-1">Fingerprint Terdaftar</p>
                <p className="text-sm text-gray-500 mb-3">{selected.nama}</p>
                <Button size="sm" onClick={() => setStatus(null)}>Selesai</Button>
              </>
            ) : status === 'timeout' ? (
              <>
                <XCircle className="w-12 h-12 text-red-500 mb-3" />
                <p className="font-semibold text-gray-800 mb-1">Registrasi Timeout</p>
                <Button size="sm" onClick={() => setStatus(null)}>Coba Lagi</Button>
              </>
            ) : (
              <>
                <Fingerprint className="w-12 h-12 text-purple-500 mb-3" />
                <p className="font-semibold text-gray-800 mb-1">{selected.nama}</p>
                <p className="text-xs text-gray-500 mb-3">{selected.fingerprint_id ? `FP terdaftar: ${selected.fingerprint_id}` : 'Belum punya fingerprint'}</p>
                <Button size="sm" onClick={startEnroll} className="mb-2"><Fingerprint className="w-3 h-3 mr-1" />Enroll Fingerprint</Button>
                {selected.fingerprint_id && <Button size="sm" variant="ghost" onClick={() => deleteFingerprint(selected)}><Trash2 className="w-3 h-3 mr-1 text-red-500" />Hapus Fingerprint</Button>}
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}