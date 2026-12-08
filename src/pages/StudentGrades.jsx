import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import { useAcademicYears } from '@/components/utils/useAcademicYears';
import useJurusan from '@/hooks/useJurusan';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Download } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { usePDFExports } from '@/components/grades/GradePDFExports';
import BulkGradeInputDialog from '@/components/grades/BulkGradeInputDialog';
import GradeFilters from '@/components/grades/GradeFilters';
import GradeScoreTab from '@/components/grades/GradeScoreTab';
import GradeUjianTab from '@/components/grades/GradeUjianTab';
import GradeFinalTab from '@/components/grades/GradeFinalTab';
import GradeRekapTab from '@/components/grades/GradeRekapTab';
import GradeInputDialog from '@/components/grades/GradeInputDialog';
import KatrolDialog from '@/components/grades/KatrolDialog';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { useSubjectLabel } from '@/hooks/useSubjectLabel';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import usePKBMClassFilter from '@/hooks/usePKBMClassFilter';
import PKBMFilters from '@/components/pkbm/PKBMFilters';

const initialFormState = {
  siswa_id: '', kelas_id: '', mapel_id: '', semester: '', tahun_ajaran: '',
  tugas1: '', tugas2: '', tugas3: '', tugas4: '', tugas5: '', tugas6: '', tugas7: '', tugas8: '', tugas9: '', tugas10: '',
  uh1: '', uh2: '', uh3: '', uh4: '', uh5: '', uh6: '', uh7: '', uh8: '', uh9: '', uh10: '',
  praktek1: '', praktek2: '', praktek3: '', praktek4: '', praktek5: '', praktek6: '', praktek7: '', praktek8: '', praktek9: '', praktek10: '',
  nilai_asts: '', nilai_asas: '', nilai_asat: '', nilai_asaj: ''
};

export default function StudentGrades() {
  const { canCreate, canEdit, canDelete } = usePageLock('student_grades');
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const { academicYears, activeYear } = useAcademicYears();
  const { jurusanEnabled } = useJurusan();

  const { teacherIdentity, shouldFilterByGuru } = useTeacherIdentity();
  const { isAdmin } = useSubjectLabel();
  const { studentWord } = useSchoolTerminology();
  const { filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, filterClasses } = usePKBMClassFilter();
  const previousYear = academicYears[0];
  const queryClient = useQueryClient();

  const [isOpen, setIsOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [numTugas, setNumTugas] = useState(2);
  const [numUH, setNumUH] = useState(2);
  const [numPraktek, setNumPraktek] = useState(2);
  const [filterClass, setFilterClass] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [filterTahunAjaran, setFilterTahunAjaran] = useState('all');
  const [showKatrolDialog, setShowKatrolDialog] = useState(false);
  const [katrolMaxScore, setKatrolMaxScore] = useState('100');
  const [simulatedGrades, setSimulatedGrades] = useState([]);
  const [bulkData, setBulkData] = useState({ kelas_id: '', mapel_id: '', semester: '', tahun_ajaran: '', tab: 'tugas' });
  const [pendingBulkUpdates, setPendingBulkUpdates] = useState({});
  const [bulkInputValues, setBulkInputValues] = useState({});
  const [isSavingBulk, setIsSavingBulk] = useState(false);

  const hasFilter = !!(filterClass && filterClass !== 'all' && filterSubject && filterSubject !== 'all' && filterSemester && filterSemester !== 'all');
  const hasRekapFilter = !!(filterClass && filterClass !== 'all' && filterSemester && filterSemester !== 'all');

  const buildFilter = (base) => {
    if (filterTahunAjaran && filterTahunAjaran !== 'all') {
      return { ...base, tahun_ajaran: filterTahunAjaran };
    }
    return base;
  };

  const { data: grades = [], isLoading } = useQuery({
    queryKey: ['studentGrades', filterClass, filterSubject, filterSemester, filterTahunAjaran],
    queryFn: () => base44.entities.StudentGrade.filter(buildFilter({ kelas_id: filterClass, mapel_id: filterSubject, semester: filterSemester })),
    enabled: hasFilter,
  });

  // Query rekap: semua mapel untuk kelas+semester (tanpa filter mapel)
  const { data: rekapGrades = [] } = useQuery({
    queryKey: ['studentGradesRekap', filterClass, filterSemester, filterTahunAjaran],
    queryFn: () => base44.entities.StudentGrade.filter(buildFilter({ kelas_id: filterClass, semester: filterSemester })),
    enabled: hasRekapFilter,
  });

  const hasBulkFilter = !!(bulkData.kelas_id && bulkData.mapel_id && bulkData.semester && bulkData.tahun_ajaran);
  const { data: bulkGrades = [] } = useQuery({
    queryKey: ['studentGradesBulk', bulkData.kelas_id, bulkData.mapel_id, bulkData.semester, bulkData.tahun_ajaran],
    queryFn: () => base44.entities.StudentGrade.filter({ kelas_id: bulkData.kelas_id, mapel_id: bulkData.mapel_id, semester: bulkData.semester, tahun_ajaran: bulkData.tahun_ajaran }),
    enabled: hasBulkFilter,
  });

  // Reset input values saat filter bulk berubah
  useEffect(() => {
    setBulkInputValues({});
    setPendingBulkUpdates({});
  }, [bulkData.kelas_id, bulkData.mapel_id, bulkData.semester, bulkData.tahun_ajaran]);

  // Auto-detect jumlah kolom DAN populate bulkInputValues dari data DB
  useEffect(() => {
    if (bulkGrades.length > 0) {
      let maxTugas = 2, maxUH = 2, maxPraktek = 2;
      const allFields = [];
      for (let i = 1; i <= 10; i++) {
        allFields.push(`tugas${i}`, `uh${i}`, `praktek${i}`);
      }
      allFields.push('nilai_asts', 'nilai_asas', 'nilai_asat', 'nilai_asaj');

      const newInputValues = {};
      bulkGrades.forEach(g => {
        for (let i = 10; i >= 1; i--) {
          if (g[`tugas${i}`] && i > maxTugas) maxTugas = i;
          if (g[`uh${i}`] && i > maxUH) maxUH = i;
          if (g[`praktek${i}`] && i > maxPraktek) maxPraktek = i;
        }
        // Populate input values dari DB
        allFields.forEach(field => {
          const val = g[field];
          if (val !== undefined && val !== null && val !== 0 && val !== '') {
            const key = `${g.siswa_id}_${field}`;
            newInputValues[key] = String(val);
          }
        });
      });

      setNumTugas(maxTugas);
      setNumUH(maxUH);
      setNumPraktek(maxPraktek);
      // Set input values dari DB, tapi jangan timpa perubahan pending user
      setBulkInputValues(prev => ({ ...newInputValues, ...prev }));
    }
  }, [bulkGrades]);
  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });

  const { data: schedules = [] } = useQuery({ queryKey: ['schedules'], queryFn: () => base44.entities.Schedule.list() });

  const filteredSubjects = useMemo(() => {
    let result = shouldFilterByGuru
      ? subjects.filter(s => s.guru_pengampu_id === teacherIdentity.id)
      : subjects;

    // Filter mapel berdasarkan jadwal di kelas yang dipilih
    if (filterClass && filterClass !== 'all') {
      const scheduledMapelIds = new Set(
        schedules
          .filter(s => s.kelas_id === filterClass && s.mapel_id && (s.jenis_slot === 'Pelajaran' || !s.jenis_slot))
          .map(s => s.mapel_id)
      );
      result = result.filter(s => scheduledMapelIds.has(s.id));
    }

    return result.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
  }, [subjects, shouldFilterByGuru, teacherIdentity, filterClass, schedules]);
  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfiles'],
    queryFn: async () => { const profiles = await base44.entities.SchoolProfile.list(); return profiles[0]; }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.StudentGrade.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentGrades'] })
  });
  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.StudentGrade.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentGrades'] })
  });

  // --- Helpers ---
  const getStudentName = (id) => students.find(s => s.id === id)?.nama || '-';
  const getClassName = (id) => classes.find(c => c.id === id)?.nama_kelas || '-';
  const getSubjectName = (id) => subjects.find(s => s.id === id)?.nama_mapel || '-';
  const getSubjectKKM = (id) => subjects.find(s => s.id === id)?.kkm || 75;
  const getJurusan = (kelasId) => classes.find(c => c.id === kelasId)?.jurusan || '';

  const calculateAverage = (values) => {
    const v = values.filter(x => x && x > 0);
    if (!v.length) return 0;
    return (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1);
  };

  const calculateFinalGrade = (grade) => {
    // Hitung rata-rata per kategori terlebih dahulu
    const components = [];

    const tugasVals = [];
    const uhVals = [];
    const praktekVals = [];
    for (let i = 1; i <= 10; i++) {
      if (grade[`tugas${i}`] && grade[`tugas${i}`] > 0) tugasVals.push(grade[`tugas${i}`]);
      if (grade[`uh${i}`] && grade[`uh${i}`] > 0) uhVals.push(grade[`uh${i}`]);
      if (grade[`praktek${i}`] && grade[`praktek${i}`] > 0) praktekVals.push(grade[`praktek${i}`]);
    }
    if (tugasVals.length) components.push(tugasVals.reduce((a, b) => a + b, 0) / tugasVals.length);
    if (uhVals.length) components.push(uhVals.reduce((a, b) => a + b, 0) / uhVals.length);
    if (praktekVals.length) components.push(praktekVals.reduce((a, b) => a + b, 0) / praktekVals.length);

    ['nilai_asts', 'nilai_asas', 'nilai_asat', 'nilai_asaj'].forEach(k => {
      if (grade[k] && grade[k] > 0) components.push(grade[k]);
    });

    if (!components.length) return 0;
    return (components.reduce((a, b) => a + b, 0) / components.length).toFixed(1);
  };

  const calculateKatrol = (grade) => {
    const orig = parseFloat(calculateFinalGrade(grade));
    const kkm = getSubjectKKM(grade.mapel_id);
    if (orig >= kkm) return { original: orig, katrol: orig, adjusted: false };
    // Nilai di bawah KKM → tepat diangkat ke KKM
    return { original: orig, katrol: kkm, adjusted: true };
  };

  const filteredGrades = React.useMemo(() => {
    const filtered = grades.filter(g => {
      if (filterClass && filterClass !== 'all' && g.kelas_id !== filterClass) return false;
      if (filterSubject && filterSubject !== 'all' && g.mapel_id !== filterSubject) return false;
      if (filterSemester && filterSemester !== 'all' && g.semester !== filterSemester) return false;
      return true;
    });

    // Merge duplikat: siswa+mapel+semester+tahun_ajaran yang sama digabung ke 1 record
    const mergeMap = {};
    filtered.forEach(g => {
      const key = `${g.siswa_id}_${g.mapel_id}_${g.semester}_${g.tahun_ajaran || ''}`;
      if (!mergeMap[key]) {
        mergeMap[key] = { ...g };
      } else {
        // Merge: field yang punya nilai lebih lengkap diutamakan
        Object.keys(g).forEach(field => {
          if ((g[field] !== null && g[field] !== undefined && g[field] !== 0 && g[field] !== '') &&
              (mergeMap[key][field] === null || mergeMap[key][field] === undefined || mergeMap[key][field] === 0 || mergeMap[key][field] === '')) {
            mergeMap[key][field] = g[field];
          }
        });
      }
    });

    return Object.values(mergeMap).sort((a, b) => getStudentName(a.siswa_id).localeCompare(getStudentName(b.siswa_id)));
  }, [grades, filterClass, filterSubject, filterSemester, students]); // eslint-disable-line

  const getUniqueStudentsByClass = (classId) => {
    const seen = new Set();
    return students
      .filter(s => s.kelas_id === classId && !s.tanggal_keluar && !s.alasan_keluar)
      .filter(s => { if (seen.has(s.id)) return false; seen.add(s.id); return true; })
      .sort((a, b) => a.nama.localeCompare(b.nama));
  };

  const calculateClassStats = () => {
    if (!filterSubject || !filterClass || !filterSemester) return null;
    const relevant = filteredGrades.filter(g => g.mapel_id === filterSubject && g.kelas_id === filterClass && g.semester === filterSemester);
    if (!relevant.length) return null;
    const finalGrades = relevant.map(g => parseFloat(calculateFinalGrade(g)));
    const kkm = getSubjectKKM(filterSubject);
    const sorted = [...finalGrades].sort((a, b) => a - b);
    const median = sorted.length % 2 === 0 ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2 : sorted[Math.floor(sorted.length / 2)];
    const average = finalGrades.reduce((a, b) => a + b, 0) / finalGrades.length;
    const belowKKM = finalGrades.filter(g => g < kkm).length;
    return { count: relevant.length, min: sorted[0].toFixed(1), max: sorted[sorted.length - 1].toFixed(1), median: median.toFixed(1), average: average.toFixed(1), kkm, belowKKM, percentBelowKKM: ((belowKKM / finalGrades.length) * 100).toFixed(1) };
  };

  // --- Form handlers ---
  const handleClose = () => { setIsOpen(false); setFormData(initialFormState); setEditingId(null); };

  const handleEdit = (grade) => {
    const toStr = (v) => v?.toString() || '';
    setFormData({
      ...grade,
      ...Object.fromEntries([...Array.from({length:10},(_,i)=>[`tugas${i+1}`,toStr(grade[`tugas${i+1}`])]), ...Array.from({length:10},(_,i)=>[`uh${i+1}`,toStr(grade[`uh${i+1}`])]), ...Array.from({length:10},(_,i)=>[`praktek${i+1}`,toStr(grade[`praktek${i+1}`])])]),
      nilai_asts: toStr(grade.nilai_asts), nilai_asas: toStr(grade.nilai_asas), nilai_asat: toStr(grade.nilai_asat), nilai_asaj: toStr(grade.nilai_asaj)
    });
    setEditingId(grade.id);
    setIsOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parse = (v) => parseFloat(v) || 0;
    const data = {
      ...formData,
      ...Object.fromEntries([...Array.from({length:10},(_,i)=>[`tugas${i+1}`,parse(formData[`tugas${i+1}`])]), ...Array.from({length:10},(_,i)=>[`uh${i+1}`,parse(formData[`uh${i+1}`])]), ...Array.from({length:10},(_,i)=>[`praktek${i+1}`,parse(formData[`praktek${i+1}`])])]),
      nilai_asts: parse(formData.nilai_asts), nilai_asas: parse(formData.nilai_asas), nilai_asat: parse(formData.nilai_asat), nilai_asaj: parse(formData.nilai_asaj)
    };
    if (editingId) {
      await updateWithProgress(editingId, data, (id, d) => base44.entities.StudentGrade.update(id, d), { title: 'Memperbarui Nilai', successMessage: 'Nilai berhasil diperbarui', onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['studentGrades'] }); handleClose(); } });
    } else {
      await createWithProgress(data, (d) => base44.entities.StudentGrade.create(d), { title: 'Menyimpan Nilai', successMessage: 'Nilai berhasil ditambahkan', onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['studentGrades'] }); handleClose(); } });
    }
  };

  // --- Bulk ---
  const handleBulkInputChange = (field, studentId, value) => {
    const key = `${studentId}_${field}`;
    setBulkInputValues(prev => ({ ...prev, [key]: value }));
    setPendingBulkUpdates(prev => ({ ...prev, [key]: { field, studentId, value } }));
  };

  const saveBulkUpdates = async () => {
    const updates = Object.values(pendingBulkUpdates);
    if (!updates.length) { toast.info('Tidak ada perubahan untuk disimpan'); return; }
    setIsSavingBulk(true);
    try {
      const studentUpdates = {};
      updates.forEach(u => { if (!studentUpdates[u.studentId]) studentUpdates[u.studentId] = {}; studentUpdates[u.studentId][u.field] = parseFloat(u.value) || 0; });
      for (const [studentId, fields] of Object.entries(studentUpdates)) {
        // Ambil SEMUA record untuk siswa ini (bisa lebih dari 1 jika duplikat)
        const existingRecords = bulkGrades.filter(g => g.siswa_id === studentId);
        if (existingRecords.length === 0) {
          // Tidak ada record, buat baru
          await createMutation.mutateAsync({ siswa_id: studentId, kelas_id: bulkData.kelas_id, mapel_id: bulkData.mapel_id, semester: bulkData.semester, tahun_ajaran: bulkData.tahun_ajaran, ...fields });
        } else if (existingRecords.length === 1) {
          // Normal: update record yang ada
          const existing = existingRecords[0];
          await updateMutation.mutateAsync({ id: existing.id, data: { ...existing, ...fields } });
        } else {
          // Duplikat: merge semua record ke satu, hapus sisanya
          const merged = existingRecords.reduce((acc, rec) => ({ ...acc, ...rec }), {});
          const primary = existingRecords[0];
          await updateMutation.mutateAsync({ id: primary.id, data: { ...merged, ...fields, id: primary.id } });
          for (const dup of existingRecords.slice(1)) {
            await base44.entities.StudentGrade.delete(dup.id);
          }
        }
      }
      setPendingBulkUpdates({});
      await queryClient.invalidateQueries({ queryKey: ['studentGrades'] });
      await queryClient.invalidateQueries({ queryKey: ['studentGradesBulk'] });
      toast.success('Semua perubahan berhasil disimpan');
      setIsBulkOpen(false);
      setBulkData({ kelas_id: '', mapel_id: '', semester: '', tahun_ajaran: '', tab: 'tugas' });
      setBulkInputValues({});
    } catch { toast.error('Terjadi kesalahan saat menyimpan'); }
    finally { setIsSavingBulk(false); }
  };

  // --- Katrol ---
  const simulateKatrol = () => {
    if (!filterSubject || !filterClass || !filterSemester) { toast.error('Pilih kelas, mapel, dan semester terlebih dahulu'); return; }
    const relevant = filteredGrades.filter(g => g.mapel_id === filterSubject && g.kelas_id === filterClass && g.semester === filterSemester);
    const maxScore = parseFloat(katrolMaxScore);
    const kkm = getSubjectKKM(filterSubject);
    const withScores = relevant.map(g => ({ ...g, originalGrade: parseFloat(calculateFinalGrade(g)) }));
    const highestAboveKKM = [...withScores].sort((a, b) => b.originalGrade - a.originalGrade).find(g => g.originalGrade >= kkm);
    const highestScore = highestAboveKKM ? highestAboveKKM.originalGrade : kkm;
    const simulated = withScores.map(grade => {
      const orig = grade.originalGrade;
      let katrol = orig;
      if (orig < kkm) { katrol = kkm; }
      else if (highestScore === kkm) { katrol = maxScore; }
      else { katrol = kkm + ((orig - kkm) / (highestScore - kkm)) * (maxScore - kkm); }
      return { ...grade, originalGrade: orig.toFixed(1), katrolGrade: katrol.toFixed(1), adjusted: Math.abs(orig - katrol) > 0.1 };
    });
    setSimulatedGrades(simulated);
    setShowKatrolDialog(true);
  };

  const applyKatrol = async () => {
    for (const sim of simulatedGrades.filter(g => g.adjusted)) {
      const orig = grades.find(g => g.id === sim.id);
      if (orig) await updateMutation.mutateAsync({ id: orig.id, data: { ...orig, nilai_katrol: parseFloat(sim.katrolGrade) } });
    }
    toast.success('Katrol nilai berhasil diterapkan dan dikunci');
    setShowKatrolDialog(false); setSimulatedGrades([]);
  };

  const revertKatrol = async () => {
    const toRevert = filteredGrades.filter(g => g.mapel_id === filterSubject && g.kelas_id === filterClass && g.semester === filterSemester && g.nilai_katrol != null);
    if (!toRevert.length) { toast.info('Tidak ada nilai katrol yang perlu dibatalkan'); return; }
    for (const g of toRevert) await updateMutation.mutateAsync({ id: g.id, data: { ...g, nilai_katrol: null } });
    toast.success('Katrol nilai berhasil dibatalkan');
    await queryClient.invalidateQueries({ queryKey: ['studentGrades'] });
    setShowKatrolDialog(false); setSimulatedGrades([]);
  };

  // --- Export ---
  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    if (filterSubject && filterClass && filterSemester) {
      const data = filteredGrades.filter(g => g.mapel_id === filterSubject && g.kelas_id === filterClass && g.semester === filterSemester).map(g => {
        const finalGrade = parseFloat(calculateFinalGrade(g));
        const katrolResult = calculateKatrol(g);
        const display = g.nilai_katrol || katrolResult.katrol;
        const row = { 'Nama Siswa': getStudentName(g.siswa_id), 'Kelas': getClassName(g.kelas_id), 'Semester': g.semester, 'TA': g.tahun_ajaran };
        if (jurusanEnabled) row['Jurusan'] = getJurusan(g.kelas_id) || '-';
        return { ...row, 'Nilai Asli': finalGrade.toFixed(1), 'Nilai Katrol': typeof display === 'number' ? display.toFixed(1) : display };
      });
      if (data.length) { const ws = XLSX.utils.json_to_sheet(data); XLSX.utils.book_append_sheet(wb, ws, getSubjectName(filterSubject).substring(0, 30)); }
    }
    if (!wb.SheetNames.length) { toast.error('Pilih kelas, mapel, dan semester untuk export'); return; }
    XLSX.writeFile(wb, `nilai_siswa_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    toast.success('Data berhasil diekspor ke Excel');
  };

  const printNilaiAkhirToPDF = () => {
    if (!filterSubject || !filterClass || !filterSemester) { toast.error('Pilih filter terlebih dahulu'); return; }
    const relevant = filteredGrades.filter(g => g.mapel_id === filterSubject && g.kelas_id === filterClass && g.semester === filterSemester);
    const headers = jurusanEnabled
      ? ['No', 'Nama Siswa', 'Jurusan', 'Rata Tugas', 'Rata UH', 'Rata Praktek', 'ASTS', 'ASAS', 'ASAT', 'ASAJ', 'Nilai Asli', 'Nilai Katrol', 'Status']
      : ['No', 'Nama Siswa', 'Rata Tugas', 'Rata UH', 'Rata Praktek', 'ASTS', 'ASAS', 'ASAT', 'ASAJ', 'Nilai Asli', 'Nilai Katrol', 'Status'];
    const rows = relevant.map((g, idx) => {
      const tugasAvg = calculateAverage([g.tugas1,g.tugas2,g.tugas3,g.tugas4,g.tugas5,g.tugas6]);
      const uhAvg = calculateAverage([g.uh1,g.uh2,g.uh3,g.uh4,g.uh5,g.uh6]);
      const praktekAvg = calculateAverage([g.praktek1,g.praktek2,g.praktek3,g.praktek4,g.praktek5,g.praktek6]);
      const orig = parseFloat(calculateFinalGrade(g));
      const k = calculateKatrol(g);
      const final = g.nilai_katrol || k.katrol;
      const row = [idx+1, getStudentName(g.siswa_id)];
      if (jurusanEnabled) row.push(getJurusan(g.kelas_id) || '-');
      row.push(tugasAvg, uhAvg, praktekAvg, g.nilai_asts||'-', g.nilai_asas||'-', g.nilai_asat||'-', g.nilai_asaj||'-', orig.toFixed(1), typeof final==='number'?final.toFixed(1):final, final >= getSubjectKKM(g.mapel_id)?'Lulus':'Tidak Lulus');
      return row;
    });
    exportTableToPDF(`Nilai Akhir - ${getSubjectName(filterSubject)} - ${getClassName(filterClass)} - ${filterSemester}`, headers, rows, '', '', schoolProfile);
  };

  const printRekapToPDF = () => {
    if (!filterClass || !filterSemester) { toast.error('Pilih kelas dan semester terlebih dahulu'); return; }
    const classStudents = getUniqueStudentsByClass(filterClass);
    const headers = ['No', 'Nama Siswa', ...subjects.map(s => s.nama_mapel), 'Rata-rata', 'Peringkat'];
    const studentAverages = classStudents.map(student => {
      const sg = rekapGrades.filter(g => g.siswa_id === student.id && g.kelas_id === filterClass && g.semester === filterSemester);
      const scores = subjects.map(sub => { const g = sg.find(x => x.mapel_id === sub.id); if (!g) return null; const orig = parseFloat(calculateFinalGrade(g)); const k = calculateKatrol(g); const saved = g.nilai_katrol ? parseFloat(g.nilai_katrol) : null; return (saved && saved > orig) ? saved : k.katrol; });
      const valid = scores.filter(s => s !== null);
      return { student, scores, average: valid.length ? valid.reduce((a,b) => a+parseFloat(b),0)/valid.length : 0 };
    }).sort((a,b) => b.average - a.average);
    const rows = studentAverages.map((item, idx) => [idx+1, item.student.nama, ...item.scores.map(s => s!==null?(typeof s==='number'?s.toFixed(1):s):'-'), item.average.toFixed(1), idx+1]);
    exportTableToPDF(`Rekap Nilai - ${getClassName(filterClass)} - ${filterSemester}`, headers, rows, '', '', schoolProfile);
  };

  const { printTugasToPDF, printUHToPDF, printPraktekToPDF, printUjianToPDF } = usePDFExports(filterSubject, filterClass, filterSemester, filteredGrades, getStudentName, getClassName, getSubjectName, schoolProfile, calculateAverage);

  const sharedTabProps = { filteredGrades, canEdit, canDelete, getStudentName, getClassName, getSubjectName, calculateAverage, onEdit: handleEdit, onDelete: (g) => { setSelectedGrade(g); setDeleteDialogOpen(true); }, jurusanEnabled, getJurusan };

  return (
    <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-gray-100 min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title={`Manajemen Nilai ${studentWord}`}
          description={`Kelola nilai ${studentWord.toLowerCase()} dengan sistem rata-rata sederhana dan katrol otomatis`}
          actions={
            <>
              <Button variant="outline" onClick={() => { if (filterSubject && filterClass && filterSemester) printNilaiAkhirToPDF(); else printRekapToPDF(); }} className="shadow-sm">
                <Download className="w-4 h-4 mr-2" />Cetak PDF
              </Button>
              <Button variant="outline" onClick={exportToExcel} className="shadow-sm">
                <Download className="w-4 h-4 mr-2" />Export Excel
              </Button>
              {canCreate && (
                <>
                  <Button onClick={() => setIsBulkOpen(true)} variant="outline" className="shadow-sm">
                    <Plus className="w-4 h-4 mr-2" />Input Massal
                  </Button>
                  <Button onClick={() => setIsOpen(true)} className="bg-blue-600 hover:bg-blue-700 shadow-sm">
                    <Plus className="w-4 h-4 mr-2" />Input Nilai
                  </Button>
                </>
              )}
            </>
          }
        />

        <PKBMFilters
          filterWilayah={filterWilayah} setFilterWilayah={setFilterWilayah}
          filterPaket={filterPaket} setFilterPaket={setFilterPaket}
          className="mb-2"
        />
        <GradeFilters
          classes={filterClasses(classes)} subjects={subjects} filteredSubjects={filteredSubjects}
          filterClass={filterClass} setFilterClass={setFilterClass}
          filterSubject={filterSubject} setFilterSubject={setFilterSubject}
          filterSemester={filterSemester} setFilterSemester={setFilterSemester}
          filterTahunAjaran={filterTahunAjaran} setFilterTahunAjaran={setFilterTahunAjaran}
          academicYears={academicYears}
          jurusanEnabled={jurusanEnabled}
          teachers={teachers} isAdmin={isAdmin}
        />

        {!hasFilter && !hasRekapFilter && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <img src="https://img.icons8.com/color/96/bar-chart.png" alt="chart" className="w-20 h-20 mb-4 opacity-80" />
            <p className="text-gray-500 text-base font-medium">Pilih filter untuk menampilkan data nilai</p>
            <p className="text-gray-400 text-sm mt-1">Gunakan filter Kelas, Mata Pelajaran, dan Semester di atas</p>
          </div>
        )}

        {hasRekapFilter && (
        <Tabs defaultValue="final" className="space-y-6">
          <TabsList className="bg-white shadow-md p-1 flex-wrap">
            <TabsTrigger value="tugas" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">Tugas</TabsTrigger>
            <TabsTrigger value="uh" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">Ulangan Harian</TabsTrigger>
            <TabsTrigger value="praktek" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">Nilai Praktek</TabsTrigger>
            <TabsTrigger value="ujian" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">Ujian</TabsTrigger>
            <TabsTrigger value="final" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">Nilai Akhir</TabsTrigger>
            <TabsTrigger value="rekap" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">Rekap Semua Mapel</TabsTrigger>
            <TabsTrigger value="rekap-asli" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">Rekap Nilai Asli</TabsTrigger>
          </TabsList>

          <TabsContent value="tugas">
            <GradeScoreTab {...sharedTabProps} type="tugas" prefix="T" headerGradient="from-emerald-50 to-teal-50" badgeClass="bg-blue-100 text-blue-700" num={numTugas} setNum={setNumTugas} onPrint={printTugasToPDF} />
          </TabsContent>
          <TabsContent value="uh">
            <GradeScoreTab {...sharedTabProps} type="uh" prefix="UH" headerGradient="from-blue-50 to-indigo-50" badgeClass="bg-purple-100 text-purple-700" num={numUH} setNum={setNumUH} onPrint={printUHToPDF} />
          </TabsContent>
          <TabsContent value="praktek">
            <GradeScoreTab {...sharedTabProps} type="praktek" prefix="P" headerGradient="from-purple-50 to-pink-50" badgeClass="bg-pink-100 text-pink-700" num={numPraktek} setNum={setNumPraktek} onPrint={printPraktekToPDF} />
          </TabsContent>
          <TabsContent value="ujian">
            <GradeUjianTab {...sharedTabProps} onPrint={printUjianToPDF} />
          </TabsContent>
          <TabsContent value="final">
            <GradeFinalTab
              {...sharedTabProps}
              filterClass={filterClass} filterSubject={filterSubject} filterSemester={filterSemester}
              calculateFinalGrade={calculateFinalGrade} calculateKatrol={calculateKatrol}
              calculateClassStats={calculateClassStats}
              getSubjectKKM={getSubjectKKM} onSimulateKatrol={simulateKatrol} onEdit={handleEdit}
            />
          </TabsContent>
          <TabsContent value="rekap">
            <GradeRekapTab
              filterClass={filterClass} filterSemester={filterSemester} grades={rekapGrades} subjects={subjects}
              getUniqueStudentsByClass={getUniqueStudentsByClass} calculateFinalGrade={calculateFinalGrade}
              calculateKatrol={calculateKatrol} getClassName={getClassName} getSubjectKKM={getSubjectKKM}
              useKatrol={true} headerGradient="from-purple-50 to-pink-50" avgBadgeClass="bg-blue-100 text-blue-700"
              jurusanEnabled={jurusanEnabled} getJurusan={getJurusan}
            />
          </TabsContent>
          <TabsContent value="rekap-asli">
            <GradeRekapTab
              filterClass={filterClass} filterSemester={filterSemester} grades={rekapGrades} subjects={subjects}
              getUniqueStudentsByClass={getUniqueStudentsByClass} calculateFinalGrade={calculateFinalGrade}
              calculateKatrol={calculateKatrol} getClassName={getClassName} getSubjectKKM={getSubjectKKM}
              useKatrol={false} headerGradient="from-amber-50 to-yellow-50" avgBadgeClass="bg-amber-100 text-amber-700"
              jurusanEnabled={jurusanEnabled} getJurusan={getJurusan}
            />
          </TabsContent>
        </Tabs>
        )}

        <GradeInputDialog
          open={isOpen} onOpenChange={setIsOpen} editingId={editingId}
          formData={formData} setFormData={setFormData}
          classes={classes} subjects={subjects} filteredSubjects={filteredSubjects} students={students}
          academicYears={academicYears} previousYear={previousYear} activeYear={activeYear}
          numTugas={numTugas} setNumTugas={setNumTugas}
          numUH={numUH} setNumUH={setNumUH}
          numPraktek={numPraktek} setNumPraktek={setNumPraktek}
          onSubmit={handleSubmit} isProcessing={isProcessing} onClose={handleClose}
          schedules={schedules} teachers={teachers} isAdmin={isAdmin}
        />

        <BulkGradeInputDialog
          open={isBulkOpen} onOpenChange={setIsBulkOpen}
          bulkData={bulkData} setBulkData={setBulkData}
          classes={classes} subjects={subjects} filteredSubjects={filteredSubjects}
          academicYears={academicYears} previousYear={previousYear}
          numTugas={numTugas} setNumTugas={setNumTugas}
          numUH={numUH} setNumUH={setNumUH}
          numPraktek={numPraktek} setNumPraktek={setNumPraktek}
          getUniqueStudentsByClass={getUniqueStudentsByClass}
          bulkGrades={bulkGrades}
          bulkInputValues={bulkInputValues}
          handleBulkInputChange={handleBulkInputChange}
          saveBulkUpdates={saveBulkUpdates}
          isSavingBulk={isSavingBulk}
          schedules={schedules} teachers={teachers} isAdmin={isAdmin}
        />

        <KatrolDialog
          open={showKatrolDialog} onOpenChange={setShowKatrolDialog}
          simulatedGrades={simulatedGrades}
          katrolMaxScore={katrolMaxScore} setKatrolMaxScore={setKatrolMaxScore}
          onRecalculate={simulateKatrol} onApply={applyKatrol} onRevert={revertKatrol}
          getStudentName={getStudentName}
        />

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Nilai Siswa?</AlertDialogTitle>
              <AlertDialogDescription>
                Anda yakin ingin menghapus nilai {selectedGrade && getStudentName(selectedGrade.siswa_id)} untuk mata pelajaran {selectedGrade && getSubjectName(selectedGrade.mapel_id)}?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  setDeleteDialogOpen(false);
                  await deleteWithProgress(selectedGrade?.id, (id) => base44.entities.StudentGrade.delete(id), {
                    title: 'Menghapus Nilai', successMessage: 'Nilai berhasil dihapus',
                    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentGrades'] })
                  });
                }}
                className="bg-red-600 hover:bg-red-700" disabled={isProcessing}
              >
                Hapus
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <LoadingOverlay {...loadingState} />
      </div>
    </div>
  );
}