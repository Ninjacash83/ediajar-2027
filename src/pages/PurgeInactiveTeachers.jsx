import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Trash2, AlertTriangle, UserX, CheckSquare, Square, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import ProtectedPage from '@/components/ProtectedPage';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const RELATED_ENTITIES = [
  { name: 'TeacherAttendance', label: 'Kehadiran Guru', field: 'teacher_id' },
  { name: 'TeacherHonorarium', label: 'Honorarium Guru', field: 'teacher_id' },
  { name: 'TeacherDuty', label: 'Piket Guru', field: 'teacher_id' },
  { name: 'TeacherSupervision', label: 'Supervisi Guru', field: 'teacher_id' },
  { name: 'TeacherEvaluation', label: 'Evaluasi Kinerja', field: 'teacher_id' },
  { name: 'TeacherPerformanceAssessment', label: 'Penilaian Kinerja', field: 'teacher_id' },
  { name: 'TeachingJournal', label: 'Jurnal Mengajar', field: 'teacher_id' },
  { name: 'LearningMonitoring', label: 'Monitoring Pembelajaran', field: 'teacher_id' },
  { name: 'Schedule', label: 'Jadwal Pelajaran', field: 'teacher_id' },
  { name: 'TeacherArchiveFile', label: 'Arsip File Guru', field: 'teacher_id' },
];

export default function PurgeInactiveTeachers() {
  const [selectedIds, setSelectedIds] = useState([]);
  const { teacherWord } = useSchoolTerminology();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loadingState, setLoadingState] = useState({ isOpen: false });
  const queryClient = useQueryClient();

  const { data: allTeachers = [], isLoading } = useQuery({
    queryKey: ['teachers-inactive'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  // Guru tidak aktif = status_aktif === false
  const inactiveTeachers = allTeachers.filter(t => t.status_aktif === false);

  const toggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === inactiveTeachers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(inactiveTeachers.map(t => t.id));
    }
  };

  const handlePurge = async () => {
    setConfirmOpen(false);
    const teachersToPurge = inactiveTeachers.filter(t => selectedIds.includes(t.id));

    setLoadingState({
      isOpen: true,
      title: 'Menghapus Data Guru',
      message: 'Memulai proses penghapusan...',
      progress: 0,
      status: 'loading',
      error: null,
    });

    const totalSteps = RELATED_ENTITIES.length + 1;
    let step = 0;

    try {
      // 1. Hapus data terkait per entitas
      for (const entity of RELATED_ENTITIES) {
        setLoadingState(prev => ({
          ...prev,
          message: `Menghapus ${entity.label}...`,
          progress: Math.round((step / totalSteps) * 100),
        }));

        try {
          const allRecords = await base44.entities[entity.name].list();
          const toDelete = allRecords.filter(r => selectedIds.includes(r[entity.field]));
          for (const rec of toDelete) {
            await base44.entities[entity.name].delete(rec.id);
          }
        } catch (e) {
          // skip jika entitas tidak ada atau field tidak cocok
        }
        step++;
      }

      // 2. Hapus data guru itu sendiri
      setLoadingState(prev => ({
        ...prev,
        message: `Menghapus ${teachersToPurge.length} data guru...`,
        progress: Math.round((step / totalSteps) * 100),
      }));

      for (const teacher of teachersToPurge) {
        await base44.entities.Teacher.delete(teacher.id);
      }

      await queryClient.invalidateQueries();

      setLoadingState(prev => ({
        ...prev,
        status: 'success',
        message: `${teachersToPurge.length} guru dan seluruh riwayatnya berhasil dihapus!`,
        progress: 100,
      }));

      setTimeout(() => {
        setLoadingState({ isOpen: false });
        toast.success(`${teachersToPurge.length} guru berhasil dihapus permanen`);
        setSelectedIds([]);
      }, 1500);
    } catch (error) {
      setLoadingState({
        isOpen: true,
        title: 'Error',
        message: 'Terjadi kesalahan saat menghapus',
        status: 'error',
        error: error.message,
      });
      setTimeout(() => setLoadingState({ isOpen: false }), 3000);
    }
  };

  return (
    <ProtectedPage title={`Hapus Data ${teacherWord} Tidak Aktif`}>
      <div>
        <Link to="/Settings" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-4">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Pengaturan
        </Link>
        <PageHeader
          title={`🗑️ Hapus Data ${teacherWord} Tidak Aktif`}
          description="Hapus permanen data guru yang sudah tidak aktif beserta seluruh riwayatnya"
        />

        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-800">
              <p className="font-semibold">Perhatian!</p>
              <p className="mt-1">
                Penghapusan ini bersifat <strong>permanen</strong> dan tidak dapat dibatalkan. Data guru beserta
                seluruh riwayat (kehadiran, honorarium, jurnal mengajar, jadwal, dll.) akan dihapus selamanya.
                Pastikan data sudah di-backup terlebih dahulu.
              </p>
            </div>
          </div>
        </div>

        {/* Entitas yang akan ikut dihapus */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-sm text-gray-600">Data terkait yang akan ikut dihapus:</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {RELATED_ENTITIES.map(e => (
                <Badge key={e.name} variant="outline" className="text-xs">{e.label}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Daftar Guru Tidak Aktif */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <UserX className="w-5 h-5 text-red-600" />
                Guru Tidak Aktif ({inactiveTeachers.length})
              </CardTitle>
              {inactiveTeachers.length > 0 && (
                <button
                  onClick={toggleSelectAll}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
                >
                  {selectedIds.length === inactiveTeachers.length
                    ? <CheckSquare className="w-4 h-4" />
                    : <Square className="w-4 h-4" />
                  }
                  Pilih Semua
                </button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-gray-500 text-sm">Memuat data...</p>
            ) : inactiveTeachers.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-8">Tidak ada guru tidak aktif.</p>
            ) : (
              <div className="space-y-2">
                {inactiveTeachers.map(t => (
                  <div
                    key={t.id}
                    onClick={() => toggleSelect(t.id)}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedIds.includes(t.id)
                        ? 'bg-red-50 border-red-300'
                        : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {selectedIds.includes(t.id)
                      ? <CheckSquare className="w-5 h-5 text-red-600 flex-shrink-0" />
                      : <Square className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    }
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800">{t.nama}</p>
                      <p className="text-xs text-gray-500">
                        {t.nip ? `NIP: ${t.nip} · ` : ''}{t.jabatan || ''}{t.mata_pelajaran ? ` · ${t.mata_pelajaran}` : ''}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs text-red-600 border-red-300 whitespace-nowrap">
                      Tidak Aktif
                    </Badge>
                  </div>
                ))}
              </div>
            )}

            {selectedIds.length > 0 && (
              <div className="mt-4 pt-4 border-t flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  <strong>{selectedIds.length}</strong> guru dipilih
                </p>
                <Button
                  variant="destructive"
                  onClick={() => setConfirmOpen(true)}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Hapus Permanen
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Konfirmasi */}
        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                Hapus {selectedIds.length} Guru Beserta Riwayatnya?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Anda akan menghapus <strong className="text-red-600">{selectedIds.length} guru</strong> beserta{' '}
                <strong>seluruh riwayat</strong> mereka (kehadiran, honorarium, jurnal mengajar, jadwal, dll.)
                secara permanen.
                <br /><br />
                <span className="text-red-600 font-semibold">Tindakan ini TIDAK DAPAT dibatalkan!</span>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={handlePurge}
                className="bg-red-600 hover:bg-red-700"
              >
                Ya, Hapus Permanen
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <LoadingOverlay {...loadingState} />
      </div>
    </ProtectedPage>
  );
}