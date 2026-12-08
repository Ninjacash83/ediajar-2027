import React, { useState } from 'react';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, Plus, Search, Edit, Trash2, Calendar, Users, FileText, Eye, ClipboardCheck } from 'lucide-react';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import JournalAttendanceTab from '@/components/journal/JournalAttendanceTab';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';

const METODE_OPTIONS = ['Ceramah', 'Diskusi', 'PBL', 'PjBL', 'Demonstrasi', 'Praktik', 'Kooperatif', 'Inkuiri', 'Lainnya'];
const PENILAIAN_OPTIONS = ['Tidak Ada', 'Kuis', 'Tugas', 'Observasi', 'Presentasi', 'Praktik', 'Portofolio'];
const PEMAHAMAN_OPTIONS = ['Sangat Baik', 'Baik', 'Cukup', 'Kurang'];
const PARTISIPASI_OPTIONS = ['Sangat Aktif', 'Aktif', 'Cukup Aktif', 'Kurang Aktif'];
const SEMESTER_OPTIONS = ['Ganjil', 'Genap'];

const pemahamanColor = { 'Sangat Baik': 'bg-green-100 text-green-700', 'Baik': 'bg-blue-100 text-blue-700', 'Cukup': 'bg-yellow-100 text-yellow-700', 'Kurang': 'bg-red-100 text-red-700' };

const emptyForm = {
  tanggal: format(new Date(), 'yyyy-MM-dd'),
  kelas_id: '',
  mapel_id: '',
  semester: 'Ganjil',
  tahun_ajaran: '2025/2026',
  topik: '',
  tujuan_pembelajaran: '',
  kegiatan_pembelajaran: '',
  metode_pembelajaran: 'Ceramah',
  media_sumber_belajar: '',
  penilaian: 'Tidak Ada',
  pemahaman_siswa: 'Baik',
  partisipasi_siswa: 'Aktif',
  catatan_kelas: '',
  refleksi_guru: '',
  tindak_lanjut: '',
  lampiran_url: '',
};

export default function TeachingJournal() {
  const { canCreate, canEdit, canDelete } = usePageLock('teaching_journal');
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [filterMapel, setFilterMapel] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || null; },
  });

  const { data: journals = [], isLoading } = useQuery({
    queryKey: ['teachingJournals'],
    queryFn: () => base44.entities.TeachingJournal.list('-tanggal', 100),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const { teacherIdentity, shouldFilterByGuru, isAdminGuru: isAdmin } = useTeacherIdentity();
  const isTeacherLogin = teacherIdentity?.type === 'Guru';
  const filteredSubjects = shouldFilterByGuru
    ? subjects.filter(s => s.guru_pengampu_id === teacherIdentity.id)
    : subjects;

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TeachingJournal.create(data),
    onSuccess: () => { queryClient.invalidateQueries(['teachingJournals']); setShowForm(false); setForm(emptyForm); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TeachingJournal.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries(['teachingJournals']); setShowForm(false); setEditItem(null); setForm(emptyForm); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TeachingJournal.delete(id),
    onSuccess: () => queryClient.invalidateQueries(['teachingJournals']),
  });

  const getKelasName = (id) => classes.find(c => c.id === id)?.nama_kelas || id;
  const getMapelName = (id) => subjects.find(s => s.id === id)?.nama_mapel || id;

  const filtered = journals.filter(j => {
    if (shouldFilterByGuru && j.guru_id && j.guru_id !== teacherIdentity.id) return false;
    const kelasName = getKelasName(j.kelas_id);
    const mapelName = getMapelName(j.mapel_id);
    const matchSearch = !search || j.topik?.toLowerCase().includes(search.toLowerCase()) || kelasName.toLowerCase().includes(search.toLowerCase());
    const matchKelas = !filterKelas || j.kelas_id === filterKelas;
    const matchMapel = !filterMapel || j.mapel_id === filterMapel;
    return matchSearch && matchKelas && matchMapel;
  });

  const openCreate = () => { setEditItem(null); setForm(emptyForm); setShowForm(true); };
  const openEdit = (item) => { setEditItem(item); setForm({ ...emptyForm, ...item }); setShowForm(true); };

  const handleSubmit = () => {
    if (editItem) {
      updateMutation.mutate({ id: editItem.id, data: form });
      return;
    }
    let guruIdToSave = (isTeacherLogin && teacherIdentity?.id !== 'admin_backdoor') ? teacherIdentity.id : null;
    if (!guruIdToSave) {
      try {
        const s = localStorage.getItem('app_identity');
        const identity = s ? JSON.parse(s) : null;
        if (identity?.type === 'Guru' && identity?.id && identity.id !== 'admin_backdoor') guruIdToSave = identity.id;
      } catch {}
    }
    if (!guruIdToSave) {
      toast.error('Tidak dapat menyimpan: identitas guru tidak ditemukan. Silakan login ulang.');
      return;
    }
    createMutation.mutate({ ...form, guru_id: guruIdToSave });
  };

  const setField = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const printPDF = (j) => {
    const headers = ['Keterangan', 'Isi'];
    const rows = [
      ['Tanggal', j.tanggal ? format(new Date(j.tanggal), 'dd MMMM yyyy', { locale: id }) : '-'],
      ['Kelas', getKelasName(j.kelas_id)],
      ['Mata Pelajaran', getMapelName(j.mapel_id)],
      ['Semester', j.semester || '-'],
      ['Tahun Ajaran', j.tahun_ajaran || '-'],
      ['Topik/Materi', j.topik || '-'],
      ['Metode Pembelajaran', j.metode_pembelajaran || '-'],
      ['Media/Sumber Belajar', j.media_sumber_belajar || '-'],
      ['Penilaian', j.penilaian || '-'],
      ['Pemahaman Siswa', j.pemahaman_siswa || '-'],
      ['Partisipasi Siswa', j.partisipasi_siswa || '-'],
      ['Tujuan Pembelajaran', j.tujuan_pembelajaran || '-'],
      ['Kegiatan Pembelajaran', j.kegiatan_pembelajaran || '-'],
      ['Catatan Kelas', j.catatan_kelas || '-'],
      ['Refleksi Guru', j.refleksi_guru || '-'],
      ['Tindak Lanjut', j.tindak_lanjut || '-'],
    ];
    exportTableToPDF(
      'Jurnal Mengajar',
      headers,
      rows,
      `Topik: ${j.topik || '-'}`,
      `Tanggal: ${j.tanggal ? format(new Date(j.tanggal), 'dd MMMM yyyy', { locale: id }) : '-'} | Kelas: ${getKelasName(j.kelas_id)} | Mapel: ${getMapelName(j.mapel_id)}`,
      schoolProfile
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-blue-600" /> Jurnal Mengajar
          </h1>
          <p className="text-gray-500 text-sm mt-1">Dokumentasi kegiatan belajar mengajar harian guru</p>
        </div>
      </div>

      <Tabs defaultValue="jurnal">
        <TabsList className="mb-2">
          <TabsTrigger value="jurnal"><BookOpen className="w-4 h-4 mr-1" />Jurnal Mengajar</TabsTrigger>
          <TabsTrigger value="kehadiran"><ClipboardCheck className="w-4 h-4 mr-1" />Kehadiran Siswa per Mapel</TabsTrigger>
        </TabsList>

        <TabsContent value="jurnal" className="space-y-6">
          {canCreate && <div className="flex justify-end"><Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="w-4 h-4" /> Tambah Jurnal
          </Button></div>}

      {/* Filters */}
      <Card>
...
        <CardContent className="pt-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input placeholder="Cari topik atau kelas..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={filterKelas} onValueChange={setFilterKelas}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Semua Kelas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua Kelas</SelectItem>
                {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filterMapel} onValueChange={setFilterMapel}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Semua Mapel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua Mapel</SelectItem>
                {subjects.map(s => <SelectItem key={s.id} value={s.id}>{formatSubjectLabel(s, teachers, isAdmin)}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Jurnal', value: journals.length, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Bulan Ini', value: journals.filter(j => j.tanggal?.startsWith(format(new Date(), 'yyyy-MM'))).length, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Kelas Diajar', value: [...new Set(journals.map(j => j.kelas_id))].length, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Mapel Diajar', value: [...new Set(journals.map(j => j.mapel_id))].length, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className={`pt-4 text-center ${s.bg} rounded-xl`}>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="text-center py-16 text-gray-400">Memuat...</div>
      ) : filtered.length === 0 ? (
        <Card><CardContent className="text-center py-16 text-gray-400"><BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" /><p>Belum ada jurnal mengajar</p></CardContent></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(j => (
            <Card key={j.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="font-semibold text-gray-900">{j.topik}</span>
                      {j.pemahaman_siswa && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${pemahamanColor[j.pemahaman_siswa] || 'bg-gray-100 text-gray-600'}`}>{j.pemahaman_siswa}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{j.tanggal ? format(new Date(j.tanggal), 'dd MMM yyyy', { locale: id }) : '-'}</span>
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{getKelasName(j.kelas_id)}</span>
                      <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" />{getMapelName(j.mapel_id)}</span>
                      {j.metode_pembelajaran && <Badge variant="outline" className="text-xs">{j.metode_pembelajaran}</Badge>}
                    </div>
                    {j.refleksi_guru && <p className="text-xs text-gray-400 mt-2 line-clamp-1">💭 {j.refleksi_guru}</p>}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button size="sm" variant="ghost" title="Cetak PDF" onClick={() => printPDF(j)} className="text-green-600 hover:text-green-800"><FileText className="w-4 h-4" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => setShowDetail(j)}><Eye className="w-4 h-4" /></Button>
                    {canEdit && <Button size="sm" variant="ghost" onClick={() => openEdit(j)}><Edit className="w-4 h-4" /></Button>}
                    {canDelete && <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-700" onClick={() => deleteMutation.mutate(j.id)}><Trash2 className="w-4 h-4" /></Button>}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItem ? 'Edit Jurnal' : 'Tambah Jurnal Mengajar'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Tanggal *</Label>
                <Input type="date" value={form.tanggal} onChange={e => setField('tanggal', e.target.value)} />
              </div>
              <div>
                <Label>Semester</Label>
                <Select value={form.semester} onValueChange={v => setField('semester', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{SEMESTER_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Kelas *</Label>
                <Select value={form.kelas_id} onValueChange={v => setField('kelas_id', v)}>
                  <SelectTrigger><SelectValue placeholder="Pilih Kelas" /></SelectTrigger>
                  <SelectContent>{classes.map(c => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Mata Pelajaran *</Label>
                <Select value={form.mapel_id} onValueChange={v => setField('mapel_id', v)}>
                  <SelectTrigger><SelectValue placeholder="Pilih Mapel" /></SelectTrigger>
                  <SelectContent>{filteredSubjects.map(s => <SelectItem key={s.id} value={s.id}>{formatSubjectLabel(s, teachers, isAdmin)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tahun Ajaran</Label>
                <Input value={form.tahun_ajaran} onChange={e => setField('tahun_ajaran', e.target.value)} placeholder="2025/2026" />
              </div>
              <div>
                <Label>Metode Pembelajaran</Label>
                <Select value={form.metode_pembelajaran} onValueChange={v => setField('metode_pembelajaran', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{METODE_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Topik/Materi *</Label>
              <Input value={form.topik} onChange={e => setField('topik', e.target.value)} placeholder="Topik yang diajarkan" />
            </div>
            <div>
              <Label>Tujuan Pembelajaran</Label>
              <textarea className="w-full border rounded-md px-3 py-2 text-sm min-h-[70px] focus:outline-none focus:ring-1 focus:ring-ring" value={form.tujuan_pembelajaran} onChange={e => setField('tujuan_pembelajaran', e.target.value)} placeholder="Apa yang diharapkan siswa capai..." />
            </div>
            <div>
              <Label>Kegiatan Pembelajaran</Label>
              <textarea className="w-full border rounded-md px-3 py-2 text-sm min-h-[80px] focus:outline-none focus:ring-1 focus:ring-ring" value={form.kegiatan_pembelajaran} onChange={e => setField('kegiatan_pembelajaran', e.target.value)} placeholder="Deskripsi kegiatan selama pelajaran..." />
            </div>
            <div>
              <Label>Media/Sumber Belajar</Label>
              <Input value={form.media_sumber_belajar} onChange={e => setField('media_sumber_belajar', e.target.value)} placeholder="Buku, video, aplikasi, dll." />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label>Penilaian</Label>
                <Select value={form.penilaian} onValueChange={v => setField('penilaian', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{PENILAIAN_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Pemahaman Siswa</Label>
                <Select value={form.pemahaman_siswa} onValueChange={v => setField('pemahaman_siswa', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{PEMAHAMAN_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Partisipasi Siswa</Label>
                <Select value={form.partisipasi_siswa} onValueChange={v => setField('partisipasi_siswa', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{PARTISIPASI_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Catatan Kelas</Label>
              <textarea className="w-full border rounded-md px-3 py-2 text-sm min-h-[60px] focus:outline-none focus:ring-1 focus:ring-ring" value={form.catatan_kelas} onChange={e => setField('catatan_kelas', e.target.value)} placeholder="Catatan kondisi, perilaku, atau situasi kelas..." />
            </div>
            <div>
              <Label>Refleksi Guru</Label>
              <textarea className="w-full border rounded-md px-3 py-2 text-sm min-h-[70px] focus:outline-none focus:ring-1 focus:ring-ring" value={form.refleksi_guru} onChange={e => setField('refleksi_guru', e.target.value)} placeholder="Refleksi tentang efektivitas pelajaran..." />
            </div>
            <div>
              <Label>Tindak Lanjut</Label>
              <textarea className="w-full border rounded-md px-3 py-2 text-sm min-h-[60px] focus:outline-none focus:ring-1 focus:ring-ring" value={form.tindak_lanjut} onChange={e => setField('tindak_lanjut', e.target.value)} placeholder="Rencana tindak lanjut untuk pertemuan berikutnya..." />
            </div>
            <div>
              <Label>URL Lampiran</Label>
              <Input value={form.lampiran_url} onChange={e => setField('lampiran_url', e.target.value)} placeholder="https://..." />
            </div>

            <div className="flex gap-3 pt-2">
              <Button onClick={handleSubmit} disabled={!form.tanggal || !form.kelas_id || !form.mapel_id || !form.topik} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                {editItem ? 'Simpan Perubahan' : 'Simpan Jurnal'}
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">Batal</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      {showDetail && (
        <Dialog open={!!showDetail} onOpenChange={() => setShowDetail(null)}>
          <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" /> Detail Jurnal Mengajar
                <Button size="sm" variant="outline" className="ml-auto text-green-700 border-green-300 hover:bg-green-50" onClick={() => printPDF(showDetail)}>
                  <FileText className="w-4 h-4" /> Cetak PDF
                </Button>
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 py-2 text-sm">
              {[
                ['Tanggal', showDetail.tanggal ? format(new Date(showDetail.tanggal), 'dd MMMM yyyy', { locale: id }) : '-'],
                ['Kelas', getKelasName(showDetail.kelas_id)],
                ['Mata Pelajaran', getMapelName(showDetail.mapel_id)],
                ['Semester', showDetail.semester],
                ['Tahun Ajaran', showDetail.tahun_ajaran],
                ['Topik/Materi', showDetail.topik],
                ['Metode', showDetail.metode_pembelajaran],
                ['Media/Sumber', showDetail.media_sumber_belajar],
                ['Penilaian', showDetail.penilaian],
                ['Pemahaman Siswa', showDetail.pemahaman_siswa],
                ['Partisipasi Siswa', showDetail.partisipasi_siswa],
              ].map(([label, val]) => val && (
                <div key={label} className="flex gap-2">
                  <span className="text-gray-500 min-w-36">{label}</span>
                  <span className="font-medium text-gray-900">{val}</span>
                </div>
              ))}
              {showDetail.tujuan_pembelajaran && <div><p className="text-gray-500 mb-1">Tujuan Pembelajaran</p><p className="bg-gray-50 rounded p-2">{showDetail.tujuan_pembelajaran}</p></div>}
              {showDetail.kegiatan_pembelajaran && <div><p className="text-gray-500 mb-1">Kegiatan Pembelajaran</p><p className="bg-gray-50 rounded p-2">{showDetail.kegiatan_pembelajaran}</p></div>}
              {showDetail.catatan_kelas && <div><p className="text-gray-500 mb-1">Catatan Kelas</p><p className="bg-gray-50 rounded p-2">{showDetail.catatan_kelas}</p></div>}
              {showDetail.refleksi_guru && <div><p className="text-gray-500 mb-1">Refleksi Guru</p><p className="bg-blue-50 rounded p-2">{showDetail.refleksi_guru}</p></div>}
              {showDetail.tindak_lanjut && <div><p className="text-gray-500 mb-1">Tindak Lanjut</p><p className="bg-yellow-50 rounded p-2">{showDetail.tindak_lanjut}</p></div>}
              {showDetail.lampiran_url && <div><p className="text-gray-500 mb-1">Lampiran</p><a href={showDetail.lampiran_url} target="_blank" rel="noreferrer" className="text-blue-600 underline break-all">{showDetail.lampiran_url}</a></div>}
            </div>
          </DialogContent>
        </Dialog>
      )}
        </TabsContent>

        <TabsContent value="kehadiran">
          <JournalAttendanceTab classes={classes} subjects={filteredSubjects} teacherIdentity={teacherIdentity} />
        </TabsContent>
      </Tabs>
    </div>
  );
}