import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import { Plus, Search, Pencil, Trash2, GraduationCap, Printer } from 'lucide-react';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const STATUS_COLORS = {
  'Diterima': 'bg-green-100 text-green-700',
  'Diusulkan': 'bg-yellow-100 text-yellow-700',
  'Ditolak': 'bg-red-100 text-red-700',
};

const JENIS_COLORS = {
  'Prestasi': 'bg-blue-100 text-blue-700',
  'Tidak Mampu': 'bg-orange-100 text-orange-700',
  'KIP': 'bg-purple-100 text-purple-700',
  'Lainnya': 'bg-gray-100 text-gray-700',
};

const formDefault = {
  siswa_id: '',
  siswa_nama: '',
  kelas: '',
  nama_beasiswa: '',
  penyelenggara: '',
  jenis: 'Prestasi',
  nominal: '',
  tahun: '',
  status: 'Diusulkan',
  tanggal_mulai: '',
  tanggal_selesai: '',
  keterangan: '',
};

export default function Scholarship() {
  const { isViewOnly } = usePageLock('scholarship');
  const { studentWord, classWord } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [form, setForm] = useState({ ...formDefault });
  const [selectedClass, setSelectedClass] = useState('');

  const { data: scholarships = [], isLoading } = useQuery({
    queryKey: ['scholarships'],
    queryFn: () => base44.entities.Scholarship.list('-created_date'),
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list('nama'),
  });

  const { data: classList = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list('nama_kelas'),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const classMap = useMemo(() => {
    const map = {};
    classList.forEach(c => { map[c.id] = c.nama_kelas; });
    return map;
  }, [classList]);

  const classes = useMemo(() => {
    return classList.map(c => c.nama_kelas).filter(Boolean).sort();
  }, [classList]);

  const filteredStudents = useMemo(() => {
    if (!selectedClass) return students;
    const selectedClassId = classList.find(c => c.nama_kelas === selectedClass)?.id;
    if (!selectedClassId) return [];
    return students.filter(s => s.kelas_id === selectedClassId);
  }, [students, selectedClass, classList]);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Scholarship.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
      toast.success('Data beasiswa berhasil ditambahkan');
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Scholarship.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
      toast.success('Data beasiswa berhasil diubah');
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Scholarship.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scholarships'] });
      toast.success('Data beasiswa berhasil dihapus');
      setDeleteDialogOpen(false);
      setDeleteItem(null);
    },
  });

  const handlePrint = () => {
    const headers = ['No', studentWord, classWord, 'Beasiswa', 'Penyelenggara', 'Jenis', 'Nominal', 'Tahun', 'Status', 'Tanggal Mulai', 'Tanggal Selesai'];
    const rows = filtered.map((b, i) => [
      i + 1,
      b.siswa_nama || '-',
      b.kelas || '-',
      b.nama_beasiswa || '-',
      b.penyelenggara || '-',
      b.jenis || '-',
      b.nominal ? `Rp ${Number(b.nominal).toLocaleString('id-ID')}` : '-',
      b.tahun || '-',
      b.status || '-',
      b.tanggal_mulai || '-',
      b.tanggal_selesai || '-',
    ]);
    exportTableToPDF('Laporan Data Beasiswa', headers, rows, '', '', schoolProfile);
  };

  const resetForm = () => {
    setForm({ ...formDefault });
    setEditItem(null);
    setSelectedClass('');
    setDialogOpen(false);
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({ ...formDefault });
    setSelectedClass('');
    setDialogOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setSelectedClass(item.kelas || '');
    setForm({
      siswa_id: item.siswa_id || '',
      siswa_nama: item.siswa_nama || '',
      kelas: item.kelas || '',
      nama_beasiswa: item.nama_beasiswa || '',
      penyelenggara: item.penyelenggara || '',
      jenis: item.jenis || 'Prestasi',
      nominal: item.nominal || '',
      tahun: item.tahun || '',
      status: item.status || 'Diusulkan',
      tanggal_mulai: item.tanggal_mulai || '',
      tanggal_selesai: item.tanggal_selesai || '',
      keterangan: item.keterangan || '',
    });
    setDialogOpen(true);
  };

  const handleStudentSelect = (siswaId) => {
    const siswa = students.find(s => s.id === siswaId);
    if (siswa) {
      const kelasNama = classMap[siswa.kelas_id] || '';
      setForm(prev => ({
        ...prev,
        siswa_id: siswa.id,
        siswa_nama: siswa.nama || '',
        kelas: kelasNama,
      }));
    }
  };

  const handleSave = () => {
    if (!form.siswa_nama || !form.nama_beasiswa || !form.jenis) {
      toast.error('Lengkapi data siswa, nama beasiswa, dan jenis beasiswa');
      return;
    }
    const data = {
      ...form,
      nominal: form.nominal ? Number(form.nominal) : 0,
    };

    if (editItem) {
      updateMutation.mutate({ id: editItem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filtered = scholarships.filter(s =>
    s.siswa_nama?.toLowerCase().includes(search.toLowerCase()) ||
    s.nama_beasiswa?.toLowerCase().includes(search.toLowerCase()) ||
    s.penyelenggara?.toLowerCase().includes(search.toLowerCase()) ||
    s.kelas?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        title="🎓 Manajemen Beasiswa"
        description={`Kelola data penerimaan beasiswa ${studentWord.toLowerCase()}`}
        actions={
          <div className="flex gap-2">
            <Button onClick={handlePrint} variant="outline" className="border-blue-500 text-blue-700 hover:bg-blue-50">
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {!isViewOnly && (
              <Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Beasiswa
              </Button>
            )}
          </div>
        }
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Search className="w-4 h-4 text-gray-400" />
            <Input
              placeholder={`Cari ${studentWord.toLowerCase()}, beasiswa, atau penyelenggara...`}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="max-w-xs"
            />
            <span className="text-sm text-gray-500 ml-auto">{filtered.length} data beasiswa</span>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center text-gray-400 py-8">Memuat data beasiswa...</p>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Belum ada data beasiswa</p>
              {!isViewOnly && (
                <Button onClick={openCreate} variant="outline" className="mt-3">
                  <Plus className="w-4 h-4 mr-2" /> Tambah Beasiswa Pertama
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="p-3 font-semibold text-gray-700">{studentWord}</th>
                    <th className="p-3 font-semibold text-gray-700">Beasiswa</th>
                    <th className="p-3 font-semibold text-gray-700">Penyelenggara</th>
                    <th className="p-3 font-semibold text-gray-700">Jenis</th>
                    <th className="p-3 font-semibold text-gray-700">Nominal</th>
                    <th className="p-3 font-semibold text-gray-700">Tahun</th>
                    <th className="p-3 font-semibold text-gray-700">Status</th>
                    {!isViewOnly && <th className="p-3 font-semibold text-gray-700 text-center">Aksi</th>}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(item => (
                    <tr key={item.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">
                        <p className="font-medium">{item.siswa_nama}</p>
                        {item.kelas && <p className="text-xs text-gray-500">{item.kelas}</p>}
                      </td>
                      <td className="p-3">{item.nama_beasiswa}</td>
                      <td className="p-3">{item.penyelenggara || '-'}</td>
                      <td className="p-3">
                        <Badge className={`${JENIS_COLORS[item.jenis] || 'bg-gray-100'}`}>{item.jenis}</Badge>
                      </td>
                      <td className="p-3">{item.nominal ? `Rp ${Number(item.nominal).toLocaleString('id-ID')}` : '-'}</td>
                      <td className="p-3">{item.tahun || '-'}</td>
                      <td className="p-3">
                        <Badge className={`${STATUS_COLORS[item.status] || 'bg-gray-100'}`}>{item.status}</Badge>
                      </td>
                      {!isViewOnly && (
                        <td className="p-3">
                          <div className="flex items-center justify-center gap-1">
                            <Button size="sm" variant="ghost" onClick={() => openEdit(item)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-700" onClick={() => { setDeleteItem(item); setDeleteDialogOpen(true); }}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Form Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItem ? 'Edit Beasiswa' : 'Tambah Beasiswa'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-3">
            <div>
              <Label>Filter {classWord}</Label>
              <Select
                value={selectedClass}
                onValueChange={(v) => {
                  setSelectedClass(v);
                  setForm(prev => ({ ...prev, siswa_id: '', siswa_nama: '', kelas: '' }));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder={`Pilih ${classWord.toLowerCase()} (opsional)...`} />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  <SelectItem value={null}>Semua {classWord}</SelectItem>
                  {classes.map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Pilih {studentWord} *</Label>
              <Select value={form.siswa_id} onValueChange={handleStudentSelect}>
                <SelectTrigger>
                  <SelectValue placeholder={`Pilih ${studentWord.toLowerCase()}...`} />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {filteredStudents.map(s => {
                    const kelasNama = classMap[s.kelas_id] || '';
                    return (
                      <SelectItem key={s.id} value={s.id}>{s.nama} {kelasNama ? `(${kelasNama})` : ''}</SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nama {studentWord}</Label>
                <Input value={form.siswa_nama} readOnly className="bg-gray-50" />
              </div>
              <div>
                <Label>{classWord}</Label>
                <Input value={form.kelas} readOnly className="bg-gray-50" />
              </div>
            </div>
            <div>
              <Label>Nama Beasiswa *</Label>
              <Input value={form.nama_beasiswa} onChange={e => setForm(prev => ({ ...prev, nama_beasiswa: e.target.value }))} placeholder="Contoh: Beasiswa Unggulan" />
            </div>
            <div>
              <Label>Penyelenggara</Label>
              <Input value={form.penyelenggara} onChange={e => setForm(prev => ({ ...prev, penyelenggara: e.target.value }))} placeholder="Contoh: PT. Maju Bersama" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Jenis *</Label>
                <Select value={form.jenis} onValueChange={v => setForm(prev => ({ ...prev, jenis: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Prestasi">Prestasi</SelectItem>
                    <SelectItem value="Tidak Mampu">Tidak Mampu</SelectItem>
                    <SelectItem value="KIP">KIP</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm(prev => ({ ...prev, status: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Diusulkan">Diusulkan</SelectItem>
                    <SelectItem value="Diterima">Diterima</SelectItem>
                    <SelectItem value="Ditolak">Ditolak</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nominal</Label>
                <Input type="number" value={form.nominal} onChange={e => setForm(prev => ({ ...prev, nominal: e.target.value }))} placeholder="1000000" />
              </div>
              <div>
                <Label>Tahun Ajaran</Label>
                <Input value={form.tahun} onChange={e => setForm(prev => ({ ...prev, tahun: e.target.value }))} placeholder="2025/2026" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tanggal Mulai</Label>
                <Input type="date" value={form.tanggal_mulai} onChange={e => setForm(prev => ({ ...prev, tanggal_mulai: e.target.value }))} />
              </div>
              <div>
                <Label>Tanggal Selesai</Label>
                <Input type="date" value={form.tanggal_selesai} onChange={e => setForm(prev => ({ ...prev, tanggal_selesai: e.target.value }))} />
              </div>
            </div>
            <div>
              <Label>Keterangan</Label>
              <Input value={form.keterangan} onChange={e => setForm(prev => ({ ...prev, keterangan: e.target.value }))} placeholder="Catatan tambahan..." />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={resetForm}>Batal</Button>
            <Button onClick={handleSave} disabled={createMutation.isPending || updateMutation.isPending} className="bg-blue-600 hover:bg-blue-700">
              {editItem ? 'Simpan Perubahan' : 'Simpan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Hapus Data Beasiswa"
        description={`Yakin ingin menghapus beasiswa "${deleteItem?.nama_beasiswa}" untuk ${studentWord.toLowerCase()} ${deleteItem?.siswa_nama}?`}
        onConfirm={() => deleteMutation.mutate(deleteItem?.id)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}