import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, Clock, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import SubjectFormDialog from '@/components/subjects/SubjectFormDialog';
import { baseSubjectName, classesForName, MAPEL_REFERENCES } from '@/lib/subjectUtils';

export default function Subjects() {
  const { canCreate, canEdit, canDelete } = usePageLock('subjects');
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [mergeDialogOpen, setMergeDialogOpen] = useState(false);
  const [merging, setMerging] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [editingSubject, setEditingSubject] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const queryClient = useQueryClient();

  const { data: subjects = [], isLoading } = useQuery({
    queryKey: ['subjects'],
    queryFn: async () => {
      const data = await base44.entities.Subject.list();
      return data.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
    }
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: async () => {
      const data = await base44.entities.Class.list();
      return data.sort((a, b) => String(a.nama_kelas).localeCompare(String(b.nama_kelas), undefined, { numeric: true }));
    }
  });

  const kelasNamaOf = (ids = []) => ids
    .map((id) => classes.find((c) => c.id === id)?.nama_kelas)
    .filter(Boolean)
    .join(', ');

  const duplicateGroups = useMemo(() => {
    const groups = {};
    subjects.forEach((s) => {
      const key = baseSubjectName(s.nama_mapel).toLowerCase();
      if (!key) return;
      (groups[key] = groups[key] || []).push(s);
    });
    return Object.values(groups).filter((g) => {
      if (g.length < 2) return false;
      const seen = new Set();
      return g.some((s) => {
        const ids = s.kelas_ids || [];
        const overlap = ids.some((id) => seen.has(id));
        ids.forEach((id) => seen.add(id));
        return overlap;
      });
    });
  }, [subjects]);

  const noClassSubjects = subjects.filter((s) => !(s.kelas_ids || []).length);

  const handleCreateOrUpdate = async (data, isEdit, id) => {
    if (isEdit) {
      await updateWithProgress(id, data, (id, data) => base44.entities.Subject.update(id, data), {
        title: 'Memperbarui Mata Pelajaran',
        successMessage: 'Mata pelajaran berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['subjects'] }); handleClose(); }
      });
    } else {
      await createWithProgress(data, (data) => base44.entities.Subject.create(data), {
        title: 'Menambah Mata Pelajaran',
        successMessage: 'Mata pelajaran berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['subjects'] }); handleClose(); }
      });
    }
  };

  const handleSave = async (data) => {
    const nama = data.nama_mapel.trim();
    if (!nama) { toast.error('Nama mata pelajaran wajib diisi'); return; }
    const kelas_ids = data.kelas_ids || [];
    const bentrok = subjects.find((s) => s.id !== editingId
      && baseSubjectName(s.nama_mapel).toLowerCase() === nama.toLowerCase()
      && (s.kelas_ids || []).some((id) => kelas_ids.includes(id)));

    if (bentrok) {
      const kelasBentrok = kelasNamaOf((bentrok.kelas_ids || []).filter((id) => kelas_ids.includes(id)));
      toast.error(`"${nama}" sudah terdaftar untuk kelas ${kelasBentrok}. Lepas kelas itu dari salah satu data.`);
      return;
    }

    handleCreateOrUpdate({ ...data, nama_mapel: nama, kelas_ids, kelas_nama: kelasNamaOf(kelas_ids) }, !!editingId, editingId);
  };

  const handleMergeDuplicates = async () => {
    setMergeDialogOpen(false);
    setMerging(true);
    try {
      for (const group of duplicateGroups) {
        const [keeper, ...duplicates] = group;
        const ids = new Set(keeper.kelas_ids || []);
        classesForName(keeper.nama_mapel, classes).forEach((c) => ids.add(c.id));
        duplicates.forEach((dup) => {
          (dup.kelas_ids || []).forEach((id) => ids.add(id));
          classesForName(dup.nama_mapel, classes).forEach((c) => ids.add(c.id));
        });
        const kelas_ids = [...ids];
        const jamPerKelas = {};
        [keeper, ...duplicates].forEach((s) => Object.entries(s.jam_per_kelas || {}).forEach(([id, jam]) => { jamPerKelas[id] = jam; }));
        const jamBersih = {};
        kelas_ids.forEach((id) => { jamBersih[id] = jamPerKelas[id] ?? keeper.jumlah_jam; });
        await base44.entities.Subject.update(keeper.id, {
          nama_mapel: baseSubjectName(keeper.nama_mapel),
          kelas_ids,
          kelas_nama: kelasNamaOf(kelas_ids),
          jam_per_kelas: jamBersih,
        });
        for (const dup of duplicates) {
          for (const ref of MAPEL_REFERENCES) {
            await base44.entities[ref.entity].updateMany({ [ref.field]: dup.id }, { $set: { [ref.field]: keeper.id } });
          }
          await base44.entities.Subject.delete(dup.id);
        }
      }
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
      toast.success('Mapel ganda berhasil digabung');
    } catch (error) {
      console.error('Error merging subjects:', error);
      toast.error('Sebagian data gagal digabung. Silakan coba lagi.');
    } finally {
      setMerging(false);
    }
  };

  const handleDeleteSubject = async (id) => {
    setDeleteDialogOpen(false);
    try {
      await deleteWithProgress(id, (id) => base44.entities.Subject.delete(id), {
        title: 'Menghapus Mata Pelajaran',
        successMessage: 'Mata pelajaran berhasil dihapus',
        errorMessage: 'Gagal menghapus data. Data ini mungkin masih digunakan di tempat lain.',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['subjects'] })
      });
    } catch (error) {
      console.error('Error deleting subject:', error);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setEditingSubject(null);
    setEditingId(null);
  };

  const handleEdit = (subject) => {
    setEditingSubject({ ...subject, kelas_ids: subject.kelas_ids || [] });
    setEditingId(subject.id);
    setIsOpen(true);
  };

  const handleDelete = (subject) => {
    setSelectedSubject(subject);
    setDeleteDialogOpen(true);
  };

  const getTeacherName = (teacherId) => teachers.find((t) => t.id === teacherId)?.nama || '-';

  const columns = [
    { header: 'Nama Mata Pelajaran', accessor: 'nama_mapel' },
    { header: 'Kelas', render: (row) => {
      const ids = row.kelas_ids || [];
      if (ids.length === 0) return <span className="text-gray-400">-</span>;
      return (
        <div className="flex flex-wrap gap-1">
          {ids.map((id) => (
            <Badge key={id} variant="outline">{classes.find((c) => c.id === id)?.nama_kelas || '?'}</Badge>
          ))}
        </div>
      );
    }},
    { header: 'Jumlah Jam/Minggu', render: (row) => {
      const ids = row.kelas_ids || [];
      const per = row.jam_per_kelas || {};
      const berbeda = ids.some((id) => per[id] && Number(per[id]) !== Number(row.jumlah_jam));
      if (!berbeda) {
        return (
          <Badge variant="outline" className="flex items-center gap-1 w-fit">
            <Clock className="w-3 h-3" />
            {row.jumlah_jam} jam
          </Badge>
        );
      }
      return (
        <div className="flex flex-wrap gap-1">
          {ids.map((id) => (
            <Badge key={id} variant="outline" className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {classes.find((c) => c.id === id)?.nama_kelas || '?'}: {per[id] ?? row.jumlah_jam} jam
            </Badge>
          ))}
        </div>
      );
    }},
    { header: 'KKM', render: (row) => (
      <Badge className="bg-blue-100 text-blue-700">{row.kkm || 75}</Badge>
    )},
    { header: 'Guru Pengampu', render: (row) => getTeacherName(row.guru_pengampu_id) }
  ];

  return (
    <div>
      <PageHeader
        title="Mata Pelajaran"
        description={`Total ${subjects.length} mata pelajaran${duplicateGroups.length > 0 ? ` · ${duplicateGroups.length} nama masih ganda` : ''}`}
        actions={
          <div className="flex flex-wrap gap-2">
            {canEdit && duplicateGroups.length > 0 && (
              <Button variant="outline" className="border-amber-300 text-amber-700 hover:bg-amber-50" onClick={() => setMergeDialogOpen(true)}>
                <Wand2 className="w-4 h-4 mr-2" />
                Rapikan Mapel Ganda ({duplicateGroups.length})
              </Button>
            )}
            {canCreate && (
              <Button onClick={() => setIsOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Mapel
              </Button>
            )}
          </div>
        }
      />

      {noClassSubjects.length > 0 && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">{noClassSubjects.length} mata pelajaran belum punya kelas</p>
          <p className="mt-1 text-amber-700">
            {noClassSubjects.map((s) => s.nama_mapel).join(', ')} — klik ikon pensil untuk memilih kelasnya.
          </p>
        </div>
      )}

      <DataTable
        columns={columns}
        data={subjects}
        isLoading={isLoading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        emptyMessage="Belum ada data mata pelajaran"
      />

      <SubjectFormDialog
        open={isOpen}
        subject={editingSubject}
        classes={classes}
        teachers={teachers}
        isProcessing={isProcessing}
        onClose={handleClose}
        onSubmit={handleSave}
      />

      <AlertDialog open={mergeDialogOpen} onOpenChange={setMergeDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rapikan {duplicateGroups.length} Nama Mapel Ganda?</AlertDialogTitle>
            <AlertDialogDescription>
              Mapel seperti "Matematika 10, 11, 12" akan digabung menjadi satu "Matematika" dengan semua kelasnya.
              Jadwal, nilai, dan jurnal yang memakai data ganda ikut dialihkan ke mapel utama, lalu data gandanya dihapus.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleMergeDuplicates} className="bg-amber-600 hover:bg-amber-700">
              Gabungkan Sekarang
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Mata Pelajaran?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus mata pelajaran "{selectedSubject?.nama_mapel}"? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteSubject(selectedSubject?.id)}
              className="bg-red-600 hover:bg-red-700"
              disabled={isProcessing}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <LoadingOverlay {...loadingState} />
      <LoadingOverlay
        isOpen={merging}
        title="Merapikan Mata Pelajaran"
        message="Menggabungkan mapel ganda dan memindahkan jadwal serta nilai…"
      />
    </div>
  );
}