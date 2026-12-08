import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import PageHeader from '@/components/ui/PageHeader';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft, Save, CheckCircle, Loader2, Trash2, Download, Upload, FileSpreadsheet, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { createPageUrl } from '../utils';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import * as XLSX from 'xlsx';
import MathSymbolToolbar from '@/components/cbt/MathSymbolToolbar';
import MathToolbar from '@/components/cbt2/MathToolbar';
import RichTextArea from '@/components/cbt/RichTextArea';
import RichTextInput from '@/components/cbt/RichTextInput';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { parseBobot, formatBobot, exportQuestionsXlsx, exportQuestionsCsv, questionsToPdfRows } from '@/lib/cbtQuestionExport';
import { downloadWordTemplate, parseDocxQuestionRows } from '@/lib/cbtDocTemplate';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const emptyQuestion = (examId, nomor) => ({
  _tempId: `temp_${nomor}_${Date.now()}`,
  _isDirty: false,
  _isNew: true,
  ujian_id: examId || '',
  nomor_soal: nomor,
  tipe_soal: 'Pilihan Ganda',
  pertanyaan: '',
  gambar_url: '',
  pilihan_a: '',
  pilihan_a_gambar: '',
  pilihan_b: '',
  pilihan_b_gambar: '',
  pilihan_c: '',
  pilihan_c_gambar: '',
  pilihan_d: '',
  pilihan_d_gambar: '',
  pilihan_e: '',
  pilihan_e_gambar: '',
  jawaban_benar: '',
  pembahasan: '',
  bobot: null,
  gunakan_timer: false,
  durasi_timer: null
});

export default function CBTQuestions() {
  const queryClient = useQueryClient();
  const { isViewOnly } = usePageLock('cbt_questions');
  const { classWord } = useSchoolTerminology();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const examId = searchParams.get('exam_id');

  // Reset state saat berpindah ujian
  useEffect(() => {
    setDrafts({});
    setActiveNumber(1);
  }, [examId]);

  const [activeNumber, setActiveNumber] = useState(1);
  const [drafts, setDrafts] = useState({}); // { nomor_soal: questionData }
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, nomor }
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingOptionImage, setUploadingOptionImage] = useState({});
  const [activeField, setActiveField] = useState(null);
  const [showSymbolBar, setShowSymbolBar] = useState(false);
  const [showMathBar, setShowMathBar] = useState(false);
  const [isSavingAll, setIsSavingAll] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importPreview, setImportPreview] = useState([]);
  const [importLoading, setImportLoading] = useState(false);
  const [importErrors, setImportErrors] = useState([]);
  const [importProgress, setImportProgress] = useState({ current: 0, total: 0, success: 0, failed: 0, failedItems: [] });
  const fieldRefs = useRef({});

  const { data: exam } = useQuery({
    queryKey: ['cbtExam', examId],
    queryFn: () => base44.entities.CBTExam.list().then(exams => exams.find(e => e.id === examId)),
    enabled: !!examId
  });

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['cbtQuestions', examId],
    queryFn: () => examId ? base44.entities.CBTQuestion.filter({ ujian_id: examId }, 'nomor_soal') : [],
    enabled: !!examId
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: allExams = [] } = useQuery({
    queryKey: ['cbtExams'],
    queryFn: () => base44.entities.CBTExam.list('-created_date')
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => (await base44.entities.SchoolProfile.list())[0] || null
  });

  const exportBase = `Soal_${(exam?.judul_ujian || 'CBT').replace(/[^\w\- ]+/g, '')}`;
  const totalBobotSaved = questions.reduce((sum, q) => sum + (Number(q.bobot) || 1), 0);

  const handleExportPdf = () => {
    exportTableToPDF(
      `SOAL UJIAN: ${exam?.judul_ujian || ''}`,
      ['No', 'Tipe', 'Pertanyaan', 'Pilihan', 'Kunci', 'Bobot'],
      questionsToPdfRows(questions),
      `Mata Pelajaran: ${subjects.find(s => s.id === exam?.mata_pelajaran_id)?.nama_mapel || '-'}`,
      `Jumlah Soal: ${questions.length} | Total Bobot: ${formatBobot(totalBobotSaved)}`,
      schoolProfile
    );
  };

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CBTQuestion.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cbtQuestions'] });
      toast.success('Soal berhasil dihapus');
    }
  });

  // Initialize drafts from existing questions when loaded
  useEffect(() => {
    if (questions.length > 0) {
      setDrafts(prev => {
        const updated = { ...prev };
        questions.forEach(q => {
          if (!updated[q.nomor_soal] || !updated[q.nomor_soal]._isDirty) {
            updated[q.nomor_soal] = { ...q, _isNew: false, _isDirty: false };
          }
        });
        return updated;
      });
    }
  }, [questions]);

  const currentDraft = drafts[activeNumber] || emptyQuestion(examId, activeNumber);

  const updateCurrentDraft = (updatedData) => {
    setDrafts(prev => ({
      ...prev,
      [activeNumber]: { ...updatedData, _isDirty: true }
    }));
  };

  const handleNumberClick = (num) => {
    setActiveNumber(num);
    if (!drafts[num]) {
      const existing = questions.find(q => q.nomor_soal === num);
      if (existing) {
        setDrafts(prev => ({ ...prev, [num]: { ...existing, _isNew: false, _isDirty: false } }));
      }
    }
  };

  const handleSaveAll = async () => {
    const totalSoal = exam?.jumlah_soal || 0;
    const draftList = Object.values(drafts).filter(d => d._isDirty || (d._isNew && d.pertanyaan));

    if (draftList.length === 0) {
      toast('Tidak ada perubahan untuk disimpan.');
      return;
    }

    // Validate
    for (const d of draftList) {
      if (!d.pertanyaan) {
        toast.error(`Soal nomor ${d.nomor_soal}: Pertanyaan wajib diisi`);
        setActiveNumber(d.nomor_soal);
        return;
      }
      if (d.tipe_soal === 'Pilihan Ganda') {
        if (!d.pilihan_a || !d.pilihan_b) {
          toast.error(`Soal nomor ${d.nomor_soal}: Pilihan A dan B wajib diisi`);
          setActiveNumber(d.nomor_soal);
          return;
        }
        if (!d.jawaban_benar) {
          toast.error(`Soal nomor ${d.nomor_soal}: Jawaban benar wajib dipilih`);
          setActiveNumber(d.nomor_soal);
          return;
        }
      }
    }

    setIsSavingAll(true);
    try {
      for (const d of draftList) {
        const { _tempId, _isDirty, _isNew, _bobotText, ...payload } = d;
        if (_isNew || !d.id) {
          const created = await base44.entities.CBTQuestion.create(payload);
          setDrafts(prev => ({
            ...prev,
            [d.nomor_soal]: { ...created, _isNew: false, _isDirty: false }
          }));
        } else {
          await base44.entities.CBTQuestion.update(d.id, payload);
          setDrafts(prev => ({
            ...prev,
            [d.nomor_soal]: { ...d, _isDirty: false }
          }));
        }
      }
      queryClient.invalidateQueries({ queryKey: ['cbtQuestions'] });
      toast.success(`${draftList.length} soal berhasil disimpan!`);
    } catch (err) {
      toast.error('Gagal menyimpan sebagian soal');
    } finally {
      setIsSavingAll(false);
    }
  };

  const handleDelete = (num) => {
    const draft = drafts[num];
    if (draft && !draft._isNew && draft.id) {
      setDeleteTarget({ id: draft.id, nomor: num });
      setShowDeleteDialog(true);
    } else {
      // Just remove from local drafts
      setDrafts(prev => {
        const updated = { ...prev };
        delete updated[num];
        return updated;
      });
      toast.success('Soal dihapus dari draft');
    }
  };

  const TEMPLATE_HEADERS = [
    'nomor_soal', 'tipe_soal', 'pertanyaan', 'pilihan_a', 'pilihan_b',
    'pilihan_c', 'pilihan_d', 'pilihan_e', 'jawaban_benar', 'pembahasan',
    'bobot', 'gunakan_timer', 'durasi_timer'
  ];

  const TEMPLATE_EXAMPLE = [
    ['→ CONTOH:', '', '↓↓↓ ISI MULAI BARIS BERIKUTNYA ↓↓↓', '', '', '', '', '', '', '', '', '', ''],
    [1, 'Pilihan Ganda', 'Ibu kota Indonesia adalah?', 'Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Yogyakarta', 'A', 'Jakarta adalah ibu kota negara Indonesia', 5, 'FALSE', ''],
    [2, 'Essay', 'Jelaskan proses fotosintesis pada tumbuhan!', '', '', '', '', '', 'Tumbuhan mengubah CO₂ dan H₂O menjadi glukosa dan O₂ dengan bantuan cahaya matahari', 'Fotosintesis terjadi di kloroplas daun', 10, 'FALSE', ''],
    [3, 'Benar/Salah', 'Bumi mengelilingi matahari (revolusi)', '', '', '', '', '', 'Benar', 'Bumi berevolusi mengelilingi matahari selama ±365 hari', 2, 'FALSE', ''],
    [4, 'Pilihan Ganda', 'Hasil dari 12 × 5 adalah?', '50', '55', '60', '65', '', 'C', '12 × 5 = 60', 5, 'FALSE', ''],
    ['', '', '↑↑↑ HAPUS BARIS CONTOH DI ATAS, ISI MULAI NOMOR 1 ↑↑↑', '', '', '', '', '', '', '', '', '', ''],
  ];

  const downloadTemplate = () => {
    const total = exam?.jumlah_soal || 0;

    // Generate numbered rows: pre-fill nomor_soal 1..total
    const numberedRows = total > 0
      ? Array.from({ length: total }, (_, i) => [i + 1, '', '', '', '', '', '', '', '', '', '', '', ''])
      : [[1, '', '', '', '', '', '', '', '', '', '', '', '']];

    // Place example rows first, then the numbered empty rows
    const rows = [...TEMPLATE_EXAMPLE, ...numberedRows];

    const wb = XLSX.utils.book_new();
    const wsData = [TEMPLATE_HEADERS, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Set column widths
    ws['!cols'] = [
      { wch: 12 }, { wch: 16 }, { wch: 40 }, { wch: 25 }, { wch: 25 },
      { wch: 25 }, { wch: 25 }, { wch: 25 }, { wch: 16 }, { wch: 40 },
      { wch: 8 }, { wch: 14 }, { wch: 12 }
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Bank Soal');
    XLSX.writeFile(wb, `Template_Bank_Soal_${exam?.judul_ujian || 'CBT'}.xlsx`);
  };

  const buildPreviewFromRows = (dataRows) => {
    const errors = [];
    const preview = [];

    dataRows.forEach((row, idx) => {
      const rowNum = idx + 1;
      const obj = {};
      TEMPLATE_HEADERS.forEach((key, i) => {
        obj[key] = row[i] !== undefined && row[i] !== null ? String(row[i]).trim() : '';
      });

      // Skip empty rows (pertanyaan kosong)
      if (!obj.pertanyaan && !obj.tipe_soal) return;

      if (!obj.nomor_soal) {
        errors.push(`Soal ke-${rowNum}: nomor_soal wajib diisi`);
        return;
      }
      if (!obj.pertanyaan) {
        errors.push(`Soal ke-${rowNum}: pertanyaan wajib diisi`);
        return;
      }
      if (!obj.tipe_soal) {
        errors.push(`Soal ke-${rowNum}: tipe_soal wajib diisi`);
        return;
      }

      const tipeValid = ['Pilihan Ganda', 'Essay', 'Benar/Salah'];
      if (!tipeValid.includes(obj.tipe_soal)) {
        errors.push(`Soal ke-${rowNum}: tipe_soal harus salah satu: ${tipeValid.join(', ')}`);
        return;
      }

      if (obj.tipe_soal === 'Pilihan Ganda') {
        if (!obj.pilihan_a || !obj.pilihan_b) {
          errors.push(`Soal ke-${rowNum}: Pilihan Ganda membutuhkan minimal pilihan_a dan pilihan_b`);
          return;
        }
        if (!obj.jawaban_benar || !['A', 'B', 'C', 'D', 'E'].includes(obj.jawaban_benar.toUpperCase())) {
          errors.push(`Soal ke-${rowNum}: jawaban_benar harus A/B/C/D/E`);
          return;
        }
      }

      if (obj.tipe_soal === 'Essay' && !obj.jawaban_benar) {
        errors.push(`Soal ke-${rowNum}: Essay membutuhkan jawaban_benar (kunci jawaban)`);
        return;
      }

      if (obj.tipe_soal === 'Benar/Salah' && !['Benar', 'Salah'].includes(obj.jawaban_benar)) {
        errors.push(`Soal ke-${rowNum}: jawaban_benar harus Benar atau Salah`);
        return;
      }

      // Convert types
      obj.nomor_soal = parseInt(obj.nomor_soal) || 0;
      obj.bobot = parseBobot(obj.bobot);
      obj.gunakan_timer = obj.gunakan_timer?.toUpperCase() === 'TRUE';
      obj.durasi_timer = obj.durasi_timer ? parseInt(obj.durasi_timer) : null;
      obj.ujian_id = examId;
      obj.jawaban_benar = obj.jawaban_benar.toUpperCase();

      preview.push(obj);
    });

    return { errors, preview };
  };

  const handleDownloadWordTemplate = () => {
    downloadWordTemplate({ examTitle: exam?.judul_ujian || 'CBT', total: exam?.jumlah_soal || 0 });
  };

  const handleImportFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFile(file);
    setImportErrors([]);
    setImportPreview([]);
    setImportProgress({ current: 0, total: 0, success: 0, failed: 0, failedItems: [] });

    const name = file.name.toLowerCase();

    try {
      if (name.endsWith('.doc')) {
        setImportErrors(['Format .doc lama belum didukung. Buka di Word atau Google Docs, simpan sebagai .docx, lalu upload lagi.']);
        return;
      }

      let dataRows = [];

      if (name.endsWith('.docx')) {
        dataRows = await parseDocxQuestionRows(file);
        if (dataRows.length === 0) {
          setImportErrors(['Tidak ada soal terbaca. Pastikan penulisan mengikuti template Word.']);
          return;
        }
      } else {
        const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const raw = XLSX.utils.sheet_to_json(ws, { header: 1 });

        if (raw.length < 2) {
          setImportErrors(['File kosong atau hanya berisi header']);
          return;
        }

        dataRows = raw.slice(1);
      }

      const { errors, preview } = buildPreviewFromRows(dataRows);
      setImportErrors(errors);
      setImportPreview(preview);
    } catch (err) {
      setImportErrors(['Gagal membaca file: ' + (err.message || 'format tidak dikenali')]);
      setImportPreview([]);
    }
  };

  const handleImportSubmit = async () => {
    if (importPreview.length === 0) {
      toast.error('Tidak ada soal yang valid untuk diimport');
      return;
    }

    setImportLoading(true);
    setImportProgress({ current: 0, total: importPreview.length, success: 0, failed: 0, failedItems: [] });

    let success = 0;
    let failed = 0;
    const failedItems = [];

    for (let i = 0; i < importPreview.length; i++) {
      const q = importPreview[i];
      setImportProgress(prev => ({ ...prev, current: i + 1 }));
      try {
        await base44.entities.CBTQuestion.create(q);
        success++;
        setImportProgress(prev => ({ ...prev, success }));
      } catch (err) {
        failed++;
        failedItems.push({ nomor: q.nomor_soal, error: err.message || 'Unknown error' });
        setImportProgress(prev => ({ ...prev, failed, failedItems: [...prev.failedItems, { nomor: q.nomor_soal, error: err.message || 'Unknown error' }] }));
      }
    }

    queryClient.invalidateQueries({ queryKey: ['cbtQuestions'] });
    setImportLoading(false);

    if (failed === 0) {
      toast.success(`✅ ${success} soal berhasil diimport!`);
    } else if (success === 0) {
      toast.error(`❌ Semua ${failed} soal gagal diimport`);
    } else {
      toast(`${success} soal berhasil, ${failed} soal gagal`, { icon: '⚠️' });
    }

    // Don't close dialog - let user see results
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteMutation.mutate(deleteTarget.id);
      setDrafts(prev => {
        const updated = { ...prev };
        delete updated[deleteTarget.nomor];
        return updated;
      });
      setShowDeleteDialog(false);
      setDeleteTarget(null);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    updateCurrentDraft({ ...currentDraft, gambar_url: file_url });
    toast.success('Gambar berhasil diupload');
    setUploadingImage(false);
  };

  const handleOptionImageUpload = async (e, optionKey) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingOptionImage(prev => ({ ...prev, [optionKey]: true }));
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    updateCurrentDraft({ ...currentDraft, [`${optionKey}_gambar`]: file_url });
    toast.success('Gambar berhasil diupload');
    setUploadingOptionImage(prev => ({ ...prev, [optionKey]: false }));
  };

  const insertSymbol = (symbol) => {
    if (!activeField) return;
    const el = fieldRefs.current[activeField];
    if (!el) return;

    el.focus();

    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      // Only insert if selection is inside our element
      if (el.contains(range.commonAncestorContainer)) {
        range.deleteContents();
        const textNode = document.createTextNode(symbol);
        range.insertNode(textNode);
        range.setStartAfter(textNode);
        range.setEndAfter(textNode);
        sel.removeAllRanges();
        sel.addRange(range);
        // Trigger onChange
        updateCurrentDraft({ ...currentDraft, [activeField]: el.innerHTML });
        return;
      }
    }

    // Fallback: append at end
    el.innerHTML = (el.innerHTML || '') + symbol;
    updateCurrentDraft({ ...currentDraft, [activeField]: el.innerHTML });
    // Move cursor to end
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel2 = window.getSelection();
    sel2.removeAllRanges();
    sel2.addRange(range);
  };

  const totalSoal = exam?.jumlah_soal || 0;
  const dirtyCount = Object.values(drafts).filter(d => d._isDirty || (d._isNew && d.pertanyaan)).length;

  if (!examId) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Bank Soal CBT"
          description="Pilih ujian untuk mengelola soal"
          actions={
            <Link to={createPageUrl('CBTExams')}>
              <Button variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Ke Daftar Ujian
              </Button>
            </Link>
          }
        />

        {allExams.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow">
            <FileSpreadsheet className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-2">Belum ada ujian CBT</p>
            <Link to={createPageUrl('CBTExams')}>
              <Button className="bg-blue-600 hover:bg-blue-700">Buat Ujian Baru</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {allExams.map(ex => {
              const subject = subjects.find(s => s.id === ex.mata_pelajaran_id);
              const kelas = classes.find(c => c.id === ex.kelas_id);
              const statusColors = {
                'Draft': 'bg-gray-100 text-gray-700',
                'Aktif': 'bg-green-100 text-green-700',
                'Selesai': 'bg-blue-100 text-blue-700',
                'Ditutup': 'bg-red-100 text-red-700'
              };
              return (
                <div key={ex.id} className="bg-white rounded-xl shadow p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-gray-900 text-sm leading-snug">{ex.judul_ujian}</h3>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${statusColors[ex.status] || 'bg-gray-100'}`}>
                      {ex.status}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 space-y-0.5">
                    <p><strong>Mapel:</strong> {subject?.nama_mapel || '-'}</p>
                    <p><strong>{classWord}:</strong> {kelas?.nama_kelas || '-'}</p>
                    <p><strong>Soal:</strong> {ex.jumlah_soal || 0}</p>
                  </div>
                  <Button
                    type="button"
                    onClick={() => navigate(`${createPageUrl('CBTQuestions')}?exam_id=${ex.id}`)}
                    className="w-full mt-auto bg-blue-600 hover:bg-blue-700"
                    size="sm"
                  >
                    Kelola Soal
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Bank Soal: ${exam?.judul_ujian || 'Loading...'}`}
        description="Kelola soal ujian"
        actions={
          <div className="flex gap-3 flex-wrap">
            <Link to={createPageUrl('CBTExams')}>
              <Button variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Kembali
              </Button>
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={questions.length === 0} className="border-purple-300 text-purple-700 hover:bg-purple-50">
                  <Download className="w-4 h-4 mr-2" />
                  Unduh Soal
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => exportQuestionsXlsx(questions, exportBase)}>Excel (.xlsx)</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportQuestionsCsv(questions, exportBase)}>CSV (.csv)</DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportPdf}>PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {!isViewOnly && (
              <>
                <Button variant="outline" onClick={downloadTemplate} className="border-blue-300 text-blue-700 hover:bg-blue-50">
                  <Download className="w-4 h-4 mr-2" />
                  Template
                </Button>
                <Button variant="outline" onClick={handleDownloadWordTemplate} className="border-indigo-300 text-indigo-700 hover:bg-indigo-50">
                  <FileText className="w-4 h-4 mr-2" />
                  Template Word
                </Button>
                <Button variant="outline" onClick={() => setImportOpen(true)} className="border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                  <Upload className="w-4 h-4 mr-2" />
                  Import Soal
                </Button>
                <Button
                  onClick={handleSaveAll}
                  disabled={isSavingAll || dirtyCount === 0}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isSavingAll ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Simpan Semua {dirtyCount > 0 && `(${dirtyCount})`}
                </Button>
              </>
            )}
          </div>
        }
      />

      {exam && (
        <div className="bg-white rounded-xl shadow p-5 border-l-4 border-blue-500">
          <div className="flex flex-wrap gap-4 text-sm text-gray-700">
            <span><strong>Mata Pelajaran:</strong> {subjects?.find(s => s.id === exam.mata_pelajaran_id)?.nama_mapel || '-'}</span>
            <span><strong>{classWord}:</strong> {classes?.find(c => c.id === exam.kelas_id)?.nama_kelas || '-'}</span>
            <span><strong>Soal Tersimpan:</strong> <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded font-semibold">{questions.length} / {exam.jumlah_soal || 0}</span></span>
            <span><strong>Total Bobot:</strong> <span className="px-2 py-0.5 bg-purple-100 text-purple-800 rounded font-semibold">{formatBobot(totalBobotSaved)}</span></span>
            {dirtyCount > 0 && (
              <span className="px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded font-semibold">{dirtyCount} soal belum disimpan</span>
            )}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
      ) : (
        <div className="grid lg:grid-cols-[280px_1fr] gap-6">
          {/* Sidebar Navigasi Soal */}
          <div className="bg-white rounded-xl shadow p-4">
            <h3 className="font-semibold text-gray-800 mb-3 text-sm">Navigasi Soal</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {totalSoal > 0
                ? Array.from({ length: totalSoal }, (_, i) => i + 1).map(num => renderNumberButton(num))
                : <p className="text-xs text-gray-400">Jumlah soal belum ditetapkan pada ujian.</p>
              }
            </div>
            <div className="space-y-1 text-xs text-gray-500">
              <div className="flex items-center gap-2"><div className="w-4 h-4 bg-green-500 rounded" /><span>Tersimpan</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 bg-yellow-400 rounded" /><span>Draft (belum disimpan)</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 bg-gray-200 rounded" /><span>Kosong</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 bg-blue-600 rounded" /><span>Aktif</span></div>
            </div>
          </div>

          {/* Form Soal */}
          {!isViewOnly && (
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 text-lg">Soal Nomor {activeNumber}</h3>
                <div className="flex items-center gap-2">
                  {currentDraft._isDirty && (
                    <span className="text-xs text-yellow-600 font-medium bg-yellow-50 px-2 py-1 rounded border border-yellow-200">● Belum disimpan</span>
                  )}
                  {!currentDraft._isDirty && !currentDraft._isNew && currentDraft.id && (
                    <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded border border-green-200 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Tersimpan</span>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(activeNumber)}
                    className="text-red-500 hover:text-red-700 border-red-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                {/* Math Symbol Toolbar */}
                <div>
                  <button
                    type="button"
                    onClick={() => setShowSymbolBar(prev => !prev)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-blue-300 bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100 transition-all"
                  >
                    <span>{showSymbolBar ? '🔼' : '🔽'}</span>
                    {showSymbolBar ? 'Sembunyikan Simbol Matematika' : 'Tampilkan Simbol Matematika'}
                  </button>
                  {showSymbolBar && (
                    <div className="mt-2">
                      <MathSymbolToolbar onInsert={insertSymbol} />
                      <p className="text-xs text-gray-400 mt-1">Klik pada kolom teks terlebih dahulu, lalu klik simbol untuk menyisipkan.</p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowMathBar(prev => !prev)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-indigo-300 bg-indigo-50 text-indigo-700 text-sm font-medium hover:bg-indigo-100 transition-all mt-2"
                  >
                    <span>{showMathBar ? '🔼' : '🔽'}</span>
                    {showMathBar ? 'Sembunyikan Rumus Matematika' : 'Tampilkan Rumus Matematika (LaTeX)'}
                  </button>
                  {showMathBar && (
                    <div className="mt-2">
                      <MathToolbar onInsert={(latex, display) => insertSymbol(display ? `$$${latex}$$` : `$${latex}$`)} />
                      <p className="text-xs text-gray-400 mt-1">
                        Klik pada kolom teks terlebih dahulu, lalu sisipkan rumus. Rumus otomatis dirender saat soal ditampilkan.
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Tipe Soal *</Label>
                    <Select value={currentDraft.tipe_soal} onValueChange={(val) => updateCurrentDraft({ ...currentDraft, tipe_soal: val })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pilihan Ganda">Pilihan Ganda</SelectItem>
                        <SelectItem value="Essay">Essay</SelectItem>
                        <SelectItem value="Benar/Salah">Benar/Salah</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Bobot Nilai</Label>
                    <Input
                      type="text"
                      inputMode="decimal"
                      placeholder="mis. 2,5"
                      value={currentDraft._bobotText ?? formatBobot(currentDraft.bobot)}
                      onChange={(e) => {
                        const text = e.target.value;
                        if (!/^\d*[.,]?\d*$/.test(text)) return;
                        updateCurrentDraft({ ...currentDraft, _bobotText: text, bobot: parseBobot(text) });
                      }}
                    />
                  </div>
                </div>

                {/* Timer per soal */}
                <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg border flex-wrap">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={!!currentDraft.gunakan_timer}
                      onCheckedChange={(checked) => updateCurrentDraft({ ...currentDraft, gunakan_timer: checked, durasi_timer: checked ? (currentDraft.durasi_timer || '') : null })}
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Batas Waktu Soal Ini</p>
                      <p className="text-xs text-gray-500">Aktifkan untuk memberi batas waktu khusus</p>
                    </div>
                  </div>
                  {currentDraft.gunakan_timer && (
                    <div className="flex items-center gap-2 ml-auto">
                      <Label className="whitespace-nowrap text-sm">Durasi (detik)</Label>
                      <Input
                        type="number"
                        min="1"
                        value={currentDraft.durasi_timer ?? ''}
                        onChange={(e) => updateCurrentDraft({ ...currentDraft, durasi_timer: e.target.value === '' ? '' : parseInt(e.target.value) })}
                        className="w-24"
                        placeholder="detik"
                      />
                      {currentDraft.durasi_timer > 0 && (
                        <span className="text-xs text-gray-500 whitespace-nowrap">= {Math.floor(currentDraft.durasi_timer / 60)}m {currentDraft.durasi_timer % 60}s</span>
                      )}
                    </div>
                  )}
                </div>



                <div>
                  <Label>Pertanyaan *</Label>
                  <RichTextArea
                    textareaRef={el => fieldRefs.current['pertanyaan'] = el}
                    value={currentDraft.pertanyaan}
                    onChange={(e) => updateCurrentDraft({ ...currentDraft, pertanyaan: e.target.value })}
                    onFocus={() => setActiveField('pertanyaan')}
                    rows={4}
                    className={activeField === 'pertanyaan' ? 'ring-2 ring-blue-400' : ''}
                  />
                </div>

                <div>
                  <Label>Gambar Soal (Opsional)</Label>
                  <Input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploadingImage} />
                  <UploadSizeHint guide="question_image" className="mt-1" />
                  {currentDraft.gambar_url && <img src={currentDraft.gambar_url} alt="Preview" className="mt-2 max-h-40 rounded" />}
                </div>

                {currentDraft.tipe_soal === 'Pilihan Ganda' && (
                  <>
                    <div className="space-y-2">
                      {[
                        { key: 'pilihan_a', label: 'A', required: true },
                        { key: 'pilihan_b', label: 'B', required: true },
                        { key: 'pilihan_c', label: 'C', required: false },
                        { key: 'pilihan_d', label: 'D', required: false },
                        { key: 'pilihan_e', label: 'E', required: false },
                      ].map(({ key, label, required }) => (
                        <div key={key} className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm w-5 shrink-0">{label}.</span>
                            <RichTextInput
                              inputRef={el => fieldRefs.current[key] = el}
                              value={currentDraft[key]}
                              onChange={(e) => updateCurrentDraft({ ...currentDraft, [key]: e.target.value })}
                              onFocus={() => setActiveField(key)}
                              className={activeField === key ? 'ring-2 ring-blue-400' : ''}
                              placeholder={`Pilihan ${label}${required ? ' *' : ''}`}
                            />
                            <label className="shrink-0 cursor-pointer">
                              <span className="inline-flex items-center gap-1 px-2 py-1.5 text-xs border border-gray-300 rounded bg-white hover:bg-gray-50 text-gray-600 whitespace-nowrap">
                                {uploadingOptionImage[key] ? '...' : 'Pilih File'}
                              </span>
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleOptionImageUpload(e, key)} disabled={uploadingOptionImage[key]} />
                            </label>
                          </div>
                          {currentDraft[`${key}_gambar`] && (
                            <div className="flex items-center gap-2 ml-7">
                              <img src={currentDraft[`${key}_gambar`]} alt={`Preview ${label}`} className="max-h-16 rounded border" />
                              <button type="button" onClick={() => updateCurrentDraft({ ...currentDraft, [`${key}_gambar`]: '' })} className="text-xs text-red-500 hover:text-red-700">Hapus</button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div>
                      <Label>Jawaban Benar *</Label>
                      <Select value={currentDraft.jawaban_benar} onValueChange={(val) => updateCurrentDraft({ ...currentDraft, jawaban_benar: val })}>
                        <SelectTrigger><SelectValue placeholder="Pilih jawaban benar" /></SelectTrigger>
                        <SelectContent>
                          {['A','B','C','D','E'].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                {currentDraft.tipe_soal === 'Benar/Salah' && (
                  <div>
                    <Label>Jawaban Benar *</Label>
                    <Select value={currentDraft.jawaban_benar} onValueChange={(val) => updateCurrentDraft({ ...currentDraft, jawaban_benar: val })}>
                      <SelectTrigger><SelectValue placeholder="Pilih jawaban" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Benar">Benar</SelectItem>
                        <SelectItem value="Salah">Salah</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {currentDraft.tipe_soal === 'Essay' && (
                  <div>
                    <Label>Kunci Jawaban Essay *</Label>
                    <RichTextArea
                      textareaRef={el => fieldRefs.current['jawaban_benar'] = el}
                      value={currentDraft.jawaban_benar}
                      onChange={(e) => updateCurrentDraft({ ...currentDraft, jawaban_benar: e.target.value })}
                      onFocus={() => setActiveField('jawaban_benar')}
                      rows={3}
                      placeholder="Tulis kunci jawaban essay"
                      className={activeField === 'jawaban_benar' ? 'ring-2 ring-blue-400' : ''}
                    />
                  </div>
                )}

                <div>
                  <Label>Pembahasan</Label>
                  <RichTextArea
                    textareaRef={el => fieldRefs.current['pembahasan'] = el}
                    value={currentDraft.pembahasan}
                    onChange={(e) => updateCurrentDraft({ ...currentDraft, pembahasan: e.target.value })}
                    onFocus={() => setActiveField('pembahasan')}
                    rows={3}
                    placeholder="Penjelasan jawaban (opsional)"
                    className={activeField === 'pembahasan' ? 'ring-2 ring-blue-400' : ''}
                  />
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex gap-2">
                    {activeNumber > 1 && (
                      <Button type="button" variant="outline" onClick={() => handleNumberClick(activeNumber - 1)}>
                        ← Soal Sebelumnya
                      </Button>
                    )}
                    {activeNumber < totalSoal && (
                      <Button type="button" variant="outline" onClick={() => handleNumberClick(activeNumber + 1)}>
                        Soal Selanjutnya →
                      </Button>
                    )}
                  </div>
                  <Button
                    type="button"
                    onClick={handleSaveAll}
                    disabled={isSavingAll || dirtyCount === 0}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isSavingAll ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Simpan Semua {dirtyCount > 0 && `(${dirtyCount})`}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Import Dialog */}
      <Dialog open={importOpen} onOpenChange={(v) => { if (!v) { setImportOpen(false); setImportFile(null); setImportPreview([]); setImportErrors([]); setImportProgress({ current: 0, total: 0, success: 0, failed: 0, failedItems: [] }); } else setImportOpen(true); }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
              Import Soal dari Excel / Word
            </DialogTitle>
            <DialogDescription>
              Unduh template, isi data soal di Excel atau di Word/Google Docs, lalu upload filenya untuk mengimport soal secara massal.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={downloadTemplate} className="border-blue-300 text-blue-700">
                <Download className="w-4 h-4 mr-2" />
                Template Excel
              </Button>
              <Button variant="outline" onClick={handleDownloadWordTemplate} className="border-indigo-300 text-indigo-700">
                <FileText className="w-4 h-4 mr-2" />
                Template Word (.docx)
              </Button>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Input
                type="file"
                accept=".xlsx,.xls,.csv,.docx"
                onChange={handleImportFileChange}
                className="max-w-xs mx-auto"
              />
              <p className="text-xs text-gray-400 mt-2">Format: .xlsx, .xls, .csv, atau .docx (Word / Google Docs)</p>
            </div>

            {importErrors.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 max-h-32 overflow-y-auto">
                <p className="text-sm font-semibold text-red-700 mb-1">Error ({importErrors.length}):</p>
                {importErrors.map((err, i) => (
                  <p key={i} className="text-xs text-red-600">{err}</p>
                ))}
              </div>
            )}

            {/* Progress saat import */}
            {importLoading && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                  <div>
                    <p className="text-sm font-semibold text-blue-800">Mengimport soal...</p>
                    <p className="text-xs text-blue-600">
                      {importProgress.current} dari {importProgress.total} soal
                      {importProgress.success > 0 && ` (${importProgress.success} berhasil)`}
                      {importProgress.failed > 0 && ` (${importProgress.failed} gagal)`}
                    </p>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-blue-200 rounded-full h-2.5">
                  <div
                    className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${importProgress.total > 0 ? (importProgress.current / importProgress.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            )}

            {/* Hasil import */}
            {!importLoading && importProgress.total > 0 && (
              <div className={`rounded-lg p-4 border ${importProgress.failed === 0 ? 'bg-emerald-50 border-emerald-200' : importProgress.success === 0 ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'}`}>
                <p className={`text-sm font-semibold ${importProgress.failed === 0 ? 'text-emerald-700' : importProgress.success === 0 ? 'text-red-700' : 'text-amber-700'}`}>
                  {importProgress.failed === 0
                    ? `✅ ${importProgress.success} soal berhasil diimport!`
                    : importProgress.success === 0
                      ? `❌ Semua ${importProgress.failed} soal gagal diimport`
                      : `⚠️ ${importProgress.success} berhasil, ${importProgress.failed} gagal`
                  }
                </p>
                {importProgress.failedItems.length > 0 && (
                  <div className="mt-2 max-h-24 overflow-y-auto space-y-1">
                    {importProgress.failedItems.map((item, i) => (
                      <p key={i} className="text-xs text-red-600">• Soal #{item.nomor}: {item.error}</p>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Preview sebelum import */}
            {!importLoading && importProgress.total === 0 && importPreview.length > 0 && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                <p className="text-sm font-semibold text-emerald-700 mb-2">
                  {importPreview.length} soal siap diimport
                </p>
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {importPreview.map((q, i) => (
                    <div key={i} className="text-xs bg-white rounded p-2 border border-emerald-100">
                      <span className="font-semibold">#{q.nomor_soal}</span> <span className="text-gray-500">[{q.tipe_soal}]</span> {q.pertanyaan?.substring(0, 60)}{q.pertanyaan?.length > 60 ? '...' : ''}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setImportOpen(false);
                  setImportFile(null);
                  setImportPreview([]);
                  setImportErrors([]);
                  setImportProgress({ current: 0, total: 0, success: 0, failed: 0, failedItems: [] });
                }}
              >
                {importProgress.total > 0 ? 'Tutup' : 'Batal'}
              </Button>
              {!importLoading && importProgress.total === 0 && (
                <Button
                  onClick={handleImportSubmit}
                  disabled={importPreview.length === 0 || importErrors.length > 0}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Import {importPreview.length > 0 && `(${importPreview.length} soal)`}
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={confirmDelete}
        title="Hapus Soal"
        description="Apakah Anda yakin ingin menghapus soal ini?"
      />
    </div>
  );

  function renderNumberButton(num) {
    const isActive = activeNumber === num;
    const draft = drafts[num];
    const isSaved = draft && !draft._isNew && draft.id && !draft._isDirty;
    const isDirty = draft && (draft._isDirty || (draft._isNew && draft.pertanyaan));

    return (
      <button
        key={num}
        type="button"
        onClick={() => handleNumberClick(num)}
        className={`w-10 h-10 rounded flex items-center justify-center font-semibold text-sm transition-all ${
          isActive
            ? 'bg-blue-600 text-white ring-2 ring-blue-400'
            : isSaved
              ? 'bg-green-500 text-white hover:bg-green-600'
              : isDirty
                ? 'bg-yellow-400 text-white hover:bg-yellow-500'
                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
        }`}
      >
        {num}
      </button>
    );
  }
}