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
import { HelpCircle, Sparkles, Loader2, Eye, Trash2, Image as ImageIcon, X, Download, FileDown, Share2, Copy, Play } from 'lucide-react';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';
import { exportQuizToPDF, exportQuizToWord } from '@/components/utils/quizExport';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { useSubjectLabel, formatSubjectLabel } from '@/hooks/useSubjectLabel';
import useJenjangOptions from '@/hooks/useJenjangOptions';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function InteractiveQuiz() {
  const { canCreate, canEdit, canDelete } = usePageLock('interactive_quiz');
  const { jenjangOptions, defaultJenjang } = useJenjangOptions();
  const { classWord } = useSchoolTerminology();

  const { validGuruId, shouldFilterByGuru } = useTeacherIdentity();
  const { isAdmin } = useSubjectLabel();
  const [showDialog, setShowDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [generatingImage, setGeneratingImage] = useState(false);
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
    jenis_kuis: 'Kuis Formatif',
    jumlah_pertanyaan: 10,
    bentuk_soal: 'Pilihan Ganda',
    level_kognitif: 'MOTS',
    tingkat_kesulitan: 'Sedang',
    konteks_soal: 'Keseharian',
    deep_learning_mode: false,
    gunakan_gambar: false,
    gambar_urls: [],
    enable_timer: false,
    durasi_menit: 15,
    enable_acak_soal: false,
    enable_acak_jawaban: false,
    konten_lengkap: '',
    generated_by_ai: false
  });

  const queryClient = useQueryClient();

  const { data: quizListRaw = [], isLoading } = useQuery({
    queryKey: ['quiz'],
    queryFn: () => base44.entities.InteractiveQuiz.list('-created_date')
  });

  const quizList = shouldFilterByGuru
    ? quizListRaw.filter(r => r.guru_id === validGuruId)
    : quizListRaw;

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
    mutationFn: (data) => base44.entities.InteractiveQuiz.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quiz'] });
      setShowDialog(false);
      resetForm();
      toast.success('Kuis interaktif berhasil disimpan');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.InteractiveQuiz.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quiz'] });
      setDeleteDialog(false);
      setSelectedQuiz(null);
      toast.success('Kuis berhasil dihapus');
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
      jenis_kuis: 'Kuis Formatif',
      jumlah_pertanyaan: 10,
      bentuk_soal: 'Pilihan Ganda',
      level_kognitif: 'MOTS',
      tingkat_kesulitan: 'Sedang',
      konteks_soal: 'Keseharian',
      deep_learning_mode: false,
      gunakan_gambar: false,
      gambar_urls: [],
      enable_timer: false,
      durasi_menit: 15,
      enable_acak_soal: false,
      enable_acak_jawaban: false,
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
    if (!formData.topik_materi) {
      toast.error('Mohon isi topik materi terlebih dahulu');
      return;
    }

    setGeneratingImage(true);
    try {
      const prompt = `Buat ilustrasi edukatif untuk kuis ${formData.mata_pelajaran_nama || 'umum'} dengan topik "${formData.topik_materi}". Gambar harus jelas, menarik untuk ${formData.jenjang_pendidikan}, dan cocok untuk soal kuis interaktif.`;
      
      const result = await base44.integrations.Core.GenerateImage({ prompt });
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
- HOTS: analisis, evaluasi, refleksi
- Menghindari hafalan
- Pertanyaan pemantik dan reflektif
- Feedback bermakna yang edukatif
` : '';

      const gambarInst = formData.gunakan_gambar ? `
SOAL BERGAMBAR:
- Soal berbasis analisis visual
- Interpretasi gambar/grafik/diagram
- Literasi visual dan numerasi
` : '';

      const prompt = `Buatkan KUIS INTERAKTIF LENGKAP SIAP PAKAI dengan format profesional:

IDENTITAS:
- Jenjang: ${formData.jenjang_pendidikan}
- Fase: ${formData.fase}
- Mata Pelajaran: ${formData.mata_pelajaran_nama}
- Kelas: ${formData.kelas_nama}
- Topik: ${formData.topik_materi}
- Jenis Kuis: ${formData.jenis_kuis}

SPESIFIKASI:
- Capaian Pembelajaran: ${formData.capaian_pembelajaran || 'Sesuaikan dengan topik'}
- Tujuan Pembelajaran: ${formData.tujuan_pembelajaran || 'Sesuaikan dengan topik'}
- Bentuk Soal: ${formData.bentuk_soal}
- Level Kognitif: ${formData.level_kognitif}
- Tingkat Kesulitan: ${formData.tingkat_kesulitan}
- Konteks: ${formData.konteks_soal}
- Jumlah Pertanyaan: ${formData.jumlah_pertanyaan}
${deepLearningInst}
${gambarInst}

PENTING - FORMAT OUTPUT HARUS TERSTRUKTUR DAN PROFESIONAL:

1. INFORMASI KUIS (judul_kuis):
   - Buat judul kuis yang menarik dan spesifik
   - Hindari judul generic, sesuaikan dengan topik materi

2. TUJUAN DAN PETUNJUK (tujuan_kuis):
   - Tujuan pembelajaran yang jelas
   - Petunjuk pengerjaan yang lengkap dan mudah dipahami

3. SOAL TERSTRUKTUR (soal_array):
   Buat array JSON dengan ${formData.jumlah_pertanyaan} objek soal, format:
   [
     {
       "nomor": 1,
       "pertanyaan": "Teks pertanyaan yang jelas dan spesifik",
       ${formData.bentuk_soal === 'Pilihan Ganda' ? `"pilihan": {
         "A": "Opsi A yang relevan",
         "B": "Opsi B yang relevan",
         "C": "Opsi C yang relevan",
         "D": "Opsi D yang relevan"
       },` : ''}
       ${formData.bentuk_soal === 'Benar-Salah' ? `"pilihan": {
         "A": "Benar",
         "B": "Salah"
       },` : ''}
       "jawaban_benar": "A",
       "pembahasan": "Penjelasan lengkap mengapa jawaban benar",
       "feedback_benar": "✓ Sempurna! [penjelasan singkat positif]",
       "feedback_salah": "✗ Belum tepat. [penjelasan dan arahan ke jawaban benar]",
       "poin": 10
     }
   ]

   KRITERIA SOAL BERKUALITAS:
   - Pertanyaan jelas, tidak ambigu, dan langsung pada inti materi
   - ${formData.bentuk_soal === 'Pilihan Ganda' ? 'Distraktor (jawaban salah) masuk akal dan logis, bukan asal-asalan' : ''}
   - Pembahasan mencakup alasan jawaban benar DAN mengapa opsi lain salah
   - Feedback konstruktif dan edukatif, bukan hanya "benar" atau "salah"
   - Setiap soal mandiri (tidak bergantung pada soal sebelumnya)
   ${formData.deep_learning_mode ? '- Soal berbasis kasus nyata, analisis, dan aplikasi konsep' : ''}
   ${formData.gunakan_gambar ? '- Soal melibatkan interpretasi visual/diagram' : ''}

4. PEDOMAN PENILAIAN (pedoman_penilaian):
   - Total poin maksimal
   - Kriteria nilai (A, B, C, D dengan rentang poin)
   - Standar ketuntasan minimal

Pastikan output JSON valid dan siap pakai untuk implementasi langsung!`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            judul_kuis: { type: "string" },
            tujuan_kuis: { type: "string" },
            soal_array: {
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
                  jawaban_benar: { type: "string" },
                  pembahasan: { type: "string" },
                  feedback_benar: { type: "string" },
                  feedback_salah: { type: "string" },
                  poin: { type: "number" }
                }
              }
            },
            pedoman_penilaian: { type: "string" }
          },
          required: ["judul_kuis", "tujuan_kuis", "soal_array", "pedoman_penilaian"]
        }
      });

      // Normalisasi pilihan dari flat fields ke object
      if (result.soal_array) {
        result.soal_array = result.soal_array.map(soal => {
          const pilihan = {};
          if (soal.pilihan_a) pilihan['A'] = soal.pilihan_a;
          if (soal.pilihan_b) pilihan['B'] = soal.pilihan_b;
          if (soal.pilihan_c) pilihan['C'] = soal.pilihan_c;
          if (soal.pilihan_d) pilihan['D'] = soal.pilihan_d;
          return { ...soal, pilihan: Object.keys(pilihan).length > 0 ? pilihan : soal.pilihan };
        });
      }

      setFormData(prev => ({
        ...prev,
        konten_lengkap: JSON.stringify(result),
        generated_by_ai: true
      }));
      
      toast.success('Kuis berhasil digenerate dengan AI');
    } catch (error) {
      toast.error('Gagal generate kuis: ' + (error?.message || String(error)));
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = () => {
    if (!formData.topik_materi || !formData.mata_pelajaran_nama || !formData.kelas_nama || !formData.konten_lengkap) {
      toast.error('Mohon isi semua field yang wajib dan generate kuis terlebih dahulu');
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

  const generateQuizLink = (quiz) => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/quiz/${quiz.id}`;
  };

  const copyQuizLink = (quiz) => {
    const link = generateQuizLink(quiz);
    navigator.clipboard.writeText(link);
    toast.success('Link kuis berhasil disalin');
  };

  const columns = [
    { header: 'Topik/Materi', accessor: 'topik_materi' },
    { header: 'Mata Pelajaran', accessor: 'mata_pelajaran_nama' },
    { header: classWord, accessor: 'kelas_nama' },
    { header: 'Jenis', accessor: 'jenis_kuis' },
    { header: 'Bentuk', accessor: 'bentuk_soal' },
    { 
      header: 'Mode', 
      accessor: (row) => {
        const modes = [];
        if (row.deep_learning_mode) modes.push('🧠');
        if (row.gunakan_gambar) modes.push('🖼️');
        if (row.enable_timer) modes.push('⏱️');
        return modes.length > 0 ? modes.join(' ') : '-';
      }
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Kuis Interaktif & Gamifikasi"
        description="Buat kuis interaktif dengan timer, skor otomatis, dan feedback langsung"
        actions={
          canCreate && (
            <Button onClick={() => setShowDialog(true)}>
              <HelpCircle className="w-4 h-4 mr-2" />
              Buat Kuis Baru
            </Button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={quizList}
        isLoading={isLoading}
        emptyMessage="Belum ada kuis"
        actions={(row) => (
          <div className="flex gap-2">
            <Link to={`${createPageUrl('PlayQuiz')}?id=${row.id}`}>
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-white"
                title="Mainkan kuis"
              >
                <Play className="w-4 h-4 mr-1" />
                Mainkan
              </Button>
            </Link>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedQuiz(row);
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
                  setSelectedQuiz(row);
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
            <DialogTitle>Buat Kuis Interaktif Baru</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Identitas */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Topik/Materi *</Label>
                <Input
                  value={formData.topik_materi}
                  onChange={(e) => setFormData({ ...formData, topik_materi: e.target.value })}
                  placeholder="Contoh: Sistem Tata Surya"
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
                    <SelectItem value="Fase A">Fase A</SelectItem>
                    <SelectItem value="Fase B">Fase B</SelectItem>
                    <SelectItem value="Fase C">Fase C</SelectItem>
                    <SelectItem value="Fase D">Fase D</SelectItem>
                    <SelectItem value="Fase E">Fase E</SelectItem>
                    <SelectItem value="Fase F">Fase F</SelectItem>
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
                <Label>Jenis Kuis</Label>
                <Select value={formData.jenis_kuis} onValueChange={(value) => setFormData({ ...formData, jenis_kuis: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Kuis Diagnostik">Kuis Diagnostik</SelectItem>
                    <SelectItem value="Kuis Formatif">Kuis Formatif</SelectItem>
                    <SelectItem value="Kuis Refleksi">Kuis Refleksi</SelectItem>
                    <SelectItem value="Kuis Pengayaan">Kuis Pengayaan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Capaian Pembelajaran (CP)</Label>
                <Textarea
                  value={formData.capaian_pembelajaran}
                  onChange={(e) => setFormData({ ...formData, capaian_pembelajaran: e.target.value })}
                  rows={2}
                  placeholder="Opsional"
                />
              </div>
              <div>
                <Label>Tujuan Pembelajaran (TP)</Label>
                <Textarea
                  value={formData.tujuan_pembelajaran}
                  onChange={(e) => setFormData({ ...formData, tujuan_pembelajaran: e.target.value })}
                  rows={2}
                  placeholder="Opsional"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label>Jumlah Pertanyaan</Label>
                <Input
                  type="number"
                  value={formData.jumlah_pertanyaan}
                  onChange={(e) => setFormData({ ...formData, jumlah_pertanyaan: parseInt(e.target.value) || 10 })}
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
                    <SelectItem value="Benar-Salah">Benar-Salah</SelectItem>
                    <SelectItem value="Isian Singkat">Isian Singkat</SelectItem>
                    <SelectItem value="Uraian Singkat">Uraian Singkat</SelectItem>
                    <SelectItem value="Menjodohkan">Menjodohkan</SelectItem>
                    <SelectItem value="Soal Bergambar">Soal Bergambar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Level Kognitif</Label>
                <Select value={formData.level_kognitif} onValueChange={(value) => setFormData({ ...formData, level_kognitif: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOTS">LOTS</SelectItem>
                    <SelectItem value="MOTS">MOTS</SelectItem>
                    <SelectItem value="HOTS">HOTS</SelectItem>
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
                </SelectContent>
              </Select>
            </div>

            {/* Toggles */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <Label className="text-base font-semibold">Mode Deep Learning</Label>
                  <p className="text-sm text-gray-600">Soal kontekstual, HOTS, dan feedback bermakna</p>
                </div>
                <Switch
                  checked={formData.deep_learning_mode}
                  onCheckedChange={(checked) => setFormData({ ...formData, deep_learning_mode: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                <div>
                  <Label className="text-base font-semibold">Gunakan Soal Bergambar</Label>
                  <p className="text-sm text-gray-600">Soal dengan analisis visual</p>
                </div>
                <Switch
                  checked={formData.gunakan_gambar}
                  onCheckedChange={(checked) => setFormData({ ...formData, gunakan_gambar: checked })}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <Label className="text-sm">Timer</Label>
                  <Switch
                    checked={formData.enable_timer}
                    onCheckedChange={(checked) => setFormData({ ...formData, enable_timer: checked })}
                  />
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <Label className="text-sm">Acak Soal</Label>
                  <Switch
                    checked={formData.enable_acak_soal}
                    onCheckedChange={(checked) => setFormData({ ...formData, enable_acak_soal: checked })}
                  />
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <Label className="text-sm">Acak Jawaban</Label>
                  <Switch
                    checked={formData.enable_acak_jawaban}
                    onCheckedChange={(checked) => setFormData({ ...formData, enable_acak_jawaban: checked })}
                  />
                </div>
              </div>

              {formData.enable_timer && (
                <div className="w-48">
                  <Label>Durasi (menit)</Label>
                  <Input
                    type="number"
                    value={formData.durasi_menit}
                    onChange={(e) => setFormData({ ...formData, durasi_menit: parseInt(e.target.value) || 15 })}
                  />
                </div>
              )}
            </div>

            {/* Gambar Section */}
            {formData.gunakan_gambar && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Gambar untuk Kuis</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('quiz-image-upload').click()}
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
                          Generate AI
                        </>
                      )}
                    </Button>
                    <Input
                      id="quiz-image-upload"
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
                    Generate Kuis Interaktif
                  </>
                )}
              </Button>
            </div>

            {/* Preview */}
            {formData.generated_by_ai && (() => {
              let konten = {};
              try {
                konten = JSON.parse(formData.konten_lengkap || '{}');
              } catch {
                konten = {};
              }
              return (
                <Card className="bg-green-50 border-green-200">
                  <CardHeader>
                    <CardTitle className="text-base text-green-800 flex items-center gap-2">
                      <span className="text-2xl">✓</span>
                      Kuis Berhasil Digenerate - Siap Pakai!
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-green-600">✓</span>
                        <span>Judul Kuis: <strong>{konten.judul_kuis ? '✓' : '✗'}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-green-600">✓</span>
                        <span>Tujuan & Petunjuk: <strong>{konten.tujuan_kuis ? '✓' : '✗'}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-green-600">✓</span>
                        <span>Soal Terstruktur: <strong>{konten.soal_array?.length || 0} soal</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-green-600">✓</span>
                        <span>Pedoman Penilaian: <strong>{konten.pedoman_penilaian ? '✓' : '✗'}</strong></span>
                      </div>
                    </div>
                    {konten.soal_array && konten.soal_array.length > 0 && (
                      <div className="bg-white/50 p-3 rounded-lg">
                        <p className="text-xs font-semibold text-green-800 mb-2">Preview Soal #1:</p>
                        <p className="text-sm text-gray-700">{konten.soal_array[0]?.pertanyaan?.substring(0, 120)}...</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })()}

            <div className="flex gap-2 justify-end pt-4 border-t">
              <Button variant="outline" onClick={() => setShowDialog(false)}>
                Batal
              </Button>
              <Button onClick={handleSubmit} disabled={!formData.generated_by_ai}>
                Simpan Kuis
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
              <span>{selectedQuiz?.topik_materi}</span>
              <div className="flex gap-2">
                <Link to={`${createPageUrl('PlayQuiz')}?id=${selectedQuiz?.id}`}>
                  <Button
                    size="sm"
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Mainkan Kuis
                  </Button>
                </Link>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => exportQuizToPDF(selectedQuiz)}
                >
                  <Download className="w-4 h-4 mr-2" />
                  PDF
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => exportQuizToWord(selectedQuiz)}
                >
                  <FileDown className="w-4 h-4 mr-2" />
                  Word
                </Button>
              </div>
            </DialogTitle>
          </DialogHeader>
          {selectedQuiz && (() => {
            let konten = {};
            try {
              konten = JSON.parse(selectedQuiz.konten_lengkap || '{}');
            } catch {
              konten = {};
            }
            
            return (
              <div className="space-y-6">
                {/* Header Kuis */}
                {konten.judul_kuis && (
                  <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-lg">
                    <h2 className="text-2xl font-bold mb-2">{konten.judul_kuis}</h2>
                    <div className="flex flex-wrap gap-3 text-sm">
                      <span className="bg-white/20 px-3 py-1 rounded">📚 {selectedQuiz.mata_pelajaran_nama}</span>
                      <span className="bg-white/20 px-3 py-1 rounded">🎓 {selectedQuiz.kelas_nama}</span>
                      <span className="bg-white/20 px-3 py-1 rounded">📝 {selectedQuiz.jumlah_pertanyaan} Soal</span>
                      {selectedQuiz.enable_timer && (
                        <span className="bg-white/20 px-3 py-1 rounded">⏱️ {selectedQuiz.durasi_menit} Menit</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Tujuan & Petunjuk */}
                {konten.tujuan_kuis && (
                  <Card className="border-blue-200 bg-blue-50">
                    <CardHeader>
                      <CardTitle className="text-base text-blue-800">🎯 Tujuan & Petunjuk</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm whitespace-pre-wrap text-gray-700">
                      {konten.tujuan_kuis}
                    </CardContent>
                  </Card>
                )}

                {/* Gambar */}
                {selectedQuiz.gambar_urls && selectedQuiz.gambar_urls.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-base mb-3">🖼️ Gambar Pendukung</h3>
                    <div className="grid grid-cols-3 gap-3">
                      {selectedQuiz.gambar_urls.map((url, index) => (
                        <img
                          key={index}
                          src={url}
                          alt={`Gambar ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border shadow-sm"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Daftar Soal */}
                {konten.soal_array && konten.soal_array.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-lg mb-4">📋 Soal Kuis</h3>
                    <div className="space-y-4">
                      {konten.soal_array.map((soal, idx) => (
                        <Card key={idx} className="border-l-4 border-l-blue-500">
                          <CardContent className="p-5">
                            <div className="flex gap-3">
                              <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                                {soal.nomor || idx + 1}
                              </div>
                              <div className="flex-1 space-y-3">
                                <p className="font-medium text-gray-800">{soal.pertanyaan}</p>
                                
                                {soal.pilihan && (
                                  <div className="space-y-2 ml-4">
                                    {Object.entries(soal.pilihan).map(([key, value]) => (
                                      <div 
                                        key={key} 
                                        className={`p-3 rounded-lg border ${
                                          key === soal.jawaban_benar 
                                            ? 'bg-green-50 border-green-300 font-medium' 
                                            : 'bg-gray-50 border-gray-200'
                                        }`}
                                      >
                                        <span className="font-semibold text-gray-700">{key}.</span> {value}
                                        {key === soal.jawaban_benar && (
                                          <span className="ml-2 text-green-600 text-xs">✓ Jawaban Benar</span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {soal.pembahasan && (
                                  <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg">
                                    <p className="text-xs font-semibold text-amber-800 mb-1">💡 Pembahasan:</p>
                                    <p className="text-sm text-gray-700">{soal.pembahasan}</p>
                                  </div>
                                )}

                                {(soal.feedback_benar || soal.feedback_salah) && (
                                  <div className="grid grid-cols-2 gap-2 text-xs">
                                    {soal.feedback_benar && (
                                      <div className="bg-green-50 border border-green-200 p-2 rounded">
                                        <p className="font-semibold text-green-700">Jika Benar:</p>
                                        <p className="text-gray-700">{soal.feedback_benar}</p>
                                      </div>
                                    )}
                                    {soal.feedback_salah && (
                                      <div className="bg-red-50 border border-red-200 p-2 rounded">
                                        <p className="font-semibold text-red-700">Jika Salah:</p>
                                        <p className="text-gray-700">{soal.feedback_salah}</p>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {soal.poin && (
                                  <div className="text-xs text-gray-500">
                                    Poin: <strong>{soal.poin}</strong>
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pedoman Penilaian */}
                {konten.pedoman_penilaian && (
                  <Card className="border-purple-200 bg-purple-50">
                    <CardHeader>
                      <CardTitle className="text-base text-purple-800">📊 Pedoman Penilaian</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm whitespace-pre-wrap text-gray-700">
                      {konten.pedoman_penilaian}
                    </CardContent>
                  </Card>
                )}

                {/* Legacy Format Support */}
                {konten.paket_kuis && !konten.soal_array && (
                  <div>
                    <h3 className="font-semibold text-base mb-2">Paket Kuis</h3>
                    <div className="bg-blue-50 p-4 rounded-lg whitespace-pre-wrap text-sm">{konten.paket_kuis}</div>
                  </div>
                )}

                {konten.kunci_jawaban && !konten.soal_array && (
                  <div>
                    <h3 className="font-semibold text-base mb-2">Kunci Jawaban</h3>
                    <div className="bg-green-50 p-4 rounded-lg whitespace-pre-wrap text-sm">{konten.kunci_jawaban}</div>
                  </div>
                )}

                {konten.feedback_otomatis && !konten.soal_array && (
                  <div>
                    <h3 className="font-semibold text-base mb-2">Feedback Otomatis</h3>
                    <div className="bg-amber-50 p-4 rounded-lg whitespace-pre-wrap text-sm">{konten.feedback_otomatis}</div>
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
            <AlertDialogTitle>Hapus Kuis</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus kuis "{selectedQuiz?.topik_materi}"?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(selectedQuiz.id)}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}