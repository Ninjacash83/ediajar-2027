import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Users, Plus, Search, Trash2, BookOpen, Calendar, Clock, Printer } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import VisitorTopChart from '@/components/library/VisitorTopChart';

const KEPERLUAN_COLOR = {
  'Membaca': 'bg-blue-100 text-blue-700',
  'Meminjam Buku': 'bg-green-100 text-green-700',
  'Mengembalikan Buku': 'bg-orange-100 text-orange-700',
  'Belajar': 'bg-purple-100 text-purple-700',
  'Lainnya': 'bg-gray-100 text-gray-700',
};

const TIPE_COLOR = {
  'Siswa': 'bg-indigo-100 text-indigo-700',
  'Guru': 'bg-teal-100 text-teal-700',
  'Karyawan': 'bg-yellow-100 text-yellow-700',
  'Umum': 'bg-pink-100 text-pink-700',
};

export default function LibraryVisitorBook() {
  const { isViewOnly } = usePageLock('library_visitor_book');
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    tanggal: format(new Date(), 'yyyy-MM-dd'),
    nama: '',
    tipe_pengunjung: 'Siswa',
    kelas: '',
    keperluan: 'Membaca',
    jam_masuk: format(new Date(), 'HH:mm'),
    jam_keluar: '',
    keterangan: '',
  });

  const { data: visitors = [], isLoading } = useQuery({
    queryKey: ['libraryVisitors'],
    queryFn: () => base44.entities.LibraryVisitor.list('-tanggal', 200),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.LibraryVisitor.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['libraryVisitors'] });
      setShowForm(false);
      setForm({ tanggal: format(new Date(), 'yyyy-MM-dd'), nama: '', tipe_pengunjung: 'Siswa', kelas: '', keperluan: 'Membaca', jam_masuk: format(new Date(), 'HH:mm'), jam_keluar: '', keterangan: '' });
      toast.success('Data pengunjung berhasil disimpan');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.LibraryVisitor.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['libraryVisitors'] });
      toast.success('Data pengunjung dihapus');
    },
  });

  const filtered = visitors.filter(v => {
    const matchSearch = v.nama?.toLowerCase().includes(search.toLowerCase()) || v.kelas?.toLowerCase().includes(search.toLowerCase());
    const matchDate = !filterDate || v.tanggal === filterDate;
    return matchSearch && matchDate;
  });

  // Stats
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayVisitors = visitors.filter(v => v.tanggal === todayStr);
  const totalThisMonth = visitors.filter(v => v.tanggal?.startsWith(format(new Date(), 'yyyy-MM'))).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nama) return toast.error('Nama wajib diisi');
    createMutation.mutate(form);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Buku Pengunjung Perpustakaan</h1>
          <p className="text-gray-500 text-sm mt-1">Catat setiap kunjungan ke perpustakaan</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              const headers = ['No', 'Tanggal', 'Nama', 'Tipe', 'Kelas', 'Keperluan', 'Jam Masuk', 'Jam Keluar'];
              const rows = filtered.map((v, i) => [
                i + 1,
                v.tanggal ? format(new Date(v.tanggal), 'dd/MM/yyyy') : '-',
                v.nama,
                v.tipe_pengunjung,
                v.kelas || '-',
                v.keperluan,
                v.jam_masuk || '-',
                v.jam_keluar || '-',
              ]);
              exportTableToPDF('Buku Pengunjung Perpustakaan', headers, rows);
            }}
            className="border-teal-600 text-teal-600 hover:bg-teal-50"
          >
            <Printer className="w-4 h-4 mr-2" /> Cetak PDF
          </Button>
          {!isViewOnly && (
            <Button onClick={() => setShowForm(true)} className="bg-teal-600 hover:bg-teal-700">
              <Plus className="w-4 h-4 mr-2" /> Tambah Pengunjung
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-teal-500 to-teal-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-teal-200" />
              <div>
                <p className="text-teal-100 text-sm">Pengunjung Hari Ini</p>
                <p className="text-2xl font-bold">{todayVisitors.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8 text-blue-200" />
              <div>
                <p className="text-blue-100 text-sm">Pengunjung Bulan Ini</p>
                <p className="text-2xl font-bold">{totalThisMonth}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-purple-200" />
              <div>
                <p className="text-purple-100 text-sm">Total Kunjungan</p>
                <p className="text-2xl font-bold">{visitors.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Visitors Chart */}
      <VisitorTopChart visitors={visitors} />

      {/* Filter */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <Input placeholder="Cari nama / kelas..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="md:w-48" />
          {filterDate && <Button variant="outline" onClick={() => setFilterDate('')}>Reset</Button>}
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base text-gray-700">Data Pengunjung ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-gray-400">Memuat data...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-gray-400">Belum ada data pengunjung</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left p-3 font-semibold text-gray-600">No</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Tanggal</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Nama</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Tipe</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Kelas</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Keperluan</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Jam Masuk</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Jam Keluar</th>
                    <th className="text-left p-3 font-semibold text-gray-600">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((v, i) => (
                    <tr key={v.id} className="border-b hover:bg-gray-50 transition-colors">
                      <td className="p-3 text-gray-500">{i + 1}</td>
                      <td className="p-3 text-gray-700">{v.tanggal ? format(new Date(v.tanggal), 'dd MMM yyyy', { locale: id }) : '-'}</td>
                      <td className="p-3 font-medium text-gray-800">{v.nama}</td>
                      <td className="p-3"><Badge className={`${TIPE_COLOR[v.tipe_pengunjung] || 'bg-gray-100 text-gray-700'} border-0 text-xs`}>{v.tipe_pengunjung}</Badge></td>
                      <td className="p-3 text-gray-600">{v.kelas || '-'}</td>
                      <td className="p-3"><Badge className={`${KEPERLUAN_COLOR[v.keperluan] || 'bg-gray-100 text-gray-700'} border-0 text-xs`}>{v.keperluan}</Badge></td>
                      <td className="p-3 text-gray-600">{v.jam_masuk || '-'}</td>
                      <td className="p-3 text-gray-600">{v.jam_keluar || '-'}</td>
                      <td className="p-3">
                        {!isViewOnly && (
                          <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => deleteMutation.mutate(v.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Tambah Data Pengunjung</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Tanggal</label>
                <Input type="date" value={form.tanggal} onChange={e => setForm({...form, tanggal: e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Tipe Pengunjung</label>
                <Select value={form.tipe_pengunjung} onValueChange={v => setForm({...form, tipe_pengunjung: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Siswa','Guru','Karyawan','Umum'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Nama Pengunjung *</label>
              <Input value={form.nama} onChange={e => setForm({...form, nama: e.target.value})} placeholder="Nama lengkap" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Kelas (opsional)</label>
                <Input value={form.kelas} onChange={e => setForm({...form, kelas: e.target.value})} placeholder="Misal: 8A" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Keperluan</label>
                <Select value={form.keperluan} onValueChange={v => setForm({...form, keperluan: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Membaca','Meminjam Buku','Mengembalikan Buku','Belajar','Lainnya'].map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Jam Masuk</label>
                <Input type="time" value={form.jam_masuk} onChange={e => setForm({...form, jam_masuk: e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Jam Keluar</label>
                <Input type="time" value={form.jam_keluar} onChange={e => setForm({...form, jam_keluar: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Keterangan</label>
              <Input value={form.keterangan} onChange={e => setForm({...form, keterangan: e.target.value})} placeholder="Keterangan tambahan (opsional)" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setShowForm(false)}>Batal</Button>
              <Button type="submit" className="flex-1 bg-teal-600 hover:bg-teal-700" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}