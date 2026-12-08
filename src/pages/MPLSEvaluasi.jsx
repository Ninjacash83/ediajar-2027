import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Star, Plus, Pencil, Trash2, Printer } from 'lucide-react';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import useInitialClass from '@/hooks/useInitialClass';
import usePageLock from '@/components/utils/usePageLock';
import ProtectedPage from '@/components/ProtectedPage';
import StudentBackButton from '@/components/student/StudentBackButton';

const ASPEK_OPTIONS = ['Keseluruhan', 'Materi', 'Kegiatan', 'Panitia', 'Fasilitas'];
const PENILAIAN_OPTIONS = ['Sangat Baik', 'Baik', 'Cukup', 'Kurang'];
const penilaianColor = {
  'Sangat Baik': 'bg-green-100 text-green-700',
  'Baik': 'bg-blue-100 text-blue-700',
  'Cukup': 'bg-yellow-100 text-yellow-700',
  'Kurang': 'bg-red-100 text-red-700',
};

export default function MPLSEvaluasi() {
  const { studentWord, classWord, isMadrasah } = useSchoolTerminology();
  const mplsLabel = isMadrasah ? 'MATAMUDA' : 'MPLS';
  const queryClient = useQueryClient();
  const [filterKelas, setFilterKelas] = useState('all');
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ siswa_id: '', kelas_id: '', tanggal: '', aspek: 'Keseluruhan', penilaian: 'Baik', catatan: '' });
  const { isViewOnly, canCreate, canEdit, canDelete } = usePageLock('mpls_evaluasi');

  const studentIdentity = (() => {
    try {
      const saved = localStorage.getItem('app_identity');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  })();

  const { data: evaluations = [] } = useQuery({
    queryKey: ['mplsEvaluations'],
    queryFn: () => base44.entities.MPLSEvaluation.list('-created_date'),
  });
  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list(),
  });
  const { initialClassId, initialClasses, classes, schoolProfile } = useInitialClass();

  useEffect(() => {
    if (initialClassId && filterKelas === 'all') {
      setFilterKelas(initialClassId);
    }
  }, [initialClassId]);

  const getStudentName = (id) => students.find(s => s.id === id)?.nama || '-';
  const getClassName = (id) => classes.find(c => c.id === id)?.nama_kelas || '-';

  const filtered = isViewOnly
    ? evaluations.filter(e => e.siswa_id === studentIdentity?.id)
    : evaluations.filter(e => filterKelas === 'all' || e.kelas_id === filterKelas);

  const openAdd = () => {
    setEditing(null);
    setForm({ siswa_id: '', kelas_id: '', tanggal: new Date().toISOString().split('T')[0], aspek: 'Keseluruhan', penilaian: 'Baik', catatan: '' });
    setShowDialog(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ ...item });
    setShowDialog(true);
  };

  const save = async () => {
    if (!form.siswa_id || !form.penilaian) {
      toast.error(`${studentWord} dan penilaian wajib diisi`);
      return;
    }
    try {
      const payload = { ...form, kelas_id: form.kelas_id || students.find(s => s.id === form.siswa_id)?.kelas_id || '' };
      if (editing) {
        await base44.entities.MPLSEvaluation.update(editing.id, payload);
        toast.success('Evaluasi diperbarui');
      } else {
        await base44.entities.MPLSEvaluation.create(payload);
        toast.success('Evaluasi ditambahkan');
      }
      queryClient.invalidateQueries({ queryKey: ['mplsEvaluations'] });
      setShowDialog(false);
    } catch {
      toast.error('Gagal menyimpan');
    }
  };

  const remove = async (id) => {
    await base44.entities.MPLSEvaluation.delete(id);
    queryClient.invalidateQueries({ queryKey: ['mplsEvaluations'] });
    toast.success('Evaluasi dihapus');
  };

  const handlePrint = () => {
    const rows = filtered.map((e, idx) => [
      String(idx + 1),
      getStudentName(e.siswa_id),
      e.kelas_id ? getClassName(e.kelas_id) : '-',
      e.aspek || '-',
      e.penilaian || '-',
      e.catatan || '-',
    ]);
    exportTableToPDF(
      `Evaluasi ${mplsLabel}`,
      ['No', studentWord, classWord, 'Aspek', 'Penilaian', 'Catatan'],
      rows,
      filterKelas === 'all' ? `Filter: Semua ${classWord}` : `Filter ${classWord}: ${getClassName(filterKelas)}`,
      '',
      schoolProfile
    );
  };

  const summary = PENILAIAN_OPTIONS.map(p => ({
    penilaian: p,
    count: filtered.filter(e => e.penilaian === p).length,
  }));

  return (
    <ProtectedPage title="Evaluasi MPLS">
    <StudentBackButton />
    <div>
      <PageHeader
        title={`Evaluasi ${mplsLabel}`}
        description={`Evaluasi ${studentWord.toLowerCase()} terhadap ${isMadrasah ? "Masa Ta'aruf Murid Madrasah" : 'Masa Pengenalan Lingkungan Sekolah'}`}
        actions={!isViewOnly && <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" /> Cetak PDF</Button>
          <Button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-1" /> Tambah Evaluasi</Button>
        </div>}
      />

      <div className="grid grid-cols-4 gap-3 mb-4">
        {summary.map(s => (
          <Card key={s.penilaian} className="border-2">
            <CardContent className="pt-4 text-center">
              <p className={`text-2xl font-bold ${penilaianColor[s.penilaian]?.split(' ')[1] || ''}`}>{s.count}</p>
              <p className="text-xs text-gray-500">{s.penilaian}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {!isViewOnly && (
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-end gap-4">
            <div className="w-full md:w-64">
              <Label className="text-sm font-medium mb-1 block">Filter {classWord}</Label>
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

      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-gray-400">
              <Star className="w-12 h-12 mx-auto mb-3 text-gray-200" />
              <p>Belum ada evaluasi MPLS. Klik "Tambah Evaluasi" untuk membuat.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="w-12">No</TableHead>
                  <TableHead>{studentWord}</TableHead>
                  <TableHead>{classWord}</TableHead>
                  <TableHead>Aspek</TableHead>
                  <TableHead>Penilaian</TableHead>
                  <TableHead>Catatan</TableHead>
                  {!isViewOnly && <TableHead className="text-right">Aksi</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((e, idx) => (
                  <TableRow key={e.id} className="hover:bg-gray-50">
                    <TableCell className="text-gray-400">{idx + 1}</TableCell>
                    <TableCell className="font-medium text-gray-800">{getStudentName(e.siswa_id)}</TableCell>
                    <TableCell className="text-sm">{e.kelas_id ? getClassName(e.kelas_id) : '-'}</TableCell>
                    <TableCell><Badge variant="outline">{e.aspek || '-'}</Badge></TableCell>
                    <TableCell><Badge className={penilaianColor[e.penilaian] || 'bg-gray-100'}>{e.penilaian}</Badge></TableCell>
                    <TableCell className="text-sm text-gray-500 max-w-xs truncate">{e.catatan || '-'}</TableCell>
                    <TableCell className="text-right">
                      {!isViewOnly && <>
                        <Button variant="ghost" size="icon" onClick={() => openEdit(e)}><Pencil className="w-4 h-4 text-blue-500" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => remove(e.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                      </>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Evaluasi' : `Tambah Evaluasi ${mplsLabel}`}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
            <div className="md:col-span-2">
              <Label className="mb-1 block">{studentWord} *</Label>
              <Select value={form.siswa_id} onValueChange={v => setForm({ ...form, siswa_id: v, kelas_id: students.find(s => s.id === v)?.kelas_id || form.kelas_id })}>
                <SelectTrigger className="w-full"><SelectValue placeholder={`Pilih ${studentWord}`} /></SelectTrigger>
                <SelectContent>
                  {students.map(s => <SelectItem key={s.id} value={s.id}>{s.nama} ({s.nis || '-'})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1 block">Tanggal</Label>
              <Input type="date" value={form.tanggal || ''} onChange={e => setForm({ ...form, tanggal: e.target.value })} />
            </div>
            <div>
              <Label className="mb-1 block">Aspek</Label>
              <Select value={form.aspek} onValueChange={v => setForm({ ...form, aspek: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ASPEK_OPTIONS.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Label className="mb-1 block">Penilaian *</Label>
              <div className="flex gap-2">
                {PENILAIAN_OPTIONS.map(p => (
                  <button key={p} onClick={() => setForm({ ...form, penilaian: p })}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      form.penilaian === p ? penilaianColor[p] : 'bg-white text-gray-400 border-gray-200 hover:bg-gray-50'
                    }`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <Label className="mb-1 block">Catatan / Saran</Label>
              <Input value={form.catatan || ''} onChange={e => setForm({ ...form, catatan: e.target.value })} placeholder="Catatan atau saran dari siswa" />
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