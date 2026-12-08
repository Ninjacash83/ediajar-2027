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

// Entitas yang memiliki siswa_id dan perlu ikut dihapus
const RELATED_ENTITIES = [
  { name: 'Payment', label: 'Pembayaran SPP' },
  { name: 'StudentAttendance', label: 'Kehadiran Siswa' },
  { name: 'StudentGrade', label: 'Nilai Siswa' },
  { name: 'StudentSavings', label: 'Tabungan Siswa' },
  { name: 'Violation', label: 'Pelanggaran' },
  { name: 'Counseling', label: 'Bimbingan Konseling' },
  { name: 'MedicalRecord', label: 'Rekam Medis' },
  { name: 'StudentPermission', label: 'Perizinan' },
  { name: 'StudentBehavior', label: 'Penilaian Sikap' },
  { name: 'StudentAchievement', label: 'Prestasi' },
  { name: 'StudentDuty', label: 'Piket Siswa' },
  { name: 'StudentProgress', label: 'Progres Belajar' },
  { name: 'StudentVisit', label: 'Kunjungan Siswa' },
  { name: 'StudentSpecialNote', label: 'Catatan Khusus' },
  { name: 'EMoneyTransaction', label: 'Transaksi E-Money' },
  { name: 'StudentEMoney', label: 'E-Money Siswa' },
  { name: 'AssignmentSubmission', label: 'Pengumpulan Tugas' },
  { name: 'CBTResult', label: 'Hasil Ujian CBT' },
  { name: 'BookRequest', label: 'Permintaan Buku' },
  { name: 'Borrowing', label: 'Peminjaman Buku' },
  { name: 'LibraryMember', label: 'Keanggotaan Perpustakaan' },
  { name: 'HealthVisit', label: 'Kunjungan UKS' },
  { name: 'PIPRecipient', label: 'Penerima PIP' },
  { name: 'StudentGraduation', label: 'Data Kelulusan' },
  { name: 'ExamParticipant', label: 'Peserta Ujian' },
];

export default function PurgeInactiveStudents() {
  const [selectedIds, setSelectedIds] = useState([]);
  const { studentWord } = useSchoolTerminology();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loadingState, setLoadingState] = useState({ isOpen: false });
  const queryClient = useQueryClient();

  const { data: allStudents = [], isLoading } = useQuery({
    queryKey: ['students-inactive'],
    queryFn: () => base44.entities.Student.list(),
  });

  // Siswa tidak aktif = yang punya tanggal_keluar atau alasan_keluar
  const inactiveStudents = allStudents.filter(
    s => s.tanggal_keluar || s.alasan_keluar
  );

  const toggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === inactiveStudents.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(inactiveStudents.map(s => s.id));
    }
  };

  const handlePurge = async () => {
    setConfirmOpen(false);
    const studentsToPurge = inactiveStudents.filter(s => selectedIds.includes(s.id));

    setLoadingState({
      isOpen: true,
      title: 'Menghapus Data Siswa',
      message: 'Memulai proses penghapusan...',
      progress: 0,
      status: 'loading',
      error: null,
    });

    let step = 0;
    const totalSteps = RELATED_ENTITIES.length + 1; // entitas terkait + hapus siswa itu sendiri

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
          const toDelete = allRecords.filter(r => selectedIds.includes(r.siswa_id));
          for (const rec of toDelete) {
            await base44.entities[entity.name].delete(rec.id);
          }
        } catch (e) {
          // entitas mungkin tidak ada / tidak ada field siswa_id, skip
        }
        step++;
      }

      // 2. Hapus data siswa itu sendiri
      setLoadingState(prev => ({
        ...prev,
        message: `Menghapus ${studentsToPurge.length} data siswa...`,
        progress: Math.round((step / totalSteps) * 100),
      }));

      for (const student of studentsToPurge) {
        await base44.entities.Student.delete(student.id);
      }

      await queryClient.invalidateQueries();

      setLoadingState(prev => ({
        ...prev,
        status: 'success',
        message: `${studentsToPurge.length} siswa dan seluruh riwayatnya berhasil dihapus!`,
        progress: 100,
      }));

      setTimeout(() => {
        setLoadingState({ isOpen: false });
        toast.success(`${studentsToPurge.length} siswa berhasil dihapus permanen`);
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
    <ProtectedPage title={`Hapus Data ${studentWord} Tidak Aktif`}>
      <div>
        <Link to="/Settings" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-4">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Pengaturan
        </Link>
        <PageHeader
          title={`🗑️ Hapus Data ${studentWord} Tidak Aktif`}
          description="Hapus permanen data siswa yang sudah lulus/keluar beserta seluruh riwayatnya"
        />

        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-800">
              <p className="font-semibold">Perhatian!</p>
              <p className="mt-1">
                Penghapusan ini bersifat <strong>permanen</strong> dan tidak dapat dibatalkan. Data siswa beserta
                seluruh riwayat (pembayaran, nilai, absensi, tabungan, pelanggaran, dll.) akan dihapus selamanya.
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

        {/* Daftar Siswa Tidak Aktif */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <UserX className="w-5 h-5 text-red-600" />
                Siswa Tidak Aktif ({inactiveStudents.length})
              </CardTitle>
              {inactiveStudents.length > 0 && (
                <button
                  onClick={toggleSelectAll}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
                >
                  {selectedIds.length === inactiveStudents.length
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
            ) : inactiveStudents.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-8">Tidak ada siswa tidak aktif.</p>
            ) : (
              <div className="space-y-2">
                {inactiveStudents.map(s => (
                  <div
                    key={s.id}
                    onClick={() => toggleSelect(s.id)}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedIds.includes(s.id)
                        ? 'bg-red-50 border-red-300'
                        : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {selectedIds.includes(s.id)
                      ? <CheckSquare className="w-5 h-5 text-red-600 flex-shrink-0" />
                      : <Square className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    }
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800">{s.nama}</p>
                      <p className="text-xs text-gray-500">NIS: {s.nis} · {s.alasan_keluar || 'Tidak aktif'}</p>
                    </div>
                    {s.tanggal_keluar && (
                      <span className="text-xs text-gray-400 whitespace-nowrap">
                        Keluar: {s.tanggal_keluar}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {selectedIds.length > 0 && (
              <div className="mt-4 pt-4 border-t flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  <strong>{selectedIds.length}</strong> siswa dipilih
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
                Hapus {selectedIds.length} Siswa Beserta Riwayatnya?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Anda akan menghapus <strong className="text-red-600">{selectedIds.length} siswa</strong> beserta{' '}
                <strong>seluruh riwayat</strong> mereka (pembayaran, nilai, absensi, tabungan, pelanggaran, dll.)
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