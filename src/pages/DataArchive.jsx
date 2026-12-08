import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Archive, Database, Trash2, Copy, MoveRight, History, AlertTriangle, CheckCircle, Loader2, Search, FileText, Eye } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const ARCHIVABLE_ENTITIES = [
  // Entities with direct tahun_ajaran
  { name: 'RKAS', label: 'RKAS', filterField: 'tahun_ajaran', strategy: 'direct' },
  // Student-based
  { name: 'Student', label: 'Data Siswa', filterField: 'tahun_masuk', strategy: 'student_year' },
  // Student-related (di-filter via siswa_id dari student list)
  { name: 'StudentAttendance', label: 'Kehadiran Siswa', strategy: 'by_student_ids' },
  { name: 'StudentGrade', label: 'Nilai Siswa', strategy: 'by_student_ids' },
  { name: 'Payment', label: 'Pembayaran', strategy: 'by_student_ids' },
  { name: 'StudentSavings', label: 'Tabungan Siswa', strategy: 'by_student_ids' },
  { name: 'StudentPermission', label: 'Perizinan Siswa', strategy: 'by_student_ids' },
  { name: 'Counseling', label: 'Bimbingan Konseling', strategy: 'by_student_ids' },
  { name: 'StudentBehavior', label: 'Penilaian Sikap', strategy: 'by_student_ids' },
  { name: 'Violation', label: 'Pelanggaran Siswa', strategy: 'by_student_ids' },
  { name: 'StudentAchievement', label: 'Prestasi Siswa', strategy: 'by_student_ids' },
  { name: 'StudentSpecialNote', label: 'Catatan Khusus Siswa', strategy: 'by_student_ids' },
  { name: 'StudentVisit', label: 'Kunjungan Siswa', strategy: 'by_student_ids' },
  { name: 'HealthVisit', label: 'Kunjungan UKS', strategy: 'by_student_ids' },
  { name: 'MedicalRecord', label: 'Rekam Medis', strategy: 'by_student_ids' },
  { name: 'StudentEMoney', label: 'E-Money Siswa', strategy: 'by_student_ids' },
  { name: 'EMoneyTransaction', label: 'Transaksi E-Money', strategy: 'by_student_ids' },
  { name: 'StudentDuty', label: 'Piket Siswa', strategy: 'by_student_ids' },
  { name: 'StudentRegistration', label: 'Pendaftaran Siswa Baru', strategy: 'by_student_ids' },
  { name: 'AssignmentSubmission', label: 'Pengumpulan Tugas', strategy: 'by_student_ids' },
  { name: 'StudentProgress', label: 'Progres Belajar', strategy: 'by_student_ids' },
];

export default function DataArchive() {
  const queryClient = useQueryClient();
  const { t } = useSchoolTerminology();
  const { canCreate, canDelete } = usePageLock('data_archive');
  const [tahunAjaran, setTahunAjaran] = useState('');
  const [operationMode, setOperationMode] = useState('move');
  const [selectedEntities, setSelectedEntities] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [entityCounts, setEntityCounts] = useState({});
  const [scanDone, setScanDone] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [note, setNote] = useState('');
  const [loadingState, setLoadingState] = useState({
    isOpen: false,
    title: '',
    message: '',
    progress: null,
    status: 'loading',
    error: null,
  });

  // Normalisasi ke format tahun ajaran (2023/2024)
  const normalizeYear = (y) => {
    const s = String(y).trim();
    if (/^\d{4}\/\d{4}$/.test(s)) return s;
    if (/^\d{4}$/.test(s)) return `${s}/${String(Number(s) + 1)}`;
    return s;
  };

  // Tahun ajaran unik dari RKAS, data siswa, + tahun saat ini & sekitarnya
  const { data: availableYears = [] } = useQuery({
    queryKey: ['archive_available_years'],
    queryFn: async () => {
      const [rkasData, studentData] = await Promise.all([
        base44.entities.RKAS.list(),
        base44.entities.Student.list(),
      ]);
      // Generate 3 tahun ajaran sekitar tahun sekarang
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      // Tahun ajaran aktif: jika bulan >= 7 maka 2025/2026, else 2024/2025
      const activeStart = currentMonth >= 7 ? currentYear : currentYear - 1;
      const generatedYears = [];
      for (let i = -1; i <= 1; i++) {
        const start = activeStart + i;
        generatedYears.push(`${start}/${start + 1}`);
      }

      const rkasYears = rkasData.map(r => r.tahun_ajaran).filter(Boolean);
      const studentYears = studentData.map(s => s.tahun_masuk).filter(Boolean);
      const allRaw = [...new Set([...generatedYears, ...rkasYears, ...studentYears])];
      const allYears = [...new Set(allRaw.map(normalizeYear))].sort().reverse();
      return allYears;
    }
  });

  // Data arsip yang sudah ada
  const { data: archives = [] } = useQuery({
    queryKey: ['data_archives'],
    queryFn: () => base44.entities.DataArchive.list('-created_date')
  });

  const toggleEntity = (entityName) => {
    setSelectedEntities(prev =>
      prev.includes(entityName)
        ? prev.filter(e => e !== entityName)
        : [...prev, entityName]
    );
  };

  const toggleAll = () => {
    if (selectedEntities.length === ARCHIVABLE_ENTITIES.length) {
      setSelectedEntities([]);
    } else {
      setSelectedEntities(ARCHIVABLE_ENTITIES.map(e => e.name));
    }
  };

  const scanEntities = async () => {
    if (!tahunAjaran) {
      toast.error('Masukkan tahun ajaran terlebih dahulu');
      return;
    }

    setScanning(true);
    setScanDone(false);
    setEntityCounts({});
    setSelectedEntities([]);

    // Pertama, cari student IDs untuk tahun ajaran yang dipilih
    let studentIds = [];
    try {
      const students = await base44.entities.Student.list();
      const yearStart = tahunAjaran.split('/')[0];
      studentIds = students
        .filter(s => s.tahun_masuk && s.tahun_masuk.startsWith(yearStart))
        .map(s => s.id);
    } catch (e) {
      console.error('Error fetching students:', e);
    }

    const counts = {};

    for (const entity of ARCHIVABLE_ENTITIES) {
      try {
        let data = [];

        if (entity.strategy === 'direct') {
          data = await base44.entities[entity.name].filter({ [entity.filterField]: tahunAjaran });
        } else if (entity.strategy === 'student_year') {
          const yearStart = tahunAjaran.split('/')[0];
          const all = await base44.entities[entity.name].list();
          data = all.filter(s => s.tahun_masuk && s.tahun_masuk.startsWith(yearStart));
        } else if (entity.strategy === 'by_student_ids') {
          if (studentIds.length === 0) {
            counts[entity.name] = 0;
            continue;
          }
          // Untuk entitas dengan banyak students, fetch dalam batch
          const all = await base44.entities[entity.name].list();
          data = all.filter(item => {
            const sid = item.siswa_id || item.student_id || item.anggota_id || item.pelapor_id;
            return sid && studentIds.includes(sid);
          });
        }

        counts[entity.name] = data.length;
      } catch (e) {
        console.error(`Error scanning ${entity.name}:`, e);
        counts[entity.name] = 0;
      }
    }

    setEntityCounts(counts);
    setScanDone(true);
    setScanning(false);
    toast.success('Pemindaian selesai');
  };

  const startArchive = () => {
    if (selectedEntities.length === 0) {
      toast.error('Pilih minimal satu jenis data untuk diarsipkan');
      return;
    }
    setConfirmDialogOpen(true);
  };

  const executeArchive = async () => {
    setConfirmDialogOpen(false);
    setArchiving(true);

    // Dapatkan student IDs untuk filtering
    let studentIds = [];
    try {
      const students = await base44.entities.Student.list();
      const yearStart = tahunAjaran.split('/')[0];
      studentIds = students
        .filter(s => s.tahun_masuk && s.tahun_masuk.startsWith(yearStart))
        .map(s => s.id);
    } catch (e) {
      console.error('Error fetching students:', e);
    }

    let totalArchived = 0;
    const results = [];

    for (const entityName of selectedEntities) {
      const entityDef = ARCHIVABLE_ENTITIES.find(e => e.name === entityName);
      if (!entityDef) continue;

      setLoadingState({
        isOpen: true,
        title: `Mengarsipkan ${t(entityDef.label)}`,
        message: 'Mengambil data...',
        progress: 0,
        status: 'loading',
        error: null,
      });

      try {
        let data = [];

        if (entityDef.strategy === 'direct') {
          data = await base44.entities[entityName].filter({ [entityDef.filterField]: tahunAjaran });
        } else if (entityDef.strategy === 'student_year') {
          const yearStart = tahunAjaran.split('/')[0];
          const all = await base44.entities[entityName].list();
          data = all.filter(s => s.tahun_masuk && s.tahun_masuk.startsWith(yearStart));
        } else if (entityDef.strategy === 'by_student_ids') {
          if (studentIds.length > 0) {
            const all = await base44.entities[entityName].list();
            data = all.filter(item => {
              const sid = item.siswa_id || item.student_id || item.anggota_id || item.pelapor_id;
              return sid && studentIds.includes(sid);
            });
          }
        }

        if (data.length === 0) {
          results.push({ entity: t(entityDef.label), count: 0, status: 'empty' });
          setLoadingState(prev => ({ ...prev, isOpen: false }));
          continue;
        }

        setLoadingState(prev => ({
          ...prev,
          message: `Menyimpan ${data.length} data ke arsip...`,
          progress: 30
        }));

        // Simpan ke DataArchive
        await base44.entities.DataArchive.create({
          entity_type: entityName,
          entity_label: t(entityDef.label),
          tahun_ajaran: tahunAjaran,
          operation: operationMode,
          record_count: data.length,
          data_json: JSON.stringify(data),
          note: note || null,
        });

        setLoadingState(prev => ({
          ...prev,
          message: `Data tersimpan di arsip. ${operationMode === 'move' ? 'Menghapus data asli...' : 'Selesai'}`,
          progress: 70
        }));

        // Jika mode move, hapus data asli
        if (operationMode === 'move') {
          let deleted = 0;
          for (const item of data) {
            await base44.entities[entityName].delete(item.id);
            deleted++;
            setLoadingState(prev => ({
              ...prev,
              message: `Menghapus ${deleted}/${data.length} dari ${t(entityDef.label)}...`,
              progress: 70 + Math.round((deleted / data.length) * 30)
            }));
          }
        }

        totalArchived += data.length;
        results.push({ entity: t(entityDef.label), count: data.length, status: 'success' });

      } catch (e) {
        console.error(`Error archiving ${entityName}:`, e);
        results.push({ entity: t(entityDef.label), count: 0, status: 'error', error: e.message });
      }

      setLoadingState(prev => ({ ...prev, isOpen: false }));
    }

    await queryClient.invalidateQueries({ queryKey: ['data_archives'] });

    setArchiving(false);
    setScanDone(false);
    setEntityCounts({});
    setSelectedEntities([]);

    const successCount = results.filter(r => r.status === 'success').length;
    const emptyCount = results.filter(r => r.status === 'empty').length;
    const errorCount = results.filter(r => r.status === 'error').length;

    const msgParts = [];
    if (successCount > 0) msgParts.push(`${successCount} berhasil`);
    if (emptyCount > 0) msgParts.push(`${emptyCount} kosong`);
    if (errorCount > 0) msgParts.push(`${errorCount} gagal`);

    toast.success(`Arsip selesai: ${msgParts.join(', ')} — Total ${totalArchived} record`);
  };

  const handleViewArchive = (archive) => {
    try {
      const data = JSON.parse(archive.data_json);
      setViewData({ ...archive, records: data });
      setViewDialogOpen(true);
    } catch {
      toast.error('Gagal membaca data arsip');
    }
  };

  const handleRestoreArchive = async (archive) => {
    if (!confirm(`Pulihkan ${archive.record_count} data ${archive.entity_label} dari tahun ${archive.tahun_ajaran}?`)) return;

    setLoadingState({
      isOpen: true,
      title: 'Memulihkan Data',
      message: 'Membaca data arsip...',
      progress: 0,
      status: 'loading'
    });

    try {
      const records = JSON.parse(archive.data_json);
      let restored = 0;

      setLoadingState(prev => ({
        ...prev,
        message: `Memulihkan ${records.length} data ke ${archive.entity_label}...`,
        progress: 10
      }));

      for (let i = 0; i < records.length; i++) {
        const { id, created_date, updated_date, created_by_id, ...clean } = records[i];
        try {
          await base44.entities[archive.entity_type].create(clean);
          restored++;
        } catch (e) {
          console.error(`Restore error:`, e);
        }
        setLoadingState(prev => ({
          ...prev,
          message: `Memulihkan ${i + 1}/${records.length}...`,
          progress: 10 + Math.round(((i + 1) / records.length) * 80)
        }));
      }

      // Hapus arsip setelah restore
      await base44.entities.DataArchive.delete(archive.id);
      await queryClient.invalidateQueries({ queryKey: ['data_archives'] });

      setLoadingState(prev => ({
        ...prev,
        status: 'success',
        message: `${restored} data berhasil dipulihkan`,
        progress: 100
      }));

      setTimeout(() => {
        setLoadingState(prev => ({ ...prev, isOpen: false }));
        toast.success(`${restored} data ${archive.entity_label} berhasil dipulihkan`);
      }, 1500);
    } catch (e) {
      setLoadingState(prev => ({
        ...prev,
        status: 'error',
        message: 'Gagal memulihkan data',
        error: e.message
      }));
      setTimeout(() => setLoadingState(prev => ({ ...prev, isOpen: false })), 3000);
    }
  };

  const handleDeleteArchive = async (archive) => {
    if (!confirm(`Hapus permanen arsip ${archive.entity_label} (${archive.tahun_ajaran}, ${archive.record_count} data)? Data tidak bisa dikembalikan.`)) return;
    try {
      await base44.entities.DataArchive.delete(archive.id);
      await queryClient.invalidateQueries({ queryKey: ['data_archives'] });
      toast.success('Arsip dihapus');
    } catch (e) {
      toast.error('Gagal menghapus arsip');
    }
  };

  const totalCount = Object.values(entityCounts).reduce((sum, c) => sum + c, 0);
  const entitiesWithData = Object.entries(entityCounts).filter(([, c]) => c > 0).length;

  // Kolom tampilan per entity type
  const ENTITY_DISPLAY_COLUMNS = {
    RKAS: [
      { key: 'kategori_kegiatan', label: 'Kegiatan' },
      { key: 'kategori_belanja', label: 'Belanja' },
      { key: 'uraian_kegiatan', label: 'Uraian' },
      { key: 'anggaran_total', label: 'Anggaran', format: 'number' },
      { key: 'sumber_dana', label: 'Sumber Dana' },
    ],
    Student: [
      { key: 'nama', label: 'Nama' },
      { key: 'nis', label: 'NIS' },
      { key: 'jenis_kelamin', label: 'JK' },
      { key: 'kelas_nama', label: 'Kelas' },
      { key: 'tahun_masuk', label: 'Thn Masuk' },
    ],
    StudentAttendance: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'tanggal', label: 'Tanggal' },
      { key: 'status', label: 'Status' },
      { key: 'keterangan', label: 'Ket' },
    ],
    StudentGrade: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'mata_pelajaran_nama', label: 'Mapel' },
      { key: 'nilai', label: 'Nilai', format: 'number' },
      { key: 'semester', label: 'Semester' },
    ],
    Payment: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'jenis_pembayaran', label: 'Jenis' },
      { key: 'jumlah', label: 'Jumlah', format: 'number' },
      { key: 'tanggal_bayar', label: 'Tgl Bayar' },
      { key: 'status', label: 'Status' },
    ],
    StudentSavings: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'jenis', label: 'Jenis' },
      { key: 'jumlah', label: 'Jumlah', format: 'number' },
      { key: 'tanggal', label: 'Tanggal' },
    ],
    StudentPermission: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'jenis_izin', label: 'Jenis' },
      { key: 'tanggal_mulai', label: 'Mulai' },
      { key: 'tanggal_selesai', label: 'Selesai' },
      { key: 'status', label: 'Status' },
    ],
    Counseling: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'tanggal', label: 'Tanggal' },
      { key: 'permasalahan', label: 'Permasalahan' },
      { key: 'tindak_lanjut', label: 'Tindak Lanjut' },
    ],
    StudentBehavior: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'semester', label: 'Semester' },
      { key: 'sikap_spiritual', label: 'Spiritual' },
      { key: 'sikap_sosial', label: 'Sosial' },
    ],
    Violation: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'tanggal', label: 'Tanggal' },
      { key: 'jenis_pelanggaran', label: 'Pelanggaran' },
      { key: 'poin', label: 'Poin', format: 'number' },
      { key: 'sanksi', label: 'Sanksi' },
    ],
    StudentAchievement: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'nama_prestasi', label: 'Prestasi' },
      { key: 'tingkat', label: 'Tingkat' },
      { key: 'tanggal', label: 'Tanggal' },
      { key: 'peringkat', label: 'Peringkat' },
    ],
    HealthVisit: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'tanggal', label: 'Tanggal' },
      { key: 'keluhan', label: 'Keluhan' },
      { key: 'diagnosa', label: 'Diagnosa' },
      { key: 'tindakan', label: 'Tindakan' },
    ],
    MedicalRecord: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'tanggal_periksa', label: 'Tgl Periksa' },
      { key: 'jenis_pemeriksaan', label: 'Jenis' },
      { key: 'hasil', label: 'Hasil' },
    ],
    StudentVisit: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'tanggal', label: 'Tanggal' },
      { key: 'keperluan', label: 'Keperluan' },
      { key: 'keterangan', label: 'Ket' },
    ],
    StudentSpecialNote: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'tanggal', label: 'Tanggal' },
      { key: 'judul', label: 'Judul' },
      { key: 'kategori', label: 'Kategori' },
    ],
    StudentEMoney: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'saldo', label: 'Saldo', format: 'number' },
    ],
    EMoneyTransaction: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'jenis_transaksi', label: 'Jenis' },
      { key: 'jumlah', label: 'Jumlah', format: 'number' },
      { key: 'tanggal', label: 'Tanggal' },
      { key: 'keterangan', label: 'Ket' },
    ],
    StudentDuty: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'hari', label: 'Hari' },
      { key: 'tugas', label: 'Tugas' },
    ],
    StudentRegistration: [
      { key: 'nama', label: 'Nama' },
      { key: 'jenis_kelamin', label: 'JK' },
      { key: 'asal_sekolah', label: 'Asal Sekolah' },
      { key: 'status', label: 'Status' },
    ],
    AssignmentSubmission: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'tanggal_submit', label: 'Tgl Submit' },
      { key: 'nilai', label: 'Nilai', format: 'number' },
      { key: 'status', label: 'Status' },
    ],
    StudentProgress: [
      { key: 'siswa_nama', label: 'Siswa' },
      { key: 'mata_pelajaran_nama', label: 'Mapel' },
      { key: 'progres', label: 'Progres', format: 'number' },
      { key: 'tanggal', label: 'Tanggal' },
    ],
  };

  const getColumnsForEntity = (entityType) => {
    if (ENTITY_DISPLAY_COLUMNS[entityType]) return ENTITY_DISPLAY_COLUMNS[entityType];
    // Fallback: ambil keys dari record pertama
    return [];
  };

  const formatCellValue = (value, format) => {
    if (value === null || value === undefined) return '-';
    if (format === 'number') {
      const num = Number(value);
      if (isNaN(num)) return value;
      return num.toLocaleString('id-ID');
    }
    if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  return (
    <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="📦 Arsip Data"
          description="Pindahkan atau salin data tahun ajaran lama ke arsip agar database utama tetap ringan"
        />

        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-800">
              <p className="font-semibold">Tentang Fitur Arsip</p>
              <p className="mt-1">
                Mode <strong>Pindahkan</strong>: data disalin ke arsip lalu <strong>dihapus</strong> dari database utama (mengurangi beban database).
                Mode <strong>Salin</strong>: data disalin ke arsip tapi <strong>tetap ada</strong> di database utama (sebagai backup).
                Data yang sudah diarsip bisa dipulihkan kembali kapan saja.
              </p>
            </div>
          </div>
        </div>

        {/* Archive Form */}
        <Card className="shadow-md border-0 mb-6">
          <CardHeader className="bg-gradient-to-r from-amber-500 to-orange-600 text-white">
            <CardTitle className="flex items-center gap-2">
              <Archive className="w-5 h-5" />
              Arsipkan Data
            </CardTitle>
            <CardDescription className="text-amber-50">
              Pilih tahun ajaran dan jenis data yang ingin diarsipkan
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {/* Row 1: Tahun Ajaran + Mode */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Label>Tahun Ajaran</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    value={tahunAjaran}
                    onChange={(e) => { setTahunAjaran(e.target.value); setScanDone(false); }}
                    placeholder="Contoh: 2023/2024"
                    className="flex-1"
                    list="tahun-list"
                  />
                  <datalist id="tahun-list">
                   {availableYears.map(y => <option key={y} value={y} />)}
                  </datalist>
                  <Button onClick={scanEntities} disabled={scanning || !tahunAjaran} className="bg-amber-600 hover:bg-amber-700">
                    {scanning ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Search className="w-4 h-4 mr-2" />}
                    Pindai
                  </Button>
                </div>
                {availableYears.length > 0 && (
                  <p className="text-xs text-gray-500 mt-1">Tahun ajaran tersedia: {availableYears.join(', ')}</p>
                )}
              </div>
              <div>
                <Label>Mode Operasi</Label>
                <Select value={operationMode} onValueChange={setOperationMode}>
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="move">
                      <div className="flex items-center gap-2">
                        <MoveRight className="w-4 h-4 text-orange-500" />
                        Pindahkan (Move)
                      </div>
                    </SelectItem>
                    <SelectItem value="copy">
                      <div className="flex items-center gap-2">
                        <Copy className="w-4 h-4 text-blue-500" />
                        Salin (Copy)
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Scan Results */}
            {scanDone && (
              <>
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-semibold text-blue-900">Hasil Pemindaian: {tahunAjaran}</p>
                      <p className="text-sm text-blue-700">{entitiesWithData} jenis data ditemukan — Total {totalCount} record</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={toggleAll} className="text-xs">
                        {selectedEntities.length === ARCHIVABLE_ENTITIES.length ? 'Batal Semua' : 'Pilih Semua'}
                      </Button>
                      <Button
                        size="sm"
                        onClick={startArchive}
                        disabled={selectedEntities.length === 0 || !canCreate}
                        className="bg-amber-600 hover:bg-amber-700 text-xs"
                      >
                        <Archive className="w-3 h-3 mr-1" />
                        Arsipkan ({selectedEntities.length})
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {ARCHIVABLE_ENTITIES.map(entity => {
                      const count = entityCounts[entity.name] || 0;
                      const isSelected = selectedEntities.includes(entity.name);
                      return (
                        <label
                          key={entity.name}
                          className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-colors ${
                            isSelected ? 'bg-amber-100 border border-amber-300' : 'bg-white border border-gray-100 hover:bg-gray-50'
                          }`}
                        >
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => toggleEntity(entity.name)}
                          />
                          <div className="flex-1 flex items-center justify-between">
                            <div>
                              <span className="text-sm font-medium">{t(entity.label)}</span>
                              <span className="text-xs text-gray-400 ml-2">
                                {entity.strategy === 'direct' ? '(tahun_ajaran)' :
                                 entity.strategy === 'student_year' ? '(tahun_masuk siswa)' :
                                 '(terkait siswa)'}
                              </span>
                            </div>
                            <span className={`text-sm font-semibold px-2 py-0.5 rounded-full ${
                              count > 0 ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-400'
                            }`}>
                              {count} data
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Note */}
                <div>
                  <Label>Catatan (opsional)</Label>
                  <Input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Contoh: Arsip data sebelum migrasi server..."
                    className="mt-2"
                  />
                </div>
              </>
            )}

            {!scanDone && !scanning && (
              <div className="text-center py-8 text-gray-400">
                <Database className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Masukkan tahun ajaran lalu klik <strong>Pindai</strong> untuk melihat data yang tersedia</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* History */}
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5 text-gray-500" />
              Riwayat Arsip
            </CardTitle>
            <CardDescription>
              Data yang sudah diarsipkan. Anda bisa melihat isi, memulihkan, atau menghapus permanen.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {archives.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Archive className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p>Belum ada data yang diarsipkan</p>
              </div>
            ) : (
              <div className="divide-y">
                {archives.map(archive => (
                  <div key={archive.id} className="flex items-center justify-between p-4 hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        archive.operation === 'move' ? 'bg-orange-100' : 'bg-blue-100'
                      }`}>
                        {archive.operation === 'move'
                          ? <MoveRight className="w-4 h-4 text-orange-600" />
                          : <Copy className="w-4 h-4 text-blue-600" />
                        }
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{archive.entity_label}</p>
                        <p className="text-xs text-gray-500">
                          {archive.tahun_ajaran} • {archive.record_count} data • {archive.operation === 'move' ? 'Dipindahkan' : 'Disalin'}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(archive.created_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleViewArchive(archive)} title="Lihat data">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleRestoreArchive(archive)} disabled={!canCreate} title="Pulihkan" className="text-green-600 hover:text-green-700 hover:bg-green-50">
                        <History className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteArchive(archive)} disabled={!canDelete} title="Hapus permanen" className="text-red-500 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Confirm Dialog */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-amber-600">
              <Archive className="w-5 h-5" />
              Konfirmasi Arsip Data
            </AlertDialogTitle>
            <AlertDialogDescription>
              <div className="space-y-3 mt-2">
                <p>
                  Anda akan <strong>{operationMode === 'move' ? 'MEMINDAHKAN' : 'MENYALIN'}</strong> data dari{' '}
                  <strong className="text-amber-700">{selectedEntities.length} jenis</strong> ke arsip
                  untuk tahun ajaran <strong className="text-amber-700">{tahunAjaran}</strong>.
                </p>

                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm font-medium mb-2">Data yang akan diarsipkan:</p>
                  <div className="space-y-1">
                    {selectedEntities.map(name => {
                      const def = ARCHIVABLE_ENTITIES.find(e => e.name === name);
                      const count = entityCounts[name] || 0;
                      return (
                        <div key={name} className="flex justify-between text-sm">
                          <span>{t(def?.label || name)}</span>
                          <span className="font-semibold">{count} record</span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-sm font-bold mt-2 pt-2 border-t">Total: {selectedEntities.reduce((sum, name) => sum + (entityCounts[name] || 0), 0)} record</p>
                </div>

                {operationMode === 'move' && (
                  <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>Mode <strong>Pindahkan</strong>: data akan <strong>dihapus</strong> dari database utama setelah disalin ke arsip. Anda bisa memulihkannya nanti jika diperlukan.</span>
                  </div>
                )}

                {operationMode === 'copy' && (
                  <div className="flex gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
                    <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>Mode <strong>Salin</strong>: data tetap ada di database utama. Hanya membuat salinan di arsip sebagai backup.</span>
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={executeArchive}
              className={operationMode === 'move' ? 'bg-orange-600 hover:bg-orange-700' : 'bg-blue-600 hover:bg-blue-700'}
            >
              Ya, {operationMode === 'move' ? 'Pindahkan' : 'Salin'} Data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* View Dialog */}
      <AlertDialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <AlertDialogContent className="max-w-4xl max-h-[85vh] flex flex-col">
          <AlertDialogHeader className="flex-shrink-0">
            <AlertDialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              {viewData?.entity_label} — {viewData?.tahun_ajaran}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {viewData?.record_count} record • {viewData?.operation === 'move' ? 'Dipindahkan' : 'Disalin'} • {viewData?.created_date && new Date(viewData.created_date).toLocaleDateString('id-ID')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex-1 min-h-0 overflow-auto border rounded-lg bg-gray-50">
            {viewData?.records && viewData.records.length > 0 ? (
              <Table>
                <TableHeader className="sticky top-0 bg-gray-100 z-10">
                  <TableRow>
                    <TableHead className="w-12 text-xs">#</TableHead>
                    {getColumnsForEntity(viewData.entity_type).map(col => (
                      <TableHead key={col.key} className="text-xs whitespace-nowrap">{col.label}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {viewData.records.map((record, idx) => (
                    <TableRow key={idx} className="hover:bg-white">
                      <TableCell className="text-xs text-gray-400">{idx + 1}</TableCell>
                      {getColumnsForEntity(viewData.entity_type).map(col => (
                        <TableCell key={col.key} className="text-xs whitespace-nowrap max-w-[200px] truncate">
                          {formatCellValue(record[col.key], col.format)}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12 text-gray-400">Tidak ada data</div>
            )}
          </div>
          <AlertDialogFooter className="flex-shrink-0">
            <AlertDialogCancel>Tutup</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <LoadingOverlay {...loadingState} />
    </div>
  );
}