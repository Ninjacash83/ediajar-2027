import React, { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Pencil, Copy, Printer, Trash2, FileSpreadsheet, Search } from 'lucide-react';
import BlueprintFormDialog from '@/components/assessment/BlueprintFormDialog';
import { buildKisiKisiHtml, openPrintWindow } from '@/lib/assessment/print';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';

const countBy = (items, key) => items.reduce((acc, it) => {
  const k = it[key] || '-';
  acc[k] = (acc[k] || 0) + 1;
  return acc;
}, {});

export default function KisiKisiSoal() {
  const queryClient = useQueryClient();
  const { teacherIdentity, isTeacherLogin, teacherRecord } = useTeacherIdentity();
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const { data: blueprints = [] } = useQuery({
    queryKey: ['assessmentBlueprints'],
    queryFn: () => base44.entities.AssessmentBlueprint.list('-created_date'),
  });

  const { data: school } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const list = await base44.entities.SchoolProfile.list(); return list[0] || null; },
  });

  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });

  const kurikulum = useMemo(() => teachers.find((t) => t.tugas_tambahan === 'Waka Kurikulum') || null, [teachers]);
  const defaultTeacher = isTeacherLogin ? (teacherRecord || { id: teacherIdentity?.id, nama: teacherIdentity?.name }) : null;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return blueprints.filter((b) =>
      !q ||
      (b.nama_kisi || '').toLowerCase().includes(q) ||
      (b.mata_pelajaran || '').toLowerCase().includes(q) ||
      (b.kelas_nama || '').toLowerCase().includes(q) ||
      (b.guru_nama || '').toLowerCase().includes(q)
    );
  }, [blueprints, search]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['assessmentBlueprints'] });

  const handleSave = async (payload) => {
    setIsSaving(true);
    try {
      if (editing) {
        await base44.entities.AssessmentBlueprint.update(editing.id, payload);
        toast.success('Kisi-kisi berhasil diperbarui');
      } else {
        await base44.entities.AssessmentBlueprint.create(payload);
        toast.success('Kisi-kisi berhasil disimpan');
      }
      refresh();
      setFormOpen(false);
      setEditing(null);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDuplicate = async (item) => {
    const { id, created_by_id, created_date, updated_date, ...rest } = item;
    await base44.entities.AssessmentBlueprint.create({ ...rest, nama_kisi: `${item.nama_kisi} (Salinan)` });
    toast.success('Kisi-kisi diduplikasi');
    refresh();
  };

  const handleDelete = async () => {
    await base44.entities.AssessmentBlueprint.delete(deleteTarget.id);
    toast.success('Kisi-kisi dihapus');
    setDeleteTarget(null);
    refresh();
  };

  const handlePrint = (item) => {
    const guru = teachers.find((t) => t.id === item.guru_id) || { nama: item.guru_nama };
    openPrintWindow(buildKisiKisiHtml(item, { school, guru, kurikulum }));
  };

  const handleExportExcel = (item) => {
    const items = item.items || [];
    const rows = [
      ['KISI-KISI SOAL'],
      ['Sekolah', school?.nama_sekolah || ''],
      ['Nama Kisi-Kisi', item.nama_kisi || ''],
      ['Mata Pelajaran', item.mata_pelajaran || ''],
      ['Kelas', item.kelas_nama || ''],
      ['Tahun Pelajaran', item.tahun_ajaran || ''],
      ['Semester', item.semester || ''],
      ['Jenis Ujian', item.jenis_ujian || ''],
      ['Guru Penyusun', item.guru_nama || ''],
      [],
      ['No', 'Kompetensi / CP', 'Tujuan Pembelajaran', 'Materi Pokok', 'Indikator Soal', 'Level Kognitif', 'Bentuk Soal', 'Nomor Soal', 'Tingkat Kesukaran', 'Bobot'],
      ...items.map((it, idx) => [
        idx + 1, it.kompetensi || '', it.tujuan_pembelajaran || '', it.materi || '',
        it.indikator_soal || '', it.level_kognitif || '', it.bentuk_soal || '',
        it.nomor_soal || '', it.tingkat_kesukaran || '', it.bobot || '',
      ]),
    ];
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 5 }, { wch: 40 }, { wch: 35 }, { wch: 25 }, { wch: 40 }, { wch: 16 }, { wch: 20 }, { wch: 10 }, { wch: 16 }, { wch: 8 }];
    XLSX.utils.book_append_sheet(wb, ws, 'Kisi-Kisi');
    XLSX.writeFile(wb, `Kisi-Kisi_${(item.mata_pelajaran || 'mapel').replace(/\s+/g, '_')}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-white p-4 lg:p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="📘 Kisi-Kisi Soal"
          description="Susun kisi-kisi ujian berdasarkan kompetensi, indikator, dan level kognitif"
          actions={
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setEditing(null); setFormOpen(true); }}>
              <Plus className="w-4 h-4 mr-2" /> Tambah Kisi-Kisi
            </Button>
          }
        />

        <div className="bg-white rounded-2xl border shadow-sm p-4 mb-4 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama kisi-kisi, mapel, kelas, atau guru..." className="pl-9" />
          </div>
          <span className="ml-auto text-xs text-gray-500">{filtered.length} kisi-kisi</span>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed p-12 text-center text-gray-500">
            Belum ada kisi-kisi. Klik "Tambah Kisi-Kisi" untuk mulai menyusun.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filtered.map((item) => {
              const items = item.items || [];
              const level = countBy(items, 'level_kognitif');
              const bentuk = countBy(items, 'bentuk_soal');
              const kesukaran = countBy(items, 'tingkat_kesukaran');
              return (
                <div key={item.id} className="bg-white rounded-2xl border shadow-sm p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-gray-800 leading-tight">{item.nama_kisi}</h3>
                      <p className="text-sm text-gray-600 mt-0.5">
                        {item.mata_pelajaran || '-'} • {item.kelas_nama || '-'}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {item.jenis_ujian || '-'} • {item.tahun_ajaran || '-'} • {item.semester || '-'} • {item.guru_nama || '-'}
                      </p>
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">{items.length} butir</Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px]">
                    <div className="bg-slate-50 rounded-lg p-2">
                      <p className="font-semibold text-gray-600 mb-1">Level Kognitif</p>
                      {Object.keys(level).length === 0 ? <p className="text-gray-400">-</p> : Object.entries(level).map(([k, v]) => <p key={k}>{k.split(':')[0]} : {v}</p>)}
                    </div>
                    <div className="bg-slate-50 rounded-lg p-2">
                      <p className="font-semibold text-gray-600 mb-1">Bentuk Soal</p>
                      {Object.keys(bentuk).length === 0 ? <p className="text-gray-400">-</p> : Object.entries(bentuk).map(([k, v]) => <p key={k}>{k} : {v}</p>)}
                    </div>
                    <div className="bg-slate-50 rounded-lg p-2">
                      <p className="font-semibold text-gray-600 mb-1">Kesukaran</p>
                      {Object.keys(kesukaran).length === 0 ? <p className="text-gray-400">-</p> : Object.entries(kesukaran).map(([k, v]) => <p key={k}>{k} : {v}</p>)}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button size="sm" variant="outline" onClick={() => { setEditing(item); setFormOpen(true); }}>
                      <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleDuplicate(item)}>
                      <Copy className="w-3.5 h-3.5 mr-1" /> Duplikasi
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handlePrint(item)}>
                      <Printer className="w-3.5 h-3.5 mr-1" /> Cetak PDF
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleExportExcel(item)}>
                      <FileSpreadsheet className="w-3.5 h-3.5 mr-1" /> Excel
                    </Button>
                    <Button size="sm" variant="ghost" className="text-red-500 ml-auto" onClick={() => setDeleteTarget(item)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <BlueprintFormDialog
        open={formOpen}
        onOpenChange={(v) => { setFormOpen(v); if (!v) setEditing(null); }}
        initial={editing}
        subjects={subjects}
        classes={classes}
        teachers={teachers}
        school={school}
        defaultTeacher={defaultTeacher}
        onSave={handleSave}
        isSaving={isSaving}
      />

      <AlertDialog open={!!deleteTarget} onOpenChange={(v) => !v && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kisi-Kisi?</AlertDialogTitle>
            <AlertDialogDescription>
              Kisi-kisi "{deleteTarget?.nama_kisi}" beserta seluruh indikatornya akan dihapus permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}