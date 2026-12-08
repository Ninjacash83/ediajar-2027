import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { BookOpen, Plus, Pencil, Trash2, ExternalLink, FileText, Printer } from 'lucide-react';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { toast } from 'sonner';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import useInitialClass from '@/hooks/useInitialClass';
import usePageLock from '@/components/utils/usePageLock';
import ProtectedPage from '@/components/ProtectedPage';
import StudentBackButton from '@/components/student/StudentBackButton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function MPLSMateri() {
  const { classWord, isMadrasah } = useSchoolTerminology();
  const mplsLabel = isMadrasah ? 'MATAMUDA' : 'MPLS';
  const queryClient = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nama_kegiatan: '', tanggal: '', kelas_id: '', deskripsi: '', materi_url: '', pic: '' });
  const { isViewOnly, canCreate, canEdit, canDelete } = usePageLock('mpls_materi');

  const { data: activities = [] } = useQuery({
    queryKey: ['mplsActivities'],
    queryFn: () => base44.entities.MPLSActivity.list('-tanggal'),
  });
  const { initialClasses, classes, schoolProfile } = useInitialClass();
  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const handlePrint = () => {
    const rows = materiList.map(m => [
      m.nama_kegiatan || '-',
      m.tanggal ? new Date(m.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-',
      m.kelas_id ? getClassName(m.kelas_id) : 'Semua',
      m.pic || '-',
      m.materi_url || '-',
    ]);
    exportTableToPDF(
      `Materi ${mplsLabel}`,
      ['Judul Materi', 'Tanggal', classWord, 'Penanggung Jawab', 'URL Materi'],
      rows,
      '',
      '',
      schoolProfile
    );
  };

  const materiList = activities.filter(a => a.jenis === 'Materi');
  const getClassName = (id) => classes.find(c => c.id === id)?.nama_kelas || 'Semua';

  const openAdd = () => {
    setEditing(null);
    setForm({ nama_kegiatan: '', tanggal: '', kelas_id: '', deskripsi: '', materi_url: '', pic: '' });
    setShowDialog(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ nama_kegiatan: item.nama_kegiatan, tanggal: item.tanggal || '', kelas_id: item.kelas_id || '', deskripsi: item.deskripsi || '', materi_url: item.materi_url || '', pic: item.pic || '' });
    setShowDialog(true);
  };

  const save = async () => {
    if (!form.nama_kegiatan) {
      toast.error('Nama materi wajib diisi');
      return;
    }
    try {
      const payload = { ...form, jenis: 'Materi', status: editing?.status || 'Terjadwal' };
      if (editing) {
        await base44.entities.MPLSActivity.update(editing.id, payload);
        toast.success(`Materi ${mplsLabel} diperbarui`);
      } else {
        await base44.entities.MPLSActivity.create(payload);
        toast.success(`Materi ${mplsLabel} ditambahkan`);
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
    toast.success('Materi dihapus');
  };

  return (
    <ProtectedPage title="Materi MPLS">
    <StudentBackButton />
    <div>
      <PageHeader
        title={`Materi ${mplsLabel}`}
        description={isMadrasah ? "Kelola materi/dokumen Masa Ta'aruf Murid Madrasah" : 'Kelola materi/dokumen Masa Pengenalan Lingkungan Sekolah'}
        actions={!isViewOnly && <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-1" /> Cetak PDF</Button>
          <Button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-1" /> Tambah Materi</Button>
        </div>}
      />

      {materiList.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-400">
            <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-200" />
            <p>Belum ada materi MPLS. Klik "Tambah Materi" untuk membuat.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {materiList.map(m => (
            <Card key={m.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-5">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 truncate">{m.nama_kegiatan}</h3>
                    <p className="text-xs text-gray-400">{m.tanggal ? new Date(m.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}</p>
                  </div>
                </div>
                {m.deskripsi && <p className="text-sm text-gray-500 line-clamp-2 mb-3">{m.deskripsi}</p>}
                <div className="flex items-center gap-2 text-xs text-gray-400 mb-3">
                  <span>{classWord}: {m.kelas_id ? getClassName(m.kelas_id) : 'Semua'}</span>
                  {m.pic && <span>• PIC: {m.pic}</span>}
                </div>
                <div className="flex items-center gap-2">
                  {m.materi_url && (
                    <Button variant="outline" size="sm" onClick={() => window.open(m.materi_url, '_blank')}>
                      <ExternalLink className="w-3.5 h-3.5 mr-1" /> Buka Materi
                    </Button>
                  )}
                  {!isViewOnly && <>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(m)}><Pencil className="w-3.5 h-3.5 text-blue-500" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => remove(m.id)}><Trash2 className="w-3.5 h-3.5 text-red-500" /></Button>
                  </>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? `Edit Materi ${mplsLabel}` : `Tambah Materi ${mplsLabel}`}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="mb-1 block">Judul Materi *</Label>
              <Input value={form.nama_kegiatan} onChange={e => setForm({ ...form, nama_kegiatan: e.target.value })} placeholder="Contoh: Materi Pengenalan Sekolah" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1 block">Tanggal</Label>
                <Input type="date" value={form.tanggal} onChange={e => setForm({ ...form, tanggal: e.target.value })} />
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
            </div>
            <div>
              <Label className="mb-1 block">Deskripsi</Label>
              <Input value={form.deskripsi} onChange={e => setForm({ ...form, deskripsi: e.target.value })} placeholder="Ringkasan materi" />
            </div>
            <div>
              <Label className="mb-1 block">URL Materi / Link Dokumen</Label>
              <Input value={form.materi_url} onChange={e => setForm({ ...form, materi_url: e.target.value })} placeholder="https://... atau link Google Drive" />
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