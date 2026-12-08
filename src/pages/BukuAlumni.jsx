import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Pencil, Trash2, GraduationCap, Phone, MapPin, Briefcase, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const TAHUN_LULUS = Array.from({ length: 30 }, (_, i) => String(new Date().getFullYear() - i));

const emptyForm = {
  nama: '',
  nis: '',
  tahun_lulus: '',
  kelas_terakhir: '',
  jenis_kelamin: '',
  tempat_lahir: '',
  tanggal_lahir: '',
  alamat: '',
  no_telepon: '',
  email: '',
  pekerjaan: '',
  instansi: '',
  prestasi: '',
  foto_url: '',
  keterangan: '',
};

export default function BukuAlumni() {
  const { canCreate, canEdit, canDelete } = usePageLock('buku_alumni');
  const { schoolWord } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterTahun, setFilterTahun] = useState('semua');
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const { data: alumniList = [], isLoading } = useQuery({
    queryKey: ['alumni'],
    queryFn: () => base44.entities.Alumni.list('-tahun_lulus'),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Alumni.create(data),
    onSuccess: () => { queryClient.invalidateQueries(['alumni']); toast.success('Alumni berhasil ditambahkan'); handleClose(); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Alumni.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries(['alumni']); toast.success('Data alumni berhasil diperbarui'); handleClose(); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Alumni.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(['alumni']); toast.success('Data alumni berhasil dihapus'); },
  });

  const handleOpen = (data = null) => {
    setEditData(data);
    setForm(data ? { ...data } : emptyForm);
    setShowForm(true);
  };

  const handleClose = () => {
    setShowForm(false);
    setEditData(null);
    setForm(emptyForm);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editData) {
      updateMutation.mutate({ id: editData.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const filtered = alumniList.filter(a => {
    const matchSearch = !search || a.nama?.toLowerCase().includes(search.toLowerCase()) ||
      a.nis?.includes(search) || a.pekerjaan?.toLowerCase().includes(search.toLowerCase());
    const matchTahun = filterTahun === 'semua' || a.tahun_lulus === filterTahun;
    return matchSearch && matchTahun;
  });

  const tahunList = [...new Set(alumniList.map(a => a.tahun_lulus).filter(Boolean))].sort((a, b) => b - a);

  const handlePrint = () => {
    const headers = ['No', 'NIS', 'Nama', 'L/P', 'Tahun Lulus', 'Kelas', 'Pekerjaan', 'Instansi', 'No. Telepon', 'Alamat'];
    const rows = filtered.map((a, i) => [
      i + 1, a.nis || '-', a.nama || '-', a.jenis_kelamin || '-',
      a.tahun_lulus || '-', a.kelas_terakhir || '-', a.pekerjaan || '-',
      a.instansi || '-', a.no_telepon || '-', a.alamat || '-'
    ]);
    exportTableToPDF('Buku Alumni', headers, rows, '', '', schoolProfile);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">🎓 Buku Alumni</h1>
          <p className="text-gray-500 mt-1">Data alumni lulusan {schoolWord.toLowerCase()}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={handlePrint} className="gap-2">
            <Printer className="w-4 h-4" /> Cetak PDF
          </Button>
          {canCreate && (
            <Button onClick={() => handleOpen()} className="bg-blue-600 hover:bg-blue-700 gap-2">
              <Plus className="w-4 h-4" /> Tambah Alumni
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{alumniList.length}</p>
              <p className="text-xs text-gray-500">Total Alumni</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{alumniList.filter(a => a.pekerjaan).length}</p>
              <p className="text-xs text-gray-500">Tercatat Bekerja</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{tahunList.length}</p>
              <p className="text-xs text-gray-500">Angkatan</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{alumniList.filter(a => a.jenis_kelamin === 'L').length} / {alumniList.filter(a => a.jenis_kelamin === 'P').length}</p>
              <p className="text-xs text-gray-500">L / P</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input className="pl-9" placeholder="Cari nama, NIS, pekerjaan..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={filterTahun} onValueChange={setFilterTahun}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter Tahun Lulus" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="semua">Semua Angkatan</SelectItem>
              {tahunList.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daftar Alumni ({filtered.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-gray-500">Memuat data...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Belum ada data alumni</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left p-3 font-semibold text-gray-700">No</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Nama</th>
                    <th className="text-left p-3 font-semibold text-gray-700">NIS</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Tahun Lulus</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Kelas</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Pekerjaan</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Kontak</th>
                    <th className="text-left p-3 font-semibold text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((a, i) => (
                    <tr key={a.id} className="border-b hover:bg-gray-50 transition-colors">
                      <td className="p-3 text-gray-500">{i + 1}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs flex-shrink-0">
                            {a.nama?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{a.nama}</p>
                            {a.jenis_kelamin && <Badge variant="outline" className="text-xs">{a.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</Badge>}
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-gray-600">{a.nis || '-'}</td>
                      <td className="p-3"><Badge className="bg-blue-100 text-blue-800">{a.tahun_lulus || '-'}</Badge></td>
                      <td className="p-3 text-gray-600">{a.kelas_terakhir || '-'}</td>
                      <td className="p-3">
                        {a.pekerjaan ? (
                          <div>
                            <p className="text-gray-800">{a.pekerjaan}</p>
                            {a.instansi && <p className="text-xs text-gray-500">{a.instansi}</p>}
                          </div>
                        ) : <span className="text-gray-400">-</span>}
                      </td>
                      <td className="p-3">
                        {a.no_telepon && <div className="flex items-center gap-1 text-xs text-gray-600"><Phone className="w-3 h-3" />{a.no_telepon}</div>}
                        {a.alamat && <div className="flex items-center gap-1 text-xs text-gray-500"><MapPin className="w-3 h-3" />{a.alamat.slice(0, 30)}{a.alamat.length > 30 ? '...' : ''}</div>}
                      </td>
                      <td className="p-3">
                        <div className="flex gap-1">
                          {canEdit && (
                            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleOpen(a)}>
                              <Pencil className="w-3 h-3" />
                            </Button>
                          )}
                          {canDelete && (
                            <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500 hover:text-red-700" onClick={() => deleteMutation.mutate(a.id)}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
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
      <Dialog open={showForm} onOpenChange={handleClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editData ? 'Edit Data Alumni' : 'Tambah Alumni Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>Nama Lengkap *</Label>
                <Input required value={form.nama} onChange={e => set('nama', e.target.value)} placeholder="Nama lengkap alumni..." />
              </div>
              <div>
                <Label>NIS</Label>
                <Input value={form.nis} onChange={e => set('nis', e.target.value)} placeholder="Nomor Induk Siswa" />
              </div>
              <div>
                <Label>Jenis Kelamin</Label>
                <Select value={form.jenis_kelamin} onValueChange={v => set('jenis_kelamin', v)}>
                  <SelectTrigger><SelectValue placeholder="Pilih..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="L">Laki-laki</SelectItem>
                    <SelectItem value="P">Perempuan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tahun Lulus</Label>
                <Select value={form.tahun_lulus} onValueChange={v => set('tahun_lulus', v)}>
                  <SelectTrigger><SelectValue placeholder="Pilih tahun..." /></SelectTrigger>
                  <SelectContent>
                    {TAHUN_LULUS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Kelas Terakhir</Label>
                <Input value={form.kelas_terakhir} onChange={e => set('kelas_terakhir', e.target.value)} placeholder="IX A" />
              </div>
              <div>
                <Label>Tempat Lahir</Label>
                <Input value={form.tempat_lahir} onChange={e => set('tempat_lahir', e.target.value)} placeholder="Kota..." />
              </div>
              <div>
                <Label>Tanggal Lahir</Label>
                <Input type="date" value={form.tanggal_lahir} onChange={e => set('tanggal_lahir', e.target.value)} />
              </div>
              <div>
                <Label>No. Telepon</Label>
                <Input value={form.no_telepon} onChange={e => set('no_telepon', e.target.value)} placeholder="08xx..." />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@..." />
              </div>
              <div>
                <Label>Pekerjaan</Label>
                <Input value={form.pekerjaan} onChange={e => set('pekerjaan', e.target.value)} placeholder="Pelajar/Mahasiswa/Karyawan..." />
              </div>
              <div>
                <Label>Instansi / Sekolah / Perusahaan</Label>
                <Input value={form.instansi} onChange={e => set('instansi', e.target.value)} placeholder="Nama instansi..." />
              </div>
              <div className="col-span-2">
                <Label>Alamat</Label>
                <Input value={form.alamat} onChange={e => set('alamat', e.target.value)} placeholder="Alamat lengkap..." />
              </div>
              <div className="col-span-2">
                <Label>Prestasi</Label>
                <Input value={form.prestasi} onChange={e => set('prestasi', e.target.value)} placeholder="Prestasi yang pernah diraih..." />
              </div>
              <div className="col-span-2">
                <Label>Keterangan</Label>
                <Input value={form.keterangan} onChange={e => set('keterangan', e.target.value)} placeholder="Catatan tambahan..." />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={handleClose}>Batal</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editData ? 'Simpan Perubahan' : 'Tambah Alumni'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}