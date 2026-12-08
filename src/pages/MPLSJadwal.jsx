import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CalendarDays, Plus, Pencil, Trash2, Clock, MapPin, Printer } from 'lucide-react';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import useInitialClass from '@/hooks/useInitialClass';
import usePageLock from '@/components/utils/usePageLock';
import ProtectedPage from '@/components/ProtectedPage';
import StudentBackButton from '@/components/student/StudentBackButton';

const JENIS_OPTIONS = ['Materi', 'Kegiatan', 'Ice Breaking', 'Tour Sekolah', 'Upacara'];
const STATUS_OPTIONS = ['Terjadwal', 'Berlangsung', 'Selesai'];

const jenisColor = {
  'Materi': 'bg-blue-100 text-blue-700',
  'Kegiatan': 'bg-green-100 text-green-700',
  'Ice Breaking': 'bg-purple-100 text-purple-700',
  'Tour Sekolah': 'bg-orange-100 text-orange-700',
  'Upacara': 'bg-red-100 text-red-700',
};

const statusColor = {
  'Terjadwal': 'bg-gray-100 text-gray-600',
  'Berlangsung': 'bg-amber-100 text-amber-700',
  'Selesai': 'bg-green-100 text-green-700',
};

export default function MPLSJadwal() {
  const { classWord, isMadrasah } = useSchoolTerminology();
  const mplsLabel = isMadrasah ? 'MATAMUDA' : 'MPLS';
  const queryClient = useQueryClient();
  const [filterTanggal, setFilterTanggal] = useState('');
  const [filterJenis, setFilterJenis] = useState('all');
  const [filterKelas, setFilterKelas] = useState('all');
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nama_kegiatan: '', tanggal: '', jam_mulai: '', jam_selesai: '', jenis: 'Kegiatan', kelas_id: '', pic: '', lokasi: '', deskripsi: '', status: 'Terjadwal' });
  const { isViewOnly, canCreate, canEdit, canDelete } = usePageLock('mpls_jadwal');

  const { initialClassId, initialClasses, classes, schoolProfile } = useInitialClass();
  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  useEffect(() => {
    if (initialClassId && filterKelas === 'all') {
      setFilterKelas(initialClassId);
    }
  }, [initialClassId]);

  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['mplsActivities'],
    queryFn: () => base44.entities.MPLSActivity.list('-tanggal'),
  });

  const getClassName = (id) => classes.find(c => c.id === id)?.nama_kelas || '-';

  const filtered = activities.filter(a => {
    if (filterTanggal && a.tanggal !== filterTanggal) return false;
    if (filterJenis !== 'all' && a.jenis !== filterJenis) return false;
    if (filterKelas !== 'all' && a.kelas_id !== filterKelas) return false;
    return true;
  });

  const handlePrint = () => {
    const formatTanggalID = (tgl) => {
      if (!tgl) return '-';
      try { return new Date(tgl).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }); } catch { return tgl; }
    };
    const sortedFiltered = [...filtered].sort((a, b) => {
      const d = (a.tanggal || '').localeCompare(b.tanggal || '');
      if (d !== 0) return d;
      return (a.jam_mulai || '').localeCompare(b.jam_mulai || '');
    });
    const rows = sortedFiltered.map(a => [
      formatTanggalID(a.tanggal),
      `${a.jam_mulai || '-'} - ${a.jam_selesai || '-'}`,
      a.nama_kegiatan || '-',
      a.jenis || '-',
      a.kelas_id ? getClassName(a.kelas_id) : 'Semua',
      a.pic || '-',
      a.lokasi || '-',
      a.status || '-',
    ]);
    exportTableToPDF(
      `Jadwal ${mplsLabel}`,
      ['Tanggal', 'Waktu', 'Kegiatan', 'Jenis', classWord, 'PIC', 'Lokasi', 'Status'],
      rows,
      `Tanggal: ${filterTanggal || 'Semua'} • Jenis: ${filterJenis === 'all' ? 'Semua' : filterJenis} • ${classWord}: ${filterKelas === 'all' ? 'Semua' : getClassName(filterKelas)}`,
      '',
      schoolProfile
    );
  };

  const grouped = filtered.reduce((acc, a) => {
    const key = a.tanggal || 'Tanpa Tanggal';
    if (!acc[key]) acc[key] = [];
    acc[key].push(a);
    return acc;
  }, {});

  const openAdd = () => {
    setEditing(null);
    setForm({ nama_kegiatan: '', tanggal: '', jam_mulai: '', jam_selesai: '', jenis: 'Kegiatan', kelas_id: '', pic: '', lokasi: '', deskripsi: '', status: 'Terjadwal' });
    setShowDialog(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ ...item });
    setShowDialog(true);
  };

  const save = async () => {
    if (!form.nama_kegiatan || !form.tanggal) {
      toast.error(`Nama kegiatan dan tanggal wajib diisi`);
      return;
    }
    try {
      if (editing) {
        await base44.entities.MPLSActivity.update(editing.id, form);
        toast.success(`Kegiatan ${mplsLabel} diperbarui`);
      } else {
        await base44.entities.MPLSActivity.create(form);
        toast.success(`Kegiatan ${mplsLabel} ditambahkan`);
      }
      queryClient.invalidateQueries({ queryKey: ['mplsActivities'] });
      setShowDialog(false);
    } catch {
      toast.error('Gagal menyimpan');
    }
  };

  const remove = async (id) => {
    await base44.entities.MPLSActivity.delete(id);
    queryClient.invalidateQueries({ queryKey: ['mplsActivities'] });
    toast.success('Kegiatan dihapus');
  };

  return (
    <ProtectedPage title="Jadwal MPLS">
    <StudentBackButton />
    <div>
      <PageHeader
        title={`Jadwal ${mplsLabel}`}
        description={isMadrasah ? "Masa Ta'aruf Murid Madrasah — kelola jadwal kegiatan" : 'Masa Pengenalan Lingkungan Sekolah — kelola jadwal kegiatan'}
        actions={!isViewOnly && <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" /> Cetak PDF</Button>
          <Button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-1" /> Tambah Kegiatan</Button>
        </div>}
      />

      {!isViewOnly && (
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-sm font-medium mb-1 block">Tanggal</Label>
              <Select value={filterTanggal || 'all'} onValueChange={v => setFilterTanggal(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Semua Tanggal" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Tanggal</SelectItem>
                  {[...new Set(activities.map(a => a.tanggal).filter(Boolean))].sort().map(tgl => (
                    <SelectItem key={tgl} value={tgl}>
                      {new Date(tgl).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium mb-1 block">Jenis Kegiatan</Label>
              <Select value={filterJenis} onValueChange={setFilterJenis}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Jenis</SelectItem>
                  {JENIS_OPTIONS.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium mb-1 block">{classWord}</Label>
              <Select value={filterKelas} onValueChange={setFilterKelas}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua {classWord}</SelectItem>
                  {initialClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      {Object.keys(grouped).length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-400">
            <CalendarDays className="w-12 h-12 mx-auto mb-3 text-gray-200" />
            <p>Belum ada jadwal MPLS. Klik "Tambah Kegiatan" untuk membuat.</p>
          </CardContent>
        </Card>
      ) : (
        Object.keys(grouped).sort().map(tanggal => (
          <Card key={tanggal} className="mb-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-blue-600" />
                {new Date(tanggal).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                <Badge variant="outline" className="ml-auto">{grouped[tanggal].length} kegiatan</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-32">Waktu</TableHead>
                    <TableHead>Kegiatan</TableHead>
                    <TableHead>Jenis</TableHead>
                    <TableHead>{classWord}</TableHead>
                    <TableHead>PIC</TableHead>
                    <TableHead>Lokasi</TableHead>
                    <TableHead>Status</TableHead>
                    {!isViewOnly && <TableHead className="text-right">Aksi</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {grouped[tanggal].sort((a, b) => (a.jam_mulai || '').localeCompare(b.jam_mulai || '')).map(a => (
                    <TableRow key={a.id} className="hover:bg-gray-50">
                      <TableCell className="font-mono text-xs">
                        <Clock className="w-3 h-3 inline mr-1 text-gray-400" />
                        {a.jam_mulai || '-'} - {a.jam_selesai || '-'}
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-gray-800">{a.nama_kegiatan}</p>
                        {a.deskripsi && <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{a.deskripsi}</p>}
                      </TableCell>
                      <TableCell>
                        <Badge className={jenisColor[a.jenis] || 'bg-gray-100 text-gray-600'}>{a.jenis || '-'}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{a.kelas_id ? getClassName(a.kelas_id) : 'Semua'}</TableCell>
                      <TableCell className="text-sm">{a.pic || '-'}</TableCell>
                      <TableCell className="text-sm">
                        {a.lokasi ? <><MapPin className="w-3 h-3 inline mr-1 text-gray-400" />{a.lokasi}</> : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColor[a.status] || 'bg-gray-100'}>{a.status || 'Terjadwal'}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {!isViewOnly && <>
                          <Button variant="ghost" size="icon" onClick={() => openEdit(a)}><Pencil className="w-4 h-4 text-blue-500" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => remove(a.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                        </>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit Kegiatan ${mplsLabel}` : `Tambah Kegiatan ${mplsLabel}`}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
            <div className="md:col-span-2">
              <Label className="mb-1 block">Nama Kegiatan *</Label>
              <Input value={form.nama_kegiatan} onChange={e => setForm({ ...form, nama_kegiatan: e.target.value })} placeholder="Contoh: Pengenalan Lingkungan Sekolah" />
            </div>
            <div>
              <Label className="mb-1 block">Tanggal *</Label>
              <Input type="date" value={form.tanggal} onChange={e => setForm({ ...form, tanggal: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block">Jenis</Label>
              <Select value={form.jenis} onValueChange={v => setForm({ ...form, jenis: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {JENIS_OPTIONS.map(j => <SelectItem key={j} value={j}>{j}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1 block">Jam Mulai</Label>
              <Input type="time" value={form.jam_mulai || ''} onChange={e => setForm({ ...form, jam_mulai: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block">Jam Selesai</Label>
              <Input type="time" value={form.jam_selesai || ''} onChange={e => setForm({ ...form, jam_selesai: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block">{classWord} Target</Label>
              <Select value={form.kelas_id || 'all'} onValueChange={v => setForm({ ...form, kelas_id: v === 'all' ? '' : v })}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Semua" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua {classWord}</SelectItem>
                  {initialClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1 block">Penanggung Jawab</Label>
              <Select value={form.pic || 'all'} onValueChange={v => setForm({ ...form, pic: v === 'all' ? '' : v })}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Pilih" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">—</SelectItem>
                  {teachers.map(t => <SelectItem key={t.id} value={t.nama}>{t.nama}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Label className="mb-1 block">Lokasi</Label>
              <Input value={form.lokasi || ''} onChange={e => setForm({ ...form, lokasi: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <Label className="mb-1 block">Deskripsi</Label>
              <Input value={form.deskripsi || ''} onChange={e => setForm({ ...form, deskripsi: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block">Status</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Batal</Button>
            <Button onClick={save} className="bg-blue-600 hover:bg-blue-700">Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </ProtectedPage>
  );
}