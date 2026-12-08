import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import DataTable from '@/components/ui/DataTable';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import { BookOpen, Plus, Search, Trash2, Pencil, Filter, Calendar, Printer } from 'lucide-react';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import usePKBMClassFilter from '@/hooks/usePKBMClassFilter';
import PKBMFilters from '@/components/pkbm/PKBMFilters';
import TahfidzSummaryCards from '@/components/tahfidz/TahfidzSummaryCards';

const STATUS_OPTIONS = [
  { value: 'Lancar', label: 'Lancar', color: 'bg-green-100 text-green-700' },
  { value: 'Cukup Lancar', label: 'Cukup Lancar', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'Belum Lancar', label: 'Belum Lancar', color: 'bg-red-100 text-red-700' },
  { value: 'Murojaah', label: 'Murojaah', color: 'bg-blue-100 text-blue-700' },
];

const NILAI_OPTIONS = [
  { value: 'Mumtaz', label: 'Mumtaz' },
  { value: 'Jayyid Jiddan', label: 'Jayyid Jiddan' },
  { value: 'Jayyid', label: 'Jayyid' },
  { value: 'Maqbul', label: 'Maqbul' },
];

const SURAT_LIST = [
  'Al-Fatihah', 'Al-Baqarah', 'Ali Imran', 'An-Nisa', 'Al-Maidah',
  'Al-An\'am', 'Al-A\'raf', 'Al-Anfal', 'At-Taubah', 'Yunus',
  'Hud', 'Yusuf', 'Ar-Ra\'d', 'Ibrahim', 'Al-Hijr',
  'An-Nahl', 'Al-Isra', 'Al-Kahf', 'Maryam', 'Ta Ha',
  'Al-Anbiya', 'Al-Hajj', 'Al-Mu\'minun', 'An-Nur', 'Al-Furqan',
  'Asy-Syu\'ara', 'An-Naml', 'Al-Qasas', 'Al-\'Ankabut', 'Ar-Rum',
  'Luqman', 'As-Sajdah', 'Al-Ahzab', 'Saba', 'Fatir',
  'Ya Sin', 'As-Saffat', 'Sad', 'Az-Zumar', 'Gafir',
  'Fussilat', 'Asy-Syura', 'Az-Zukhruf', 'Ad-Dukhan', 'Al-Jasiyah',
  'Al-Ahqaf', 'Muhammad', 'Al-Fath', 'Al-Hujurat', 'Qaf',
  'Az-Zariyat', 'At-Tur', 'An-Najm', 'Al-Qamar', 'Ar-Rahman',
  'Al-Waqi\'ah', 'Al-Hadid', 'Al-Mujadilah', 'Al-Hasyr', 'Al-Mumtahanah',
  'As-Saff', 'Al-Jumu\'ah', 'Al-Munafiqun', 'At-Tagabun', 'At-Talaq',
  'At-Tahrim', 'Al-Mulk', 'Al-Qalam', 'Al-Haqqah', 'Al-Ma\'arij',
  'Nuh', 'Al-Jinn', 'Al-Muzzammil', 'Al-Muddassir', 'Al-Qiyamah',
  'Al-Insan', 'Al-Mursalat', 'An-Naba', 'An-Nazi\'at', '\'Abasa',
  'At-Takwir', 'Al-Infitar', 'Al-Mutaffifin', 'Al-Insyiqaq', 'Al-Buruj',
  'At-Tariq', 'Al-A\'la', 'Al-Gasyiyah', 'Al-Fajr', 'Al-Balad',
  'Asy-Syams', 'Al-Lail', 'Ad-Duha', 'Asy-Syarh', 'At-Tin',
  'Al-\'Alaq', 'Al-Qadr', 'Al-Bayyinah', 'Az-Zalzalah', 'Al-\'Adiyat',
  'Al-Qari\'ah', 'At-Takasur', 'Al-\'Asr', 'Al-Humazah', 'Al-Fil',
  'Quraisy', 'Al-Ma\'un', 'Al-Kausar', 'Al-Kafirun', 'An-Nasr',
  'Al-Lahab', 'Al-Ikhlas', 'Al-Falaq', 'An-Nas',
];

const initialForm = {
  siswa_id: '',
  siswa_nama: '',
  kelas: '',
  juz: '',
  surat: '',
  ayat_mulai: '',
  ayat_selesai: '',
  tanggal: '',
  nilai: '',
  status: 'Cukup Lancar',
  guru_penguji: '',
  catatan: '',
};

export default function Tahfidz() {
  const { isViewOnly, canCreate, canEdit, canDelete } = usePageLock('tahfidz');
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();
  const queryClient = useQueryClient();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState('');
  const [filterSiswa, setFilterSiswa] = useState('');
  const [filterJuz, setFilterJuz] = useState('');

  const { data: tahfidzData = [], isLoading } = useQuery({
    queryKey: ['tahfidz'],
    queryFn: () => base44.entities.Tahfidz.list('-tanggal'),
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
    queryKey: ['tahfidzTeachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Tahfidz.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tahfidz'] });
      toast.success('Hafalan berhasil dicatat');
      closeDialog();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Tahfidz.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tahfidz'] });
      toast.success('Hafalan berhasil diperbarui');
      closeDialog();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Tahfidz.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tahfidz'] });
      toast.success('Data hafalan dihapus');
      setDeleteId(null);
    },
  });

  const closeDialog = () => {
    setDialogOpen(false);
    setEditing(null);
    setForm(initialForm);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setDialogOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      siswa_id: item.siswa_id || '',
      siswa_nama: item.siswa_nama || '',
      kelas: item.kelas || '',
      juz: item.juz != null ? String(item.juz) : '',
      surat: item.surat || '',
      ayat_mulai: item.ayat_mulai != null ? String(item.ayat_mulai) : '',
      ayat_selesai: item.ayat_selesai != null ? String(item.ayat_selesai) : '',
      tanggal: item.tanggal || '',
      nilai: item.nilai || '',
      status: item.status || 'Cukup Lancar',
      guru_penguji: item.guru_penguji || '',
      catatan: item.catatan || '',
    });
    setDialogOpen(true);
  };

  const handleSelectSiswa = (siswaId) => {
    const s = students.find(st => st.id === siswaId);
    if (s) {
      setForm(prev => ({
        ...prev,
        siswa_id: s.id,
        siswa_nama: s.nama || '',
        kelas: s.kelas || '',
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      juz: parseInt(form.juz) || 0,
      ayat_mulai: parseInt(form.ayat_mulai) || 0,
      ayat_selesai: parseInt(form.ayat_selesai) || 0,
    };

    if (editing) {
      updateMutation.mutate({ id: editing.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const pkbmFilterActive = filterPaket !== '' || filterWilayah !== 'all';
  const pkbmClassIds = new Set(filterClasses(classes).map(c => c.id));
  const pkbmAllowedStudentIds = pkbmFilterActive ? new Set(students.filter(s => pkbmClassIds.has(s.kelas_id)).map(s => s.id)) : null;

  let filtered = tahfidzData;
  if (pkbmAllowedStudentIds) {
    filtered = filtered.filter(h => pkbmAllowedStudentIds.has(h.siswa_id));
  }
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(h =>
      h.siswa_nama?.toLowerCase().includes(q) ||
      h.surat?.toLowerCase().includes(q) ||
      h.guru_penguji?.toLowerCase().includes(q)
    );
  }
  if (filterSiswa) filtered = filtered.filter(h => h.siswa_id === filterSiswa);
  if (filterJuz) filtered = filtered.filter(h => h.juz === parseInt(filterJuz));

  const getStatusColor = (s) => STATUS_OPTIONS.find(o => o.value === s)?.color || 'bg-gray-100 text-gray-700';
  const getStatusLabel = (s) => STATUS_OPTIONS.find(o => o.value === s)?.label || s;

  const handlePrint = () => {
    const headers = ['No', 'Nama Siswa', 'Kelas', 'Juz', 'Surat (Ayat)', 'Tanggal', 'Nilai', 'Status', 'Penguji'];
    const rows = filtered.map((h, i) => [
      i + 1,
      h.siswa_nama || '-',
      h.kelas || '-',
      h.juz ? `Juz ${h.juz}` : '-',
      h.surat ? `${h.surat}${h.ayat_mulai ? ` (${h.ayat_mulai}${h.ayat_selesai ? `-${h.ayat_selesai}` : ''})` : ''}` : '-',
      h.tanggal || '-',
      h.nilai || '-',
      getStatusLabel(h.status),
      h.guru_penguji || '-',
    ]);

    const subtitle = filterJuz ? `Juz ${filterJuz}` : (filterSiswa ? `Siswa: ${students.find(s => s.id === filterSiswa)?.nama || filterSiswa}` : '');
    exportTableToPDF(
      "Laporan Hafalan Tahfidz Al-Qur'an",
      headers,
      rows,
      subtitle,
      '',
      schoolProfile
    );
  };

  const columns = [
    { key: 'siswa_nama', label: 'Nama Siswa', sortable: true, render: (row) => <span className="font-medium text-gray-900">{row?.siswa_nama || '-'}</span> },
    { key: 'kelas', label: 'Kelas', sortable: true },
    { key: 'juz', label: 'Juz', sortable: true, render: (row) => row?.juz ? `Juz ${row.juz}` : '-' },
    { key: 'surat', label: 'Surat', sortable: true, render: (row) => (
      <span>{row?.surat || '-'}{row?.ayat_mulai ? ` (${row.ayat_mulai}${row?.ayat_selesai ? `-${row.ayat_selesai}` : ''})` : ''}</span>
    )},
    { key: 'tanggal', label: 'Tanggal', sortable: true },
    { key: 'status', label: 'Status', sortable: true, render: (row) => <Badge className={getStatusColor(row?.status)}>{getStatusLabel(row?.status)}</Badge> },
    { key: 'guru_penguji', label: 'Penguji', sortable: true },
    ...(!isViewOnly ? [{ key: 'actions', label: '', render: (row) => (
      <div className="flex gap-1">
        {canEdit && <Button size="sm" variant="ghost" onClick={() => openEdit(row)}><Pencil className="w-4 h-4" /></Button>}
        {canDelete && <Button size="sm" variant="ghost" className="text-red-500" onClick={() => setDeleteId(row.id)}><Trash2 className="w-4 h-4" /></Button>}
      </div>
    )}] : []),
  ];

  return (
    <div>
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <BookOpen className="w-7 h-7 text-emerald-600" />
            <span>Tahfidz Al-Qur'an</span>
          </div>
        }
        description="Catat hafalan Al-Qur'an siswa"
        actions={
          <div className="flex gap-2">
            <Button onClick={handlePrint} variant="outline" className="border-emerald-500 text-emerald-700 hover:bg-emerald-50">
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {!isViewOnly && canCreate && (
              <Button onClick={openCreate} className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="w-4 h-4 mr-2" />
                Catat Hafalan
              </Button>
            )}
          </div>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Cari nama, surat, atau pembimbing..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <PKBMFilters
          filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
          filterPaket={filterPaket} setFilterPaket={setFilterPaket}
        />
        <Select value={filterSiswa} onValueChange={setFilterSiswa}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="w-4 h-4 mr-1" />
            <SelectValue placeholder="Semua Siswa" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={null}>Semua Siswa</SelectItem>
            {students.filter(s => !pkbmAllowedStudentIds || pkbmAllowedStudentIds.has(s.id)).map(s => (
              <SelectItem key={s.id} value={s.id}>{s.nama}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterJuz} onValueChange={setFilterJuz}>
          <SelectTrigger className="w-full sm:w-40">
            <Filter className="w-4 h-4 mr-1" />
            <SelectValue placeholder="Semua Juz" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={null}>Semua Juz</SelectItem>
            {Array.from({ length: 30 }, (_, i) => i + 1).map(j => (
              <SelectItem key={j} value={String(j)}>Juz {j}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <TahfidzSummaryCards data={filtered} />

      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={filtered}
            isLoading={isLoading}
            searchable={false}
            emptyMessage="Belum ada data hafalan"
            emptyDescription="Klik 'Catat Hafalan' untuk menambahkan setoran hafalan pertama"
          />
        </CardContent>
      </Card>

      {/* Form Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              {editing ? 'Edit Catatan Hafalan' : 'Tambah Catatan Hafalan'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-3">
            {/* Row 1: Siswa + Tanggal */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Siswa *</Label>
                <Select value={form.siswa_id} onValueChange={handleSelectSiswa} disabled={!!editing}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="-- Pilih Siswa --" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {students.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.nama} {s.kelas ? `(${s.kelas})` : ''}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tanggal Setoran *</Label>
                <div className="relative mt-1">
                  <Input
                    type="date"
                    value={form.tanggal}
                    onChange={e => setForm(p => ({ ...p, tanggal: e.target.value }))}
                    required
                    className="pr-10"
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Row 2: Surat (full width) */}
            <div>
              <Label>Surat *</Label>
              <Select value={form.surat} onValueChange={v => setForm(p => ({ ...p, surat: v }))}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="-- Pilih Surat --" />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {SURAT_LIST.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Row 3: Juz + Ayat Dari + Ayat Sampai */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Juz</Label>
                <Input
                  className="mt-1"
                  placeholder="1-30"
                  value={form.juz}
                  onChange={e => setForm(p => ({ ...p, juz: e.target.value }))}
                />
              </div>
              <div>
                <Label>Ayat Dari *</Label>
                <Input
                  type="number"
                  className="mt-1"
                  placeholder="1"
                  value={form.ayat_mulai}
                  onChange={e => setForm(p => ({ ...p, ayat_mulai: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label>Ayat Sampai *</Label>
                <Input
                  type="number"
                  className="mt-1"
                  placeholder="maks 999"
                  value={form.ayat_selesai}
                  onChange={e => setForm(p => ({ ...p, ayat_selesai: e.target.value }))}
                  required
                />
              </div>
            </div>

            {/* Row 4: Nilai + Status + Guru Penguji */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Nilai</Label>
                <Select value={form.nilai} onValueChange={v => setForm(p => ({ ...p, nilai: v }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="-- Pilih Nilai --" />
                  </SelectTrigger>
                  <SelectContent>
                    {NILAI_OPTIONS.map(o => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map(o => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Guru Penguji</Label>
                <Select value={form.guru_penguji} onValueChange={v => setForm(p => ({ ...p, guru_penguji: v }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="-- Pilih Guru --" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {teachers.map(t => (
                      <SelectItem key={t.id} value={t.nama}>{t.nama}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Row 5: Catatan */}
            <div>
              <Label>Catatan</Label>
              <textarea
                className="mt-1 w-full min-h-[80px] px-3 py-2 rounded-md border border-input bg-background text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
                placeholder="Catatan tambahan..."
                value={form.catatan}
                onChange={e => setForm(p => ({ ...p, catatan: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={closeDialog}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={createMutation.isPending || updateMutation.isPending}>
                Simpan
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Hapus Data Hafalan"
        description="Data hafalan ini akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan."
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}