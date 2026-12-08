import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Pencil, Trash2, Search, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';

const emptyForm = {
  siswa_id: '',
  tahun_ajaran: '',
  tanggal_lulus: '',
  status_kelulusan: 'LULUS',
  nomor_ijazah: '',
  nomor_skhun: '',
  rata_rata_nilai: '',
  predikat: '',
  sekolah_lanjutan: '',
  keterangan: '',
};

// Map value key -> { label, color } — gunakan key tanpa spasi agar Radix Select tidak error
const statusKelulusanConfig = {
  'LULUS': { label: 'LULUS', color: 'bg-green-100 text-green-800' },
  'TIDAK_LULUS': { label: 'TIDAK LULUS', color: 'bg-red-100 text-red-800' },
  'DITUNDA': { label: 'DITUNDA', color: 'bg-yellow-100 text-yellow-800' },
};

// Konversi value DB (dengan spasi) ke key internal Select (tanpa spasi) dan sebaliknya
const toSelectKey = (val) => val === 'TIDAK LULUS' ? 'TIDAK_LULUS' : (val || 'LULUS');
const fromSelectKey = (key) => key === 'TIDAK_LULUS' ? 'TIDAK LULUS' : key;

const predikatColor = {
  'Sangat Baik': 'bg-green-100 text-green-800',
  'Baik': 'bg-blue-100 text-blue-800',
  'Cukup': 'bg-yellow-100 text-yellow-800',
};

export default function StudentGraduationManager({ defaultTahunAjaran }) {
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ ...emptyForm, tahun_ajaran: defaultTahunAjaran || '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [formFilterKelas, setFormFilterKelas] = useState('');
  const [selectedStudentName, setSelectedStudentName] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [showStudentPicker, setShowStudentPicker] = useState(false);
  const queryClient = useQueryClient();
  const { canCreate, canEdit, canDelete } = usePageLock('graduation_announcement_admin');

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list('nama'),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list('nama_kelas'),
  });

  const { data: graduations = [], isLoading } = useQuery({
    queryKey: ['student_graduations'],
    queryFn: () => base44.entities.StudentGraduation.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.StudentGraduation.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student_graduations'] });
      toast.success('Data kelulusan berhasil ditambahkan');
      setIsSubmitting(false);
      setShowForm(false);
      resetForm();
    },
    onError: () => setIsSubmitting(false),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.StudentGraduation.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student_graduations'] });
      toast.success('Data kelulusan berhasil diperbarui');
      setIsSubmitting(false);
      setShowForm(false);
      setEditItem(null);
      resetForm();
    },
    onError: () => setIsSubmitting(false),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.StudentGraduation.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student_graduations'] });
      toast.success('Data kelulusan berhasil dihapus');
    },
  });

  const resetForm = () => {
    setForm({ ...emptyForm, tahun_ajaran: defaultTahunAjaran || '' });
    setSelectedStudentName('');
    setStudentSearch('');
    setFormFilterKelas('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Snapshot form values immediately to prevent reset race condition
    const snapshot = { ...form };
    const data = {
      ...snapshot,
      status_kelulusan: fromSelectKey(snapshot.status_kelulusan),
      rata_rata_nilai: snapshot.rata_rata_nilai ? parseFloat(snapshot.rata_rata_nilai) : undefined,
    };
    setIsSubmitting(true);
    if (editItem) {
      updateMutation.mutate({ id: editItem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (item) => {
    const student = students.find((s) => s.id === item.siswa_id);
    setEditItem(item);
    setForm({
      siswa_id: item.siswa_id || '',
      tahun_ajaran: item.tahun_ajaran || '',
      tanggal_lulus: item.tanggal_lulus || '',
      status_kelulusan: toSelectKey(item.status_kelulusan || 'LULUS'),
      nomor_ijazah: item.nomor_ijazah || '',
      nomor_skhun: item.nomor_skhun || '',
      rata_rata_nilai: item.rata_rata_nilai !== undefined ? String(item.rata_rata_nilai) : '',
      predikat: item.predikat || '',
      sekolah_lanjutan: item.sekolah_lanjutan || '',
      keterangan: item.keterangan || '',
    });
    setSelectedStudentName(student ? student.nama : item.siswa_id);
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditItem(null);
    resetForm();
    setShowForm(true);
  };

  const selectStudent = (student) => {
    setForm((f) => ({ ...f, siswa_id: student.id }));
    setSelectedStudentName(student.nama);
    setShowStudentPicker(false);
    setStudentSearch('');
  };

  // Filter students for picker (by search + kelas)
  const filteredStudentsForPicker = students.filter((s) => {
    const q = studentSearch.toLowerCase();
    const matchSearch = s.nama.toLowerCase().includes(q) || (s.nis || '').toLowerCase().includes(q) || (s.nisn || '').toLowerCase().includes(q);
    const matchKelas = !formFilterKelas || s.kelas_id === formFilterKelas;
    return matchSearch && matchKelas;
  }).slice(0, 50);

  // Filter graduations list
  const filteredGraduations = graduations.filter((g) => {
    const student = students.find((s) => s.id === g.siswa_id);
    const name = student ? student.nama.toLowerCase() : '';
    const nis = student ? (student.nis || '').toLowerCase() : '';
    const q = searchQuery.toLowerCase();
    const matchSearch = name.includes(q) || nis.includes(q) || (g.tahun_ajaran || '').includes(q) || (g.nomor_ijazah || '').toLowerCase().includes(q);
    const matchKelas = !filterKelas || (student && student.kelas_id === filterKelas);
    return matchSearch && matchKelas;
  });

  return (
    <div className="space-y-4">
      {/* Search & filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Cari nama, NIS, atau tahun ajaran..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        {canCreate && (
          <Button onClick={handleAdd} className="bg-green-600 hover:bg-green-700 shrink-0">
            <Plus className="w-4 h-4 mr-2" />
            Tambah Data Lulus
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => <div key={i} className="h-14 bg-gray-100 rounded-lg animate-pulse" />)}
        </div>
      ) : filteredGraduations.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Belum ada data kelulusan siswa</p>
          <p className="text-sm mt-1">Klik "Tambah Data Lulus" untuk menambahkan data</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">Nama Siswa</th>
                <th className="px-4 py-3 text-left">NIS / NISN</th>
                <th className="px-4 py-3 text-left">Kelas</th>
                <th className="px-4 py-3 text-left">Tahun Ajaran</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Rata-rata</th>
                <th className="px-4 py-3 text-left">Predikat</th>
                <th className="px-4 py-3 text-left">No. Ijazah</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredGraduations.map((item) => {
                const student = students.find((s) => s.id === item.siswa_id);
                const kelas = student ? classes.find((k) => k.id === student.kelas_id) : null;
                const statusCfg = statusKelulusanConfig[toSelectKey(item.status_kelulusan)] || statusKelulusanConfig['LULUS'];
                return (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{student ? student.nama : <span className="text-gray-400 italic">—</span>}</td>
                    <td className="px-4 py-3 text-gray-500">{student ? <>{student.nis}{student.nisn && <><br /><span className="text-xs">{student.nisn}</span></>}</> : '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{kelas ? kelas.nama_kelas : '—'}</td>
                    <td className="px-4 py-3 text-gray-700">{item.tahun_ajaran || '—'}</td>
                    <td className="px-4 py-3">
                      <Badge className={statusCfg.color}>{statusCfg.label}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{item.rata_rata_nilai !== undefined && item.rata_rata_nilai !== null ? item.rata_rata_nilai : '—'}</td>
                    <td className="px-4 py-3">
                      {item.predikat ? (
                        <Badge className={predikatColor[item.predikat] || 'bg-gray-100 text-gray-700'}>{item.predikat}</Badge>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{item.nomor_ijazah || '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {canEdit && (
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                            <Pencil className="w-4 h-4 text-blue-500" />
                          </Button>
                        )}
                        {canDelete && (
                          <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(item.id)}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => { if (isSubmitting) return; setShowForm(open); if (!open) { setEditItem(null); resetForm(); } }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItem ? 'Edit Data Kelulusan' : 'Tambah Data Kelulusan Siswa'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Filter Kelas */}
            <div>
              <label className="text-sm font-medium text-gray-700">Filter Kelas</label>
              <Select value={formFilterKelas || '__all__'} onValueChange={(v) => setFormFilterKelas(v === '__all__' ? '' : v)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Semua Kelas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Semua Kelas</SelectItem>
                  {classes.map((k) => (
                    <SelectItem key={k.id} value={k.id}>{k.nama_kelas}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Pilih Siswa */}
            <div>
              <label className="text-sm font-medium text-gray-700">Siswa <span className="text-red-500">*</span></label>
              <div className="flex gap-2 mt-1">
                <Input
                  readOnly
                  value={selectedStudentName || ''}
                  placeholder="Pilih siswa..."
                  className="flex-1 cursor-pointer bg-gray-50"
                  onClick={() => setShowStudentPicker(true)}
                />
                <Button type="button" variant="outline" onClick={() => setShowStudentPicker(true)}>
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Tahun Ajaran <span className="text-red-500">*</span></label>
                <Input value={form.tahun_ajaran} onChange={(e) => setForm((prev) => ({ ...prev, tahun_ajaran: e.target.value }))} placeholder="2024/2025" required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Tanggal Lulus <span className="text-red-500">*</span></label>
                <Input type="date" value={form.tanggal_lulus} onChange={(e) => setForm((prev) => ({ ...prev, tanggal_lulus: e.target.value }))} required />
              </div>
            </div>

            {/* Status Kelulusan */}
            <div>
              <label className="text-sm font-medium text-gray-700">Status Kelulusan <span className="text-red-500">*</span></label>
              <Select value={form.status_kelulusan || 'LULUS'} onValueChange={(v) => setForm((prev) => ({ ...prev, status_kelulusan: v }))}>
                <SelectTrigger><SelectValue placeholder="Pilih status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="LULUS">LULUS</SelectItem>
                  <SelectItem value="TIDAK_LULUS">TIDAK LULUS</SelectItem>
                  <SelectItem value="DITUNDA">DITUNDA</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Rata-rata Nilai</label>
                <Input type="number" step="0.01" min="0" max="100" value={form.rata_rata_nilai} onChange={(e) => setForm((prev) => ({ ...prev, rata_rata_nilai: e.target.value }))} placeholder="Contoh: 87.50" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Predikat</label>
                <Select value={form.predikat || ''} onValueChange={(v) => setForm((prev) => ({ ...prev, predikat: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih predikat" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sangat Baik">Sangat Baik</SelectItem>
                    <SelectItem value="Baik">Baik</SelectItem>
                    <SelectItem value="Cukup">Cukup</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Nomor Ijazah</label>
                <Input value={form.nomor_ijazah} onChange={(e) => setForm((prev) => ({ ...prev, nomor_ijazah: e.target.value }))} placeholder="No. ijazah" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Nomor SKHUN</label>
                <Input value={form.nomor_skhun} onChange={(e) => setForm((prev) => ({ ...prev, nomor_skhun: e.target.value }))} placeholder="No. SKHUN" />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Sekolah Lanjutan</label>
              <Input value={form.sekolah_lanjutan} onChange={(e) => setForm((prev) => ({ ...prev, sekolah_lanjutan: e.target.value }))} placeholder="Nama SMA/SMK tujuan" />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Keterangan</label>
              <textarea
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none resize-none"
                rows={2}
                value={form.keterangan}
                onChange={(e) => setForm((prev) => ({ ...prev, keterangan: e.target.value }))}
                placeholder="Keterangan tambahan..."
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
              <Button type="submit" disabled={!form.siswa_id} className="bg-green-600 hover:bg-green-700">
                {editItem ? 'Simpan Perubahan' : 'Tambah Data'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Student Picker Dialog */}
      <Dialog open={showStudentPicker} onOpenChange={setShowStudentPicker}>
        <DialogContent className="max-w-md max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Pilih Siswa</DialogTitle>
          </DialogHeader>
          <div className="mb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Cari nama, NIS, atau NISN..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="pl-9"
                autoFocus
              />
            </div>
          </div>
          <div className="overflow-y-auto flex-1 space-y-1">
            {filteredStudentsForPicker.length === 0 ? (
              <p className="text-center text-gray-400 py-8">Tidak ada siswa ditemukan</p>
            ) : filteredStudentsForPicker.map((s) => {
              const kelas = classes.find((k) => k.id === s.kelas_id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => selectStudent(s)}
                  className="w-full text-left px-4 py-3 rounded-lg hover:bg-green-50 hover:text-green-800 transition-colors border border-transparent hover:border-green-200"
                >
                  <div className="font-medium">{s.nama}</div>
                  <div className="text-xs text-gray-500">NIS: {s.nis}{s.nisn ? ` • NISN: ${s.nisn}` : ''}{kelas ? ` • ${kelas.nama_kelas}` : ''}</div>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}