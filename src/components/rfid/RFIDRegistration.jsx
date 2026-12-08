import React, { useState, useMemo, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Search, CreditCard, Fingerprint, Trash2, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function RFIDRegistration() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('siswa');
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [registerUser, setRegisterUser] = useState(null);
  const [tapping, setTapping] = useState(false);
  const tapTimer = useRef(null);

  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });

  const classMap = useMemo(() => Object.fromEntries(classes.map(c => [c.id, c.nama_kelas])), [classes]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (tab === 'siswa') {
      return students
        .filter(s => !s.tanggal_keluar)
        .filter(s => classFilter === 'all' || s.kelas_id === classFilter)
        .filter(s => !q || (s.nama || '').toLowerCase().includes(q) || (s.nis || '').includes(q));
    }
    return teachers
      .filter(t => t.status_aktif !== false)
      .filter(t => !q || (t.nama || '').toLowerCase().includes(q) || (t.nip || '').includes(q) || (t.nuptk || '').includes(q));
  }, [tab, search, classFilter, students, teachers]);

  const startRegister = (user) => setRegisterUser({ ...user, _type: tab });

  const waitForTap = async () => {
    setTapping(true);
    let attempts = 0;
    const poll = async () => {
      attempts++;
      try {
        const res = await base44.functions.invoke('rfidProxy', { action: 'poll_rfid_tap' });
        if (res.status === 'TAP' && res.rfid_uid) {
          await saveRfid(res.rfid_uid);
          return;
        }
      } catch {}
      if (attempts < 30) {
        tapTimer.current = setTimeout(poll, 1000);
      } else {
        setTapping(false);
        toast.error('Waktu menunggu kartu habis. Coba lagi.');
      }
    };
    poll();
  };

  const saveRfid = async (uid) => {
    try {
      const res = await base44.functions.invoke('rfidProxy', { action: 'register_rfid', user_type: registerUser._type, user_id: registerUser.id, rfid_uid: uid });
      if (res.status === 'BERHASIL') {
        toast.success(`RFID ${uid} berhasil diregistrasikan ke ${registerUser.nama}`);
        queryClient.invalidateQueries({ queryKey: ['students'] });
        queryClient.invalidateQueries({ queryKey: ['teachers'] });
        setRegisterUser(null);
      } else {
        toast.error(res.error || 'Gagal registrasi RFID');
      }
    } catch (e) {
      toast.error(e.message || 'Gagal registrasi RFID');
    } finally {
      setTapping(false);
    }
  };

  const cancelTap = () => {
    if (tapTimer.current) clearTimeout(tapTimer.current);
    setTapping(false);
  };

  const deleteRfid = async (user) => {
    if (!confirm(`Hapus RFID ${user.nama}?`)) return;
    try {
      await base44.functions.invoke('rfidProxy', { action: 'delete_rfid', user_type: tab, user_id: user.id });
      toast.success('RFID berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
    } catch (e) {
      toast.error(e.message || 'Gagal menghapus RFID');
    }
  };

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex gap-2">
            <Button size="sm" variant={tab === 'siswa' ? 'default' : 'outline'} onClick={() => setTab('siswa')}>Siswa</Button>
            <Button size="sm" variant={tab === 'guru' ? 'default' : 'outline'} onClick={() => setTab('guru')}>Guru</Button>
          </div>
          <div className="flex flex-wrap gap-2 flex-1 justify-end">
            {tab === 'siswa' && (
              <select value={classFilter} onChange={e => setClassFilter(e.target.value)} className="px-3 py-2 text-sm border rounded-lg">
                <option value="all">Semua Kelas</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.nama_kelas}</option>)}
              </select>
            )}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama / NIS / NIP..." className="pl-9 w-56" />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="py-2 px-2">Nama</th>
                <th className="py-2 px-2">{tab === 'siswa' ? 'NIS' : 'NIP'}</th>
                <th className="py-2 px-2">{tab === 'siswa' ? 'Kelas' : 'Jabatan'}</th>
                <th className="py-2 px-2">RFID</th>
                <th className="py-2 px-2">Fingerprint</th>
                <th className="py-2 px-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 100).map(u => (
                <tr key={u.id} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-2 font-medium text-gray-800">{u.nama}</td>
                  <td className="py-2 px-2 text-gray-600">{tab === 'siswa' ? (u.nis || u.nisn || '-') : (u.nip || u.nuptk || '-')}</td>
                  <td className="py-2 px-2 text-gray-600">{tab === 'siswa' ? (classMap[u.kelas_id] || '-') : (u.jabatan || '-')}</td>
                  <td className="py-2 px-2">
                    {u.rfid_uid ? <Badge className="bg-emerald-100 text-emerald-700"><CreditCard className="w-3 h-3 mr-1" />{u.rfid_uid}</Badge> : <Badge variant="outline">Belum</Badge>}
                  </td>
                  <td className="py-2 px-2">
                    {u.fingerprint_id ? <Badge className="bg-purple-100 text-purple-700"><Fingerprint className="w-3 h-3 mr-1" />{u.fingerprint_id}</Badge> : <Badge variant="outline">Belum</Badge>}
                  </td>
                  <td className="py-2 px-2 text-right">
                    <div className="flex justify-end gap-1">
                      {!u.rfid_uid ? (
                        <Button size="sm" variant="outline" onClick={() => startRegister(u)}><CreditCard className="w-3 h-3 mr-1" />Reg RFID</Button>
                      ) : (
                        <Button size="sm" variant="ghost" onClick={() => deleteRfid(u)}><Trash2 className="w-3 h-3 mr-1 text-red-500" />Hapus</Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-gray-400">Tidak ada data</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>

      <Dialog open={!!registerUser} onOpenChange={(o) => { if (!o) { cancelTap(); setRegisterUser(null); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrasi RFID — {registerUser?.nama}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center py-6">
            {!tapping ? (
              <>
                <CreditCard className="w-16 h-16 text-cyan-500 mb-4" />
                <p className="text-sm text-gray-600 mb-4 text-center">Klik mulai, lalu tempelkan kartu RFID pada mesin E-DIAJAR V6.3.</p>
                <Button onClick={waitForTap}><CreditCard className="w-4 h-4 mr-2" />Mulai — Tempelkan Kartu</Button>
              </>
            ) : (
              <>
                <Loader2 className="w-16 h-16 text-cyan-500 mb-4 animate-spin" />
                <p className="text-sm font-semibold text-gray-700 mb-2">Silakan tempelkan kartu RFID pada mesin...</p>
                <p className="text-xs text-gray-400 mb-4">Menunggu kartu (max 30 detik)</p>
                <Button variant="outline" onClick={() => { cancelTap(); setRegisterUser(null); }}>Batal</Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}