import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Edit2, Trash2, Printer } from 'lucide-react';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import usePKBMClassFilter from '@/hooks/usePKBMClassFilter';
import PKBMFilters from '@/components/pkbm/PKBMFilters';

const ASPEK_OPTIONS = ['Kejujuran', 'Disiplin', 'Tanggung Jawab', 'Gotong Royong', 'Toleransi', 'Percaya Diri', 'Sopan Santun', 'Peduli Lingkungan'];
const NILAI_OPTIONS = ['Sangat Baik', 'Baik', 'Cukup', 'Kurang'];
const NILAI_COLOR = { 'Sangat Baik': 'bg-green-100 text-green-700', 'Baik': 'bg-blue-100 text-blue-700', 'Cukup': 'bg-yellow-100 text-yellow-700', 'Kurang': 'bg-red-100 text-red-700' };

function getTahunAjaranOptions(tahunAjaranSekolah) {
  if (tahunAjaranSekolah) {
    const match = tahunAjaranSekolah.match(/(\d{4})\/(\d{4})/);
    if (match) {
      const y = parseInt(match[1]);
      return [`${y - 1}/${y}`, `${y}/${y + 1}`, `${y + 1}/${y + 2}`];
    }
  }
  const y = new Date().getFullYear();
  return [`${y - 1}/${y}`, `${y}/${y + 1}`, `${y + 1}/${y + 2}`];
}

const EMPTY_FORM = { siswa_id: '', kelas_id: '', guru_id: '', tanggal: '', semester: '', tahun_ajaran: '', aspek_sikap: '', nilai: '', deskripsi: '', tindak_lanjut: '' };

export default function StudentBehavior() {
  const { t, classWord, studentWord, teacherWord } = useSchoolTerminology();
  const { canCreate, canEdit, canDelete } = usePageLock('student_behavior');
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [filterAspek, setFilterAspek] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data: records = [] } = useQuery({ queryKey: ['studentBehavior'], queryFn: () => base44.entities.StudentBehavior.list('-tanggal', 200) });
  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });
  const { data: schoolProfile } = useQuery({ queryKey: ['schoolProfile'], queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; } });

  const saveMutation = useMutation({
    mutationFn: async (data) => editing ? base44.entities.StudentBehavior.update(editing.id, data) : base44.entities.StudentBehavior.create(data),
    onSuccess: () => { qc.invalidateQueries(['studentBehavior']); closeForm(); }
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.StudentBehavior.delete(id),
    onSuccess: () => qc.invalidateQueries(['studentBehavior'])
  });

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (r) => { setEditing(r); setForm({ ...r }); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditing(null); setForm(EMPTY_FORM); };

  const getStudentName = (id) => students.find(s => s.id === id)?.nama || '-';
  const getClassName = (id) => classes.find(c => c.id === id)?.nama_kelas || '-';
  const getTeacherName = (id) => teachers.find(t => t.id === id)?.nama || '-';

  const printToPDF = () => {
    const headers = ['No', t('Siswa'), t('Kelas'), 'Aspek Sikap', 'Nilai', 'Tanggal', `${t('Guru')} Penilai`, 'Catatan'];
    const rows = filtered.map((r, idx) => [
      idx + 1,
      getStudentName(r.siswa_id),
      getClassName(r.kelas_id),
      r.aspek_sikap,
      r.nilai,
      r.tanggal,
      getTeacherName(r.guru_id),
      r.deskripsi || '-'
    ]);
    exportTableToPDF(`Laporan Penilaian Sikap ${t('Siswa')}`, headers, rows, '', '', schoolProfile);
  };

  const pkbmFilterActive = filterPaket !== '' || filterWilayah !== 'all';
  const pkbmClassIds = new Set(filterClasses(classes).map(c => c.id));
  const pkbmAllowedStudentIds = pkbmFilterActive ? new Set(students.filter(s => pkbmClassIds.has(s.kelas_id)).map(s => s.id)) : null;

  const filtered = records.filter(r => {
    if (pkbmAllowedStudentIds && !pkbmAllowedStudentIds.has(r.siswa_id)) return false;
    const name = getStudentName(r.siswa_id).toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase());
    const matchKelas = !filterKelas || r.kelas_id === filterKelas;
    const matchAspek = !filterAspek || r.aspek_sikap === filterAspek;
    return matchSearch && matchKelas && matchAspek;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Penilaian Sikap</h1>
          <p className="text-gray-500 text-sm mt-1">{`Rekam dan pantau perkembangan sikap ${studentWord.toLowerCase()}`}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={printToPDF} className="flex items-center gap-2">
            <Printer className="w-4 h-4" /> Cetak PDF
          </Button>
          {canCreate && (
            <Button onClick={openCreate} className="flex items-center gap-2">
              <Plus className="w-4 h-4" /> Tambah Penilaian
            </Button>
          )}
        </div>
      </div>

      {/* Filter */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <PKBMFilters
          filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
          filterPaket={filterPaket} setFilterPaket={setFilterPaket}
        />
        <div>
          <Label className="text-sm font-medium mb-1 block">{classWord}</Label>
          <Select value={filterKelas} onValueChange={setFilterKelas}>
            <SelectTrigger className="w-full"><SelectValue placeholder={`Semua ${classWord}`} /></SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>{`Semua ${classWord}`}</SelectItem>
              {filterClasses(classes).map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-sm font-medium mb-1 block">Cari {studentWord}</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder={`Nama ${studentWord.toLowerCase()}...`} value={search} onChange={e => setSearch(e.target.value)} className="pl-9 w-full" />
          </div>
        </div>
        <div>
          <Label className="text-sm font-medium mb-1 block">Aspek Sikap</Label>
          <Select value={filterAspek} onValueChange={setFilterAspek}>
            <SelectTrigger className="w-full"><SelectValue placeholder="Semua Aspek" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>Semua Aspek</SelectItem>
              {ASPEK_OPTIONS.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">{studentWord}</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">{classWord}</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Aspek Sikap</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Nilai</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Tanggal</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">{teacherWord}</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Catatan</th>
              {(canEdit || canDelete) && <th className="text-left px-4 py-3 font-semibold text-gray-600">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <tr><td colSpan="8" className="text-center py-10 text-gray-400">{`Belum ada data penilaian sikap ${studentWord.toLowerCase()}`}</td></tr>
            ) : filtered.map(r => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{getStudentName(r.siswa_id)}</td>
                <td className="px-4 py-3">{getClassName(r.kelas_id)}</td>
                <td className="px-4 py-3">{r.aspek_sikap}</td>
                <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${NILAI_COLOR[r.nilai] || ''}`}>{r.nilai}</span></td>
                <td className="px-4 py-3">{r.tanggal}</td>
                <td className="px-4 py-3">{getTeacherName(r.guru_id)}</td>
                <td className="px-4 py-3 text-gray-500 max-w-[200px] truncate">{r.deskripsi || '-'}</td>
                {(canEdit || canDelete) && (
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {canEdit && <Button size="sm" variant="outline" onClick={() => openEdit(r)}><Edit2 className="w-3 h-3" /></Button>}
                      {canDelete && <Button size="sm" variant="outline" className="text-red-500 hover:text-red-600" onClick={() => deleteMutation.mutate(r.id)}><Trash2 className="w-3 h-3" /></Button>}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Penilaian Sikap' : 'Tambah Penilaian Sikap'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{`${classWord} *`}</Label>
                <Select value={form.kelas_id} onValueChange={v => setForm(f => ({ ...f, kelas_id: v, siswa_id: '' }))}>
                  <SelectTrigger><SelectValue placeholder={`Pilih ${classWord}`} /></SelectTrigger>
                  <SelectContent>{classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>{`${studentWord} *`}</Label>
                <Select value={form.siswa_id} onValueChange={v => setForm(f => ({ ...f, siswa_id: v }))} disabled={!form.kelas_id}>
                  <SelectTrigger><SelectValue placeholder={form.kelas_id ? `Pilih ${studentWord}` : `Pilih ${classWord.toLowerCase()} dulu`} /></SelectTrigger>
                  <SelectContent>{students.filter(s => s.kelas_id === form.kelas_id && !s.tanggal_keluar && !s.alasan_keluar).map(s => <SelectItem key={s.id} value={s.id}>{s.nama}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tanggal *</Label>
                <Input type="date" value={form.tanggal} onChange={e => setForm(f => ({ ...f, tanggal: e.target.value }))} />
              </div>
              <div>
                <Label>Semester</Label>
                <Select value={form.semester} onValueChange={v => setForm(f => ({ ...f, semester: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih Semester" /></SelectTrigger>
                  <SelectContent><SelectItem value="Ganjil">Ganjil</SelectItem><SelectItem value="Genap">Genap</SelectItem></SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tahun Ajaran</Label>
                <Select value={form.tahun_ajaran} onValueChange={v => setForm(f => ({ ...f, tahun_ajaran: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih Tahun Ajaran" /></SelectTrigger>
                  <SelectContent>{getTahunAjaranOptions(schoolProfile?.tahun_ajaran).map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>{`${t('Guru')} Penilai`}</Label>
                <Select value={form.guru_id} onValueChange={v => setForm(f => ({ ...f, guru_id: v }))}>
                  <SelectTrigger><SelectValue placeholder={`Pilih ${teacherWord}`} /></SelectTrigger>
                  <SelectContent>{teachers.map(t => <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Aspek Sikap *</Label>
                <Select value={form.aspek_sikap} onValueChange={v => setForm(f => ({ ...f, aspek_sikap: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih Aspek" /></SelectTrigger>
                  <SelectContent>{ASPEK_OPTIONS.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Nilai *</Label>
                <Select value={form.nilai} onValueChange={v => setForm(f => ({ ...f, nilai: v }))}>
                  <SelectTrigger><SelectValue placeholder="Pilih Nilai" /></SelectTrigger>
                  <SelectContent>{NILAI_OPTIONS.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>Deskripsi / Catatan Observasi</Label>
                <textarea className="w-full border rounded-md px-3 py-2 text-sm mt-1 resize-none" rows={3} placeholder="Tuliskan catatan observasi..." value={form.deskripsi} onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))} />
              </div>
              <div className="col-span-2">
                <Label>Tindak Lanjut / Rekomendasi</Label>
                <textarea className="w-full border rounded-md px-3 py-2 text-sm mt-1 resize-none" rows={2} placeholder="Tuliskan rekomendasi..." value={form.tindak_lanjut} onChange={e => setForm(f => ({ ...f, tindak_lanjut: e.target.value }))} />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={closeForm}>Batal</Button>
              <Button className="flex-1" onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending || !form.siswa_id || !form.kelas_id || !form.tanggal || !form.aspek_sikap || !form.nilai}>
                {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}