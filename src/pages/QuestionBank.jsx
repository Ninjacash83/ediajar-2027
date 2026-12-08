import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Database, Sparkles, Loader2, Eye, Trash2, Image as ImageIcon, X, Download, FileDown } from 'lucide-react';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import { toast } from 'sonner';
import { exportQuestionToPDF, exportQuestionToWord } from '@/components/utils/questionExport';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { useSubjectLabel, formatSubjectLabel } from '@/hooks/useSubjectLabel';
import useJenjangOptions from '@/hooks/useJenjangOptions';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function QuestionBank() {
  const { canCreate, canEdit, canDelete } = usePageLock('question_bank');
  const { jenjangOptions, defaultJenjang } = useJenjangOptions();
  const { classWord } = useSchoolTerminology();

  const { validGuruId, shouldFilterByGuru } = useTeacherIdentity();
  const { isAdmin } = useSubjectLabel();
  const [showDialog, setShowDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [questionsWithImages, setQuestionsWithImages] = useState({});
  const [formData, setFormData] = useState({
    topik_materi: '',
    jenjang_pendidikan: defaultJenjang,
    fase: 'Fase D',
    mata_pelajaran_id: '',
    mata_pelajaran_nama: '',
    kelas_id: '',
    kelas_nama: '',
    semester: 'Ganjil',
    capaian_pembelajaran: '',
    tujuan_pembelajaran: '',
    level_kognitif: 'MOTS',
    jumlah_soal: 10,
    bentuk_soal: 'Pilihan Ganda',
    tingkat_kesulitan: 'Sedang',
    konteks_soal: 'Keseharian',
    bahasa_soal: 'Bahasa Indonesia',
    gunakan_gambar: false,
    jenis_gambar: 'Diagram',
    gambar_urls: [],
    deep_learning_mode: false,
    konten_lengkap: '',
    generated_by_ai: false
  });

  const queryClient = useQueryClient();

  const { data: questionListRaw = [], isLoading } = useQuery({
    queryKey: ['questions'],
    queryFn: () => base44.entities.QuestionBank.list('-created_date')
  });

  const questionList = shouldFilterByGuru
    ? questionListRaw.filter(r => r.guru_id === validGuruId)
    : questionListRaw;

  const { data: subjectsAll = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });
  const subjects = shouldFilterByGuru
    ? subjectsAll.filter(s => s.guru_pengampu_id === validGuruId)
    : subjectsAll;

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.QuestionBank.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      setShowDialog(false);
      resetForm();
      toast.success('Bank soal berhasil disimpan');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.QuestionBank.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      setDeleteDialog(false);
      setSelectedQuestion(null);
      toast.success('Bank soal berhasil dihapus');
    }
  });

  const resetForm = () => {
    setFormData({
      topik_materi: '',
      jenjang_pendidikan: defaultJenjang,
      fase: 'Fase D',
      mata_pelajaran_id: '',
      mata_pelajaran_nama: '',
      kelas_id: '',
      kelas_nama: '',
      semester: 'Ganjil',
      capaian_pembelajaran: '',
      tujuan_pembelajaran: '',
      level_kognitif: 'MOTS',
      jumlah_soal: 10,
      bentuk_soal: 'Pilihan Ganda',
      tingkat_kesulitan: 'Sedang',
      konteks_soal: 'Keseharian',
      bahasa_soal: 'Bahasa Indonesia',
      gunakan_gambar: false,
      jenis_gambar: 'Diagram',
      gambar_urls: [],
      deep_learning_mode: false,
      konten_lengkap: '',
      generated_by_ai: false
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar');
      return;
    }

    setUploadingImage(true);
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      setFormData(prev => ({
        ...prev,
        gambar_urls: [...(prev.gambar_urls || []), result.file_url]
      }));
      toast.success('Gambar berhasil diupload');
    } catch (error) {
      toast.error('Gagal upload gambar');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!formData.topik_materi || !formData.jenis_gambar) {
      toast.error('Mohon isi topik materi dan pilih jenis gambar');
      return;
    }

    setGeneratingImage(true);
    try {
      const prompt = `Buat ${formData.jenis_gambar} untuk soal pendidikan ${formData.mata_pelajaran_nama || 'umum'} dengan topik "${formData.topik_materi}". Gambar harus jelas, edukatif, dan sesuai untuk ${formData.jenjang_pendidikan}.`;
      
      const result = await base44.integrations.Core.GenerateImage({
        prompt: prompt
      });

      setFormData(prev => ({
        ...prev,
        gambar_urls: [...(prev.gambar_urls || []), result.url]
      }));
      toast.success('Gambar berhasil digenerate');
    } catch (error) {
      toast.error('Gagal generate gambar');
    } finally {
      setGeneratingImage(false);
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      gambar_urls: prev.gambar_urls.filter((_, i) => i !== index)
    }));
  };

  const handleSubjectChange = (subjectId) => {
    const subject = subjects.find(s => s.id === subjectId);
    setFormData({
      ...formData,
      mata_pelajaran_id: subjectId,
      mata_pelajaran_nama: subject?.nama_mapel || ''
    });
  };

  const handleClassChange = (classId) => {
    const cls = classes.find(c => c.id === classId);
    setFormData({
      ...formData,
      kelas_id: classId,
      kelas_nama: cls?.nama_kelas || '',
      fase: cls?.fase ? `Fase ${cls.fase}` : formData.fase
    });
  };

  const handleGenerateAI = async () => {
    if (!formData.topik_materi || !formData.mata_pelajaran_nama || !formData.kelas_nama) {
      toast.error(`Mohon isi Topik/Materi, Mata Pelajaran, dan ${classWord} terlebih dahulu`);
      return;
    }

    setGenerating(true);
    try {
      const deepLearningInst = formData.deep_learning_mode ? `
MODE DEEP LEARNING AKTIF:
- Soal berbasis masalah nyata dan kontekstual
- Mengandung HOTS (C4-C6: analisis, evaluasi, kreasi)
- Pertanyaan reflektif & metakognitif
- Aktivitas pemecahan masalah autentik
- Menghindari soal hafalan
` : '';

      const gambarInst = formData.gunakan_gambar ? `
SOAL BERGAMBAR (${formData.jenis_gambar}):
- Gambar harus integral dengan soal
- Siswa mengamati, menganalisis, menafsirkan gambar
- Soal meminta kesimpulan atau solusi dari visual
- Jika deep learning: gambar konteks nyata, bukan ilustrasi abstrak
` : '';

      const prompt = `Buatkan BANK SOAL LENGKAP dengan spesifikasi:

IDENTITAS:
- Jenjang: ${formData.jenjang_pendidikan}
- Fase: ${formData.fase}
- Mata Pelajaran: ${formData.mata_pelajaran_nama}
- Kelas: ${formData.kelas_nama}
- Semester: ${formData.semester}
- Topik/Materi: ${formData.topik_materi}

SPESIFIKASI SOAL:
- Capaian Pembelajaran: ${formData.capaian_pembelajaran || 'Sesuaikan dengan topik'}
- Tujuan Pembelajaran: ${formData.tujuan_pembelajaran || 'Sesuaikan dengan topik'}
- Level Kognitif: ${formData.level_kognitif} (LOTS=C1-C2, MOTS=C3, HOTS=C4-C6)
- Bentuk Soal: ${formData.bentuk_soal}
- Tingkat Kesulitan: ${formData.tingkat_kesulitan}
- Konteks: ${formData.konteks_soal}
- Bahasa: ${formData.bahasa_soal}
- Jumlah Soal: ${formData.jumlah_soal}
${deepLearningInst}
${gambarInst}

OUTPUT YANG HARUS DIBUAT:

1. KISI-KISI SOAL (tabel/daftar terstruktur):
   - Kompetensi Dasar
   - Indikator Soal
   - Level Kognitif (C1-C6)
   - Bentuk Soal
   - Nomor Soal

2. SOAL LENGKAP:
   ${formData.bentuk_soal === 'Pilihan Ganda' || formData.bentuk_soal === 'Pilihan Ganda Kompleks' ? `
   - Stem soal yang jelas
   - 4-5 opsi jawaban (A, B, C, D, E)
   - Distraktor yang logis dan masuk akal
   - ${formData.gunakan_gambar ? 'Referensi ke gambar (misal: "Perhatikan diagram di atas...")' : ''}
   ` : ''}
   ${formData.bentuk_soal === 'Uraian' ? `
   - Pertanyaan yang menggali pemahaman mendalam
   - Kriteria penilaian
   ` : ''}
   ${formData.bentuk_soal === 'Menjodohkan' ? `
   - Kolom A (pernyataan) dan Kolom B (pasangan)
   - Minimal 1 distraktor
   ` : ''}
   ${formData.bentuk_soal === 'Studi Kasus' ? `
   - Narasi kasus yang realistis
   - Pertanyaan analisis kasus
   ` : ''}

3. KUNCI JAWABAN:
   - Jawaban yang benar untuk setiap nomor
   ${formData.gunakan_gambar ? '- Penjelasan berbasis interpretasi gambar' : ''}

4. PEMBAHASAN:
   - Penjelasan langkah demi langkah
   - Alasan mengapa jawaban benar
   - Analisis pilihan yang salah (untuk PG)
   ${formData.gunakan_gambar ? '- Cara membaca/menganalisis gambar' : ''}
   - Alternatif jawaban (jika ada)

Format output dalam JSON.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            kisi_kisi: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  no: { type: "number" },
                  kompetensi_dasar: { type: "string" },
                  indikator: { type: "string" },
                  level_kognitif: { type: "string" },
                  bentuk_soal: { type: "string" }
                }
              }
            },
            soal_lengkap: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  nomor: { type: "number" },
                  pertanyaan: { type: "string" },
                  pilihan_a: { type: "string" },
                  pilihan_b: { type: "string" },
                  pilihan_c: { type: "string" },
                  pilihan_d: { type: "string" },
                  pilihan_e: { type: "string" }
                }
              }
            },
            kunci_jawaban: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  nomor: { type: "number" },
                  jawaban: { type: "string" },
                  alasan: { type: "string" }
                }
              }
            },
            pembahasan: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  nomor: { type: "number" },
                  uraian: { type: "string" }
                }
              }
            }
          },
          required: ["kisi_kisi", "soal_lengkap", "kunci_jawaban", "pembahasan"]
        }
      });

      setFormData(prev => ({
        ...prev,
        konten_lengkap: JSON.stringify(result),
        generated_by_ai: true
      }));
      
      toast.success('Bank soal berhasil digenerate dengan AI');
    } catch (error) {
      toast.error('Gagal generate bank soal');
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = () => {
    if (!formData.topik_materi || !formData.mata_pelajaran_nama || !formData.kelas_nama || !formData.konten_lengkap) {
      toast.error('Mohon isi semua field yang wajib dan generate soal terlebih dahulu');
      return;
    }
    let guruIdToSave = validGuruId;
    if (!guruIdToSave) {
      try {
        const s = localStorage.getItem('app_identity');
        const identity = s ? JSON.parse(s) : null;
        if (identity?.type === 'Guru' && identity?.id && identity.id !== 'admin_backdoor') guruIdToSave = identity.id;
      } catch {}
    }
    if (!guruIdToSave) {
      toast.error('Tidak dapat menyimpan: identitas guru tidak ditemukan. Silakan login ulang.');
      return;
    }
    createMutation.mutate({ ...formData, guru_id: guruIdToSave });
  };

  const columns = [
    { header: 'Topik/Materi', accessor: 'topik_materi' },
    { header: 'Mata Pelajaran', accessor: 'mata_pelajaran_nama' },
    { header: classWord, accessor: 'kelas_nama' },
    { header: 'Bentuk', accessor: 'bentuk_soal' },
    { header: 'Level', accessor: 'level_kognitif' },
    { 
      header: 'Mode', 
      accessor: (row) => row.deep_learning_mode ? '🧠 DL' : '📚'
    },
    { 
      header: 'Gambar', 
      accessor: (row) => row.gunakan_gambar ? '🖼️' : '-'
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Bank Soal Kurikulum Merdeka"
        description="Buat bank soal lengkap dengan kisi-kisi, soal, kunci, dan pembahasan"
        actions={
          canCreate && (
            <Button onClick={() => setShowDialog(true)}>
              <Database className="w-4 h-4 mr-2" />
              Buat Bank Soal
            </Button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={questionList}
        isLoading={isLoading}
        emptyMessage="Belum ada bank soal"
        actions={(row) => (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedQuestion(row);
                setShowViewDialog(true);
              }}
            >
              <Eye className="w-4 h-4" />
            </Button>
            {canDelete && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  setSelectedQuestion(row);
                  setDeleteDialog(true);
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        )}
      />

      {/* Create Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Buat Bank Soal Baru</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Identitas */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Topik/Materi *</Label>
                <Input
                  value={formData.topik_materi}
                  onChange={(e) => setFormData({ ...formData, topik_materi: e.target.value })}
                  placeholder="Contoh: Sistem Pernapasan Manusia"
                />
              </div>
              <div>
                <Label>Jenjang Pendidikan *</Label>
                <Select value={formData.jenjang_pendidikan} onValueChange={(value) => setFormData({ ...formData, jenjang_pendidikan: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {jenjangOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Fase *</Label>
                <Select value={formData.fase} onValueChange={(value) => setFormData({ ...formData, fase: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Fase A">Fase A (Kelas 1-2)</SelectItem>
                    <SelectItem value="Fase B">Fase B (Kelas 3-4)</SelectItem>
                    <SelectItem value="Fase C">Fase C (Kelas 5-6)</SelectItem>
                    <SelectItem value="Fase D">Fase D (Kelas 7-9)</SelectItem>
                    <SelectItem value="Fase E">Fase E (Kelas 10)</SelectItem>
                    <SelectItem value="Fase F">Fase F (Kelas 11-12)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Mata Pelajaran *</Label>
                <Select value={formData.mata_pelajaran_id} onValueChange={handleSubjectChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Mapel" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map(subject => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {formatSubjectLabel(subject, teachers, isAdmin)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{classWord} *</Label>
                <Select value={formData.kelas_id} onValueChange={handleClassChange}>
                  <SelectTrigger>
                    <SelectValue placeholder={`Pilih ${classWord}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map(cls => (
                      <SelectItem key={cls.id} value={cls.id}>
                        {cls.nama_kelas}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Semester</Label>
                <Select value={formData.semester} onValueChange={(value) => setFormData({ ...formData, semester: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ganjil">Ganjil</SelectItem>
                    <SelectItem value="Genap">Genap</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Bahasa Soal</Label>
                <Input
                  value={formData.bahasa_soal}
                  onChange={(e) => setFormData({ ...formData, bahasa_soal: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Capaian Pembelajaran (CP)</Label>
                <Textarea
                  value={formData.capaian_pembelajaran}
                  onChange={(e) => setFormData({ ...formData, capaian_pembelajaran: e.target.value })}
                  rows={2}
                  placeholder="Opsional - AI akan menyesuaikan jika kosong"
                />
              </div>
              <div>
                <Label>Tujuan Pembelajaran (TP)</Label>
                <Textarea
                  value={formData.tujuan_pembelajaran}
                  onChange={(e) => setFormData({ ...formData, tujuan_pembelajaran: e.target.value })}
                  rows={2}
                  placeholder="Opsional - AI akan menyesuaikan jika kosong"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label>Level Kognitif</Label>
                <Select value={formData.level_kognitif} onValueChange={(value) => setFormData({ ...formData, level_kognitif: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOTS">LOTS (C1-C2)</SelectItem>
                    <SelectItem value="MOTS">MOTS (C3)</SelectItem>
                    <SelectItem value="HOTS">HOTS (C4-C6)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Jumlah Soal</Label>
                <Input
                  type="number"
                  value={formData.jumlah_soal}
                  onChange={(e) => setFormData({ ...formData, jumlah_soal: parseInt(e.target.value) || 10 })}
                />
              </div>
              <div>
                <Label>Bentuk Soal</Label>
                <Select value={formData.bentuk_soal} onValueChange={(value) => setFormData({ ...formData, bentuk_soal: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pilihan Ganda">Pilihan Ganda</SelectItem>
                    <SelectItem value="Pilihan Ganda Kompleks">PG Kompleks</SelectItem>
                    <SelectItem value="Isian Singkat">Isian Singkat</SelectItem>
                    <SelectItem value="Benar-Salah">Benar-Salah</SelectItem>
                    <SelectItem value="Menjodohkan">Menjodohkan</SelectItem>
                    <SelectItem value="Uraian">Uraian</SelectItem>
                    <SelectItem value="Studi Kasus">Studi Kasus</SelectItem>
                    <SelectItem value="Soal Bergambar">Soal Bergambar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tingkat Kesulitan</Label>
                <Select value={formData.tingkat_kesulitan} onValueChange={(value) => setFormData({ ...formData, tingkat_kesulitan: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mudah">Mudah</SelectItem>
                    <SelectItem value="Sedang">Sedang</SelectItem>
                    <SelectItem value="Sulit">Sulit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Konteks Soal</Label>
              <Select value={formData.konteks_soal} onValueChange={(value) => setFormData({ ...formData, konteks_soal: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Keseharian">Keseharian</SelectItem>
                  <SelectItem value="Literasi">Literasi</SelectItem>
                  <SelectItem value="Numerasi">Numerasi</SelectItem>
                  <SelectItem value="Projek">Projek</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Toggles */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                <div>
                  <Label className="text-base font-semibold">Gunakan Soal Bergambar</Label>
                  <p className="text-sm text-gray-600">Soal dengan gambar diagram, grafik, ilustrasi, atau visual lainnya</p>
                </div>
                <Switch
                  checked={formData.gunakan_gambar}
                  onCheckedChange={(checked) => setFormData({ ...formData, gunakan_gambar: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <Label className="text-base font-semibold">Mode Deep Learning</Label>
                  <p className="text-sm text-gray-600">Soal berbasis masalah nyata, HOTS, dan penilaian autentik</p>
                </div>
                <Switch
                  checked={formData.deep_learning_mode}
                  onCheckedChange={(checked) => setFormData({ ...formData, deep_learning_mode: checked })}
                />
              </div>
            </div>

            {/* Gambar Section */}
            {formData.gunakan_gambar && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Sumber Gambar</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Label>Jenis Gambar</Label>
                    <Select value={formData.jenis_gambar} onValueChange={(value) => setFormData({ ...formData, jenis_gambar: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Diagram">Diagram</SelectItem>
                        <SelectItem value="Grafik/Tabel">Grafik/Tabel Visual</SelectItem>
                        <SelectItem value="Ilustrasi Situasi">Ilustrasi Situasi Nyata</SelectItem>
                        <SelectItem value="Peta/Denah">Peta/Denah</SelectItem>
                        <SelectItem value="Gambar Eksperimen/Proses">Gambar Eksperimen/Proses</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('image-upload-question').click()}
                      disabled={uploadingImage}
                      className="flex-1"
                    >
                      {uploadingImage ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <ImageIcon className="w-4 h-4 mr-2" />
                          Upload Gambar
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleGenerateImage}
                      disabled={generatingImage}
                      className="flex-1"
                    >
                      {generatingImage ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 mr-2" />
                          Generate Gambar AI
                        </>
                      )}
                    </Button>
                    <Input
                      id="image-upload-question"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>
                  <UploadSizeHint guide="question_image" className="mt-2" />

                  {formData.gambar_urls && formData.gambar_urls.length > 0 && (
                    <div className="grid grid-cols-4 gap-3">
                      {formData.gambar_urls.map((url, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={url}
                            alt={`Gambar ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg border"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Generate Button */}
            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                onClick={handleGenerateAI}
                disabled={generating}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Bank Soal Lengkap
                  </>
                )}
              </Button>
            </div>

            {/* Preview Generated Content */}
            {formData.generated_by_ai && (() => {
              let konten = {};
              try {
                konten = JSON.parse(formData.konten_lengkap || '{}');
              } catch {
                konten = {};
              }
              return (
                <Card className="bg-green-50">
                  <CardHeader>
                    <CardTitle className="text-sm text-green-800">✓ Bank Soal Berhasil Digenerate</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <p>✓ Kisi-kisi Soal: {konten.kisi_kisi ? 'Tersedia' : 'Tidak tersedia'}</p>
                    <p>✓ Soal Lengkap: {konten.soal_lengkap ? 'Tersedia' : 'Tidak tersedia'}</p>
                    <p>✓ Kunci Jawaban: {konten.kunci_jawaban ? 'Tersedia' : 'Tidak tersedia'}</p>
                    <p>✓ Pembahasan: {konten.pembahasan ? 'Tersedia' : 'Tidak tersedia'}</p>
                  </CardContent>
                </Card>
              );
            })()}

            <div className="flex gap-2 justify-end pt-4 border-t">
              <Button variant="outline" onClick={() => setShowDialog(false)}>
                Batal
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.generated_by_ai}>
                Simpan Bank Soal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{selectedQuestion?.topik_materi}</span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => exportQuestionToPDF(selectedQuestion)}
                >
                  <Download className="w-4 h-4 mr-2" />
                  PDF
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => exportQuestionToWord(selectedQuestion)}
                >
                  <FileDown className="w-4 h-4 mr-2" />
                  Word
                </Button>
              </div>
            </DialogTitle>
          </DialogHeader>
          {selectedQuestion && (() => {
            let konten = {};
            try {
              konten = JSON.parse(selectedQuestion.konten_lengkap || '{}');
            } catch {
              konten = {};
            }
            
            return (
              <div className="space-y-6">
                {/* Identitas */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Identitas Bank Soal</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-3 text-sm">
                    <div><span className="font-semibold">Jenjang:</span> {selectedQuestion.jenjang_pendidikan}</div>
                    <div><span className="font-semibold">Fase:</span> {selectedQuestion.fase}</div>
                    <div><span className="font-semibold">Mata Pelajaran:</span> {selectedQuestion.mata_pelajaran_nama}</div>
                    <div><span className="font-semibold">{classWord}:</span> {selectedQuestion.kelas_nama}</div>
                    <div><span className="font-semibold">Semester:</span> {selectedQuestion.semester}</div>
                    <div><span className="font-semibold">Bentuk Soal:</span> {selectedQuestion.bentuk_soal}</div>
                    <div><span className="font-semibold">Level Kognitif:</span> {selectedQuestion.level_kognitif}</div>
                    <div><span className="font-semibold">Tingkat Kesulitan:</span> {selectedQuestion.tingkat_kesulitan}</div>
                    <div><span className="font-semibold">Konteks:</span> {selectedQuestion.konteks_soal}</div>
                    <div><span className="font-semibold">Jumlah Soal:</span> {selectedQuestion.jumlah_soal}</div>
                  </CardContent>
                </Card>

                {/* Gambar */}
                {selectedQuestion.gambar_urls && selectedQuestion.gambar_urls.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-base mb-2">Gambar Pendukung</h3>
                    <div className="grid grid-cols-3 gap-3">
                      {selectedQuestion.gambar_urls.map((url, index) => (
                        <img
                          key={index}
                          src={url}
                          alt={`Gambar ${index + 1}`}
                          className="w-full h-48 object-cover rounded-lg border"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Kisi-kisi */}
                 {konten.kisi_kisi && Array.isArray(konten.kisi_kisi) && konten.kisi_kisi.length > 0 && (
                   <div>
                     <h3 className="font-semibold text-base mb-3">Kisi-Kisi Soal</h3>
                     <div className="overflow-x-auto bg-white rounded-lg border">
                       <table className="w-full text-sm">
                         <thead className="bg-gray-100">
                           <tr>
                             <th className="px-3 py-2 text-left border-r w-12">No</th>
                             <th className="px-3 py-2 text-left border-r">Kompetensi Dasar</th>
                             <th className="px-3 py-2 text-left border-r">Indikator</th>
                             <th className="px-3 py-2 text-left border-r">Level Kognitif</th>
                             <th className="px-3 py-2 text-left">Bentuk Soal</th>
                           </tr>
                         </thead>
                         <tbody>
                           {konten.kisi_kisi.map((item, idx) => (
                             <tr key={idx} className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                               <td className="px-3 py-2 border-r">{item.no}</td>
                               <td className="px-3 py-2 border-r">{item.kompetensi_dasar}</td>
                               <td className="px-3 py-2 border-r">{item.indikator}</td>
                               <td className="px-3 py-2 border-r">{item.level_kognitif}</td>
                               <td className="px-3 py-2">{item.bentuk_soal}</td>
                             </tr>
                           ))}
                         </tbody>
                       </table>
                     </div>
                   </div>
                 )}

                 {/* Soal */}
                 {konten.soal_lengkap && Array.isArray(konten.soal_lengkap) && konten.soal_lengkap.length > 0 && (
                   <div>
                     <h3 className="font-semibold text-base mb-3">Soal Lengkap</h3>
                     <div className="space-y-4">
                       {konten.soal_lengkap.map((soal, idx) => (
                         <Card key={idx} className="bg-blue-50 border-blue-200">
                           <CardContent className="p-4">
                             <p className="font-semibold text-sm mb-2">Soal {soal.nomor}</p>
                             <p className="text-sm text-gray-800 mb-3 whitespace-pre-wrap">{soal.pertanyaan}</p>
                             {(soal.pilihan_a || soal.pilihan_b) && (
                               <div className="space-y-1 text-sm">
                                 {soal.pilihan_a && <p><span className="font-medium">A.</span> {soal.pilihan_a}</p>}
                                 {soal.pilihan_b && <p><span className="font-medium">B.</span> {soal.pilihan_b}</p>}
                                 {soal.pilihan_c && <p><span className="font-medium">C.</span> {soal.pilihan_c}</p>}
                                 {soal.pilihan_d && <p><span className="font-medium">D.</span> {soal.pilihan_d}</p>}
                                 {soal.pilihan_e && <p><span className="font-medium">E.</span> {soal.pilihan_e}</p>}
                               </div>
                             )}
                           </CardContent>
                         </Card>
                       ))}
                     </div>
                   </div>
                 )}

                 {/* Kunci */}
                 {konten.kunci_jawaban && Array.isArray(konten.kunci_jawaban) && konten.kunci_jawaban.length > 0 && (
                   <div>
                     <h3 className="font-semibold text-base mb-2">Kunci Jawaban</h3>
                     <div className="bg-green-50 rounded-lg border border-green-200 overflow-hidden">
                       <table className="w-full text-sm">
                         <thead className="bg-green-100">
                           <tr>
                             <th className="px-3 py-2 text-left border-r w-16">No</th>
                             <th className="px-3 py-2 text-left border-r w-24">Jawaban</th>
                             <th className="px-3 py-2 text-left">Alasan</th>
                           </tr>
                         </thead>
                         <tbody>
                           {konten.kunci_jawaban.map((item, idx) => (
                             <tr key={idx} className={idx % 2 === 0 ? 'bg-green-50' : 'bg-white'}>
                               <td className="px-3 py-2 border-r">{item.nomor}</td>
                               <td className="px-3 py-2 border-r font-bold text-green-700">{item.jawaban}</td>
                               <td className="px-3 py-2">{item.alasan}</td>
                             </tr>
                           ))}
                         </tbody>
                       </table>
                     </div>
                   </div>
                 )}

                 {/* Pembahasan */}
                 {konten.pembahasan && Array.isArray(konten.pembahasan) && konten.pembahasan.length > 0 && (
                   <div>
                     <h3 className="font-semibold text-base mb-2">Pembahasan</h3>
                     <div className="space-y-3">
                       {konten.pembahasan.map((item, idx) => (
                         <div key={idx} className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                           <p className="font-semibold text-sm text-amber-800 mb-1">Soal {item.nomor}</p>
                           <p className="text-sm text-gray-700 whitespace-pre-wrap">{item.uraian}</p>
                         </div>
                       ))}
                     </div>
                   </div>
                 )}
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Bank Soal</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus bank soal "{selectedQuestion?.topik_materi}"?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(selectedQuestion.id)}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}