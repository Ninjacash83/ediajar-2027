import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Printer, Home, Edit, Trash2, Upload, Image, X } from 'lucide-react';
import { format } from 'date-fns';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const TUJUAN_LIST = [
  'Siswa Tidak Masuk Tanpa Keterangan',
  'Siswa Sering Tidak Masuk',
  'Masalah Akademik',
  'Masalah Perilaku',
  'Tindak Lanjut BK',
  'Konfirmasi Kepindahan',
  'Konfirmasi Berhenti Sekolah',
  'Lainnya',
];

const KONDISI_LIST = ['Sakit', 'Sehat', 'Tidak Ada di Rumah', 'Keluar Kota', 'Lainnya'];
const STATUS_LIST = ['Terlaksana', 'Tidak Ada di Rumah', 'Dibatalkan'];

const emptyForm = {
  tanggal: format(new Date(), 'yyyy-MM-dd'),
  siswa_id: '',
  nama_siswa: '',
  kelas_id: '',
  guru_pengunjung: '',
  alamat_kunjungan: '',
  tujuan_kunjungan: 'Siswa Tidak Masuk Tanpa Keterangan',
  jumlah_hari_tidak_masuk: '',
  kondisi_siswa: '',
  yang_ditemui: '',
  hasil_kunjungan: '',
  tindak_lanjut: '',
  status: 'Terlaksana',
  foto_bukti_url: '',
};

export default function BukuKunjunganSiswa() {
  const { canCreate, canEdit, canDelete } = usePageLock('buku_kunjungan_siswa');
  const { studentWord, classWord, teacherWord } = useSchoolTerminology();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterTujuan, setFilterTujuan] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [studentSearch, setStudentSearch] = useState('');
  const [form, setForm] = useState(emptyForm);

  const { data: visits = [], isLoading } = useQuery({
    queryKey: ['studentVisits'],
    queryFn: () => base44.entities.StudentVisit.list('-tanggal', 300),
  });
  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });
  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });
  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });
  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; },
  });

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    set('foto_bukti_url', file_url);
    setUploadingPhoto(false);
  };
  const getClass = (id) => classes.find(c => c.id === id);

  const filteredStudents = students
    .filter(s => s.nama?.toLowerCase().includes(studentSearch.toLowerCase()))
    .slice(0, 20);

  const filtered = visits.filter(v => {
    const ms = (v.nama_siswa || '').toLowerCase().includes(search.toLowerCase()) ||
               (v.guru_pengunjung || '').toLowerCase().includes(search.toLowerCase());
    const md = !filterDate || v.tanggal === filterDate;
    const mt = filterTujuan === 'all' || v.tujuan_kunjungan === filterTujuan;
    return ms && md && mt;
  });

  const openAdd = () => { setForm(emptyForm); setEditing(null); setStudentSearch(''); setShowForm(true); };
  const openEdit = (v) => { setForm({ ...v }); setEditing(v); setStudentSearch(''); setShowForm(true); };

  const saveMutation = useMutation({
    mutationFn: async (data) =>
      editing ? base44.entities.StudentVisit.update(editing.id, data) : base44.entities.StudentVisit.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['studentVisits'] }); setShowForm(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.StudentVisit.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['studentVisits'] }),
  });

  const handlePrint = () => {
    const headers = ['No', 'Tanggal', `Nama ${studentWord}`, classWord, `${teacherWord} Pengunjung`, 'Tujuan', 'Yang Ditemui', `Kondisi ${studentWord}`, 'Hasil Kunjungan', 'Tindak Lanjut', 'Status'];
    const rows = filtered.map((v, i) => [
      i + 1,
      v.tanggal ? format(new Date(v.tanggal), 'dd/MM/yyyy') : '-',
      v.nama_siswa || '-', v.kelas_id ? (getClass(v.kelas_id)?.nama_kelas || '-') : '-',
      v.guru_pengunjung || '-', v.tujuan_kunjungan || '-', v.yang_ditemui || '-',
      v.kondisi_siswa || '-', v.hasil_kunjungan || '-', v.tindak_lanjut || '-', v.status || '-'
    ]);
    exportTableToPDF(`Buku Kunjungan Rumah ${studentWord}`, headers, rows, '', '', schoolProfile);
  };

  const statusColor = (s) => {
    if (s === 'Terlaksana') return 'bg-green-100 text-green-700';
    if (s === 'Tidak Ada di Rumah') return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Home className="w-6 h-6 text-purple-600" />
            Buku Kunjungan Rumah {studentWord}
          </h1>
          <p className="text-gray-500 text-sm mt-1">Catatan kunjungan {teacherWord.toLowerCase()} ke rumah {studentWord.toLowerCase()}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-2" />Cetak</Button>
          {canCreate && (
            <Button onClick={openAdd} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-2" />Catat Kunjungan
            </Button>
          )}
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input className="pl-9" placeholder={`Cari nama ${studentWord.toLowerCase()} atau ${teacherWord.toLowerCase()}...`} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Input type="date" className="w-44" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
        <Select value={filterTujuan} onValueChange={setFilterTujuan}>
          <SelectTrigger className="w-60"><SelectValue placeholder="Semua Tujuan" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Tujuan</SelectItem>
            {TUJUAN_LIST.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        {filterDate && <Button variant="ghost" size="sm" onClick={() => setFilterDate('')}>Reset</Button>}
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['No','Tanggal',`Nama ${studentWord}`,classWord,`${teacherWord} Pengunjung`,'Tujuan Kunjungan','Yang Ditemui',`Kondisi ${studentWord}`,'Status','Aksi'].map(h =>
                <th key={h} className="text-left px-3 py-3 font-semibold text-gray-600 text-xs whitespace-nowrap">{h}</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading
              ? <tr><td colSpan={10} className="text-center py-10 text-gray-400">Memuat...</td></tr>
              : filtered.length === 0
              ? <tr><td colSpan={10} className="text-center py-10 text-gray-400">Belum ada data kunjungan</td></tr>
              : filtered.map((v, i) => (
                <tr key={v.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2 text-gray-500 text-xs">{i + 1}</td>
                  <td className="px-3 py-2 text-xs whitespace-nowrap">{v.tanggal ? format(new Date(v.tanggal), 'dd/MM/yyyy') : '-'}</td>
                  <td className="px-3 py-2 font-semibold text-sm">{v.nama_siswa || '-'}</td>
                  <td className="px-3 py-2">
                    {v.kelas_id
                      ? <Badge className="bg-blue-100 text-blue-700 text-xs">{getClass(v.kelas_id)?.nama_kelas || '-'}</Badge>
                      : <span className="text-xs text-gray-400">-</span>}
                  </td>
                  <td className="px-3 py-2 text-xs">{v.guru_pengunjung || '-'}</td>
                  <td className="px-3 py-2 text-xs max-w-[160px]">
                    <span className="bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded text-xs">{v.tujuan_kunjungan}</span>
                  </td>
                  <td className="px-3 py-2 text-xs">{v.yang_ditemui || '-'}</td>
                  <td className="px-3 py-2 text-xs">{v.kondisi_siswa || '-'}</td>
                  <td className="px-3 py-2">
                    <Badge className={`text-xs ${statusColor(v.status)}`}>{v.status || '-'}</Badge>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1">
                      {canEdit && <Button size="sm" variant="ghost" onClick={() => openEdit(v)}><Edit className="w-3.5 h-3.5" /></Button>}
                      {canDelete && (
                        <Button size="sm" variant="ghost" className="text-red-500"
                          onClick={() => { if (confirm('Hapus data kunjungan ini?')) deleteMutation.mutate(v.id); }}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-gray-500">Total: {filtered.length} kunjungan</p>

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Data Kunjungan' : `Catat Kunjungan Rumah ${studentWord}`}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">

            {/* Tanggal & Guru */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block">Tanggal Kunjungan</Label>
                <Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs mb-1 block">{teacherWord} Pengunjung</Label>
                <Select value={form.guru_pengunjung} onValueChange={v => set('guru_pengunjung', v)}>
                  <SelectTrigger><SelectValue placeholder={`Pilih ${teacherWord.toLowerCase()}...`} /></SelectTrigger>
                  <SelectContent>
                    {teachers.map(t => <SelectItem key={t.id} value={t.nama}>{t.nama}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Cari Siswa */}
            <div>
              <Label className="text-xs mb-1 block">Cari {studentWord}</Label>
              <Input
                placeholder={`Ketik nama ${studentWord.toLowerCase()}...`}
                value={studentSearch}
                onChange={e => setStudentSearch(e.target.value)}
              />
              {studentSearch && (
                <div className="border rounded mt-1 max-h-36 overflow-y-auto divide-y">
                  {filteredStudents.map(s => (
                    <button key={s.id} className="w-full text-left px-3 py-2 text-sm hover:bg-blue-50"
                      onClick={() => {
                        set('siswa_id', s.id);
                        set('nama_siswa', s.nama);
                        set('kelas_id', s.kelas_id || '');
                        set('alamat_kunjungan', s.alamat || '');
                        setStudentSearch('');
                      }}>
                      <span className="font-medium">{s.nama}</span>
                      <span className="text-gray-400 text-xs ml-2">— {getClass(s.kelas_id)?.nama_kelas || ''}</span>
                    </button>
                  ))}
                </div>
              )}
              {form.nama_siswa && (
                <p className="text-xs mt-1 text-green-700 font-medium">✓ {form.nama_siswa}
                  {form.kelas_id && <span className="text-gray-500 ml-1">({getClass(form.kelas_id)?.nama_kelas})</span>}
                </p>
              )}
            </div>

            {/* Alamat */}
            <div>
              <Label className="text-xs mb-1 block">Alamat Kunjungan</Label>
              <Input placeholder={`Alamat rumah ${studentWord.toLowerCase()}...`} value={form.alamat_kunjungan} onChange={e => set('alamat_kunjungan', e.target.value)} />
            </div>

            {/* Tujuan & Jumlah hari */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block">Tujuan Kunjungan</Label>
                <Select value={form.tujuan_kunjungan} onValueChange={v => set('tujuan_kunjungan', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{TUJUAN_LIST.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs mb-1 block">Jumlah Hari Tidak Masuk</Label>
                <Input type="number" min="0" placeholder="0" value={form.jumlah_hari_tidak_masuk} onChange={e => set('jumlah_hari_tidak_masuk', e.target.value)} />
              </div>
            </div>

            {/* Yang ditemui & Kondisi siswa */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block">Yang Ditemui</Label>
                <Input placeholder="Nama orang tua/wali..." value={form.yang_ditemui} onChange={e => set('yang_ditemui', e.target.value)} />
              </div>
              <div>
                <Label className="text-xs mb-1 block">Kondisi {studentWord}</Label>
                <Select value={form.kondisi_siswa} onValueChange={v => set('kondisi_siswa', v)}>
                  <SelectTrigger><SelectValue placeholder="Pilih kondisi..." /></SelectTrigger>
                  <SelectContent>{KONDISI_LIST.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            {/* Hasil Kunjungan */}
            <div>
              <Label className="text-xs mb-1 block">Hasil Kunjungan</Label>
              <Textarea rows={3} placeholder="Catatan hasil kunjungan..." value={form.hasil_kunjungan} onChange={e => set('hasil_kunjungan', e.target.value)} />
            </div>

            {/* Tindak Lanjut */}
            <div>
              <Label className="text-xs mb-1 block">Tindak Lanjut</Label>
              <Input placeholder="Rencana tindak lanjut..." value={form.tindak_lanjut} onChange={e => set('tindak_lanjut', e.target.value)} />
            </div>

            {/* Foto Bukti */}
            <div>
              <Label className="text-xs mb-1 block">Foto Bukti Kunjungan</Label>
              {form.foto_bukti_url ? (
                <div className="relative inline-block">
                  <img src={form.foto_bukti_url} alt="Bukti Kunjungan" className="w-full max-h-48 object-cover rounded-lg border" />
                  <button
                    type="button"
                    onClick={() => set('foto_bukti_url', '')}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <label className={`flex items-center gap-2 border-2 border-dashed rounded-lg px-4 py-4 cursor-pointer hover:bg-gray-50 transition-colors ${uploadingPhoto ? 'opacity-50 pointer-events-none' : ''}`}>
                  {uploadingPhoto
                    ? <><div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" /><span className="text-sm text-gray-500">Mengupload...</span></>
                    : <><Upload className="w-4 h-4 text-gray-400" /><span className="text-sm text-gray-500">Klik untuk upload foto bukti kunjungan</span></>
                  }
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                </label>
              )}
              <UploadSizeHint guide="visit_photo" className="mt-1" />
            </div>

            {/* Status */}
            <div>
              <Label className="text-xs mb-1 block">Status Kunjungan</Label>
              <Select value={form.status} onValueChange={v => set('status', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUS_LIST.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
            <Button onClick={() => saveMutation.mutate(form)} className="bg-purple-600 hover:bg-purple-700">Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}