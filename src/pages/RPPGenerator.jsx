import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { FileText, Sparkles, Loader2, Eye, Trash2, Download, FileDown } from 'lucide-react';
import { toast } from 'sonner';
import { exportRPPToPDF, exportRPPToWord } from '@/components/utils/rppExport';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { useSubjectLabel, formatSubjectLabel } from '@/hooks/useSubjectLabel';
import useJenjangOptions from '@/hooks/useJenjangOptions';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function RPPGenerator() {
  const { canCreate, canEdit, canDelete } = usePageLock('rpp_generator');
  const { jenjangOptions, defaultJenjang } = useJenjangOptions();
  const { classWord } = useSchoolTerminology();

  const { validGuruId, shouldFilterByGuru, isLoading: identityLoading } = useTeacherIdentity();
  const { isAdmin } = useSubjectLabel();
  const [showDialog, setShowDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedRPP, setSelectedRPP] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [formData, setFormData] = useState({
    judul: '',
    jenjang_pendidikan: 'SMP',
    fase: 'Fase D',
    mata_pelajaran_id: '',
    mata_pelajaran_nama: '',
    kelas_id: '',
    kelas_nama: '',
    semester: 'Ganjil',
    topik_materi: '',
    alokasi_waktu: '',
    model_pembelajaran: 'Problem-Based Learning (PBL)',
    deep_learning_mode: true,
    capaian_pembelajaran: '',
    elemen_pembelajaran: '',
    tujuan_pembelajaran: '',
    profil_pelajar_pancasila: '',
    diferensiasi: '',
    asesmen: '',
    konten_lengkap: '',
    generated_by_ai: false
  });

  const queryClient = useQueryClient();

  const { data: rppList = [], isLoading } = useQuery({
    queryKey: ['rpp', shouldFilterByGuru ? validGuruId : 'all'],
    queryFn: () => {
      if (shouldFilterByGuru && validGuruId) {
        return base44.entities.RPP.filter({ guru_id: validGuruId }, '-created_date');
      }
      return base44.entities.RPP.list('-created_date');
    },
    enabled: !identityLoading,
  });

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
    mutationFn: (data) => base44.entities.RPP.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rpp'], exact: false });
      setShowDialog(false);
      resetForm();
      toast.success('RPP berhasil disimpan');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.RPP.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rpp'], exact: false });
      setDeleteDialog(false);
      setSelectedRPP(null);
      toast.success('RPP berhasil dihapus');
    }
  });

  const resetForm = () => {
    setFormData({
      judul: '',
      jenjang_pendidikan: defaultJenjang,
      fase: 'Fase D',
      mata_pelajaran_id: '',
      mata_pelajaran_nama: '',
      kelas_id: '',
      kelas_nama: '',
      semester: 'Ganjil',
      topik_materi: '',
      alokasi_waktu: '',
      model_pembelajaran: 'Problem-Based Learning (PBL)',
      deep_learning_mode: true,
      capaian_pembelajaran: '',
      elemen_pembelajaran: '',
      tujuan_pembelajaran: '',
      profil_pelajar_pancasila: '',
      diferensiasi: '',
      asesmen: '',
      konten_lengkap: '',
      generated_by_ai: false
    });
  };

  const handleGenerateAI = async () => {
    if (!formData.mata_pelajaran_nama || !formData.kelas_nama || !formData.topik_materi) {
      toast.error(`Mohon isi Topik/Materi, Mata Pelajaran, dan ${classWord} terlebih dahulu`);
      return;
    }

    setGenerating(true);
    try {
      const deepLearningInstruction = formData.deep_learning_mode ? `
PENTING - Mode DEEP LEARNING AKTIF:
- Kegiatan inti HARUS berbasis masalah nyata dan kontekstual
- Soal HOTS (Higher Order Thinking Skills) - analisis, evaluasi, kreasi
- Pertanyaan reflektif & metakognitif (siswa merefleksikan cara belajarnya)
- Aktivitas kolaboratif & eksploratif (diskusi kelompok, investigasi)
- Penilaian autentik (kinerja nyata, proyek, portofolio)
- Pembelajaran aktif dan student-centered
` : '';

      const prompt = `Buatkan MODUL AJAR LENGKAP sesuai template resmi Kurikulum Merdeka dengan detail berikut:

INFORMASI DASAR:
- Jenjang: ${formData.jenjang_pendidikan}
- Fase: ${formData.fase}
- Mata Pelajaran: ${formData.mata_pelajaran_nama}
- Kelas: ${formData.kelas_nama}
- Semester: ${formData.semester}
- Topik/Materi: ${formData.topik_materi}
- Model Pembelajaran: ${formData.model_pembelajaran}
${deepLearningInstruction}

KOMPONEN YANG HARUS ADA:
1. Identitas Modul Ajar (sudah diisi otomatis)
2. Kompetensi Awal - pengetahuan/keterampilan prasyarat
3. Profil Pelajar Pancasila - dimensi yang dikembangkan (pilih yang relevan):
   - Beriman, bertakwa kepada Tuhan YME, dan berakhlak mulia
   - Berkebinekaan global
   - Bergotong royong
   - Mandiri
   - Bernalar kritis
   - Kreatif
4. Sarana dan Prasarana - alat, bahan, media yang dibutuhkan
5. Capaian Pembelajaran (CP) - sesuai fase dan elemen
6. Elemen Pembelajaran - komponen dari CP
7. Tujuan Pembelajaran (TP) - SMART, terukur, indikator pencapaian
8. Pemahaman Bermakna - mengapa materi ini penting dipelajari
9. Pertanyaan Pemantik - pertanyaan yang memicu rasa ingin tahu

10. KEGIATAN PEMBELAJARAN (rinci per tahap):
    A. PENDAHULUAN (10-15 menit)
    B. KEGIATAN INTI (60-70 menit) - sesuai ${formData.model_pembelajaran}
    C. PENUTUP DAN REFLEKSI (10-15 menit)

11. ASESMEN: Diagnostik, Formatif, Sumatif, Rubrik penilaian
12. DIFERENSIASI PEMBELAJARAN: Konten, Proses, Produk
13. PENGAYAAN DAN REMEDIAL
14. REFLEKSI GURU DAN PESERTA DIDIK
15. LAMPIRAN: LKPD, Instrumen asesmen, Contoh soal, Bahan ajar

Berikan output dalam format JSON.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            alokasi_waktu: { type: "string" },
            capaian_pembelajaran: { type: "string" },
            elemen_pembelajaran: { type: "string" },
            tujuan_pembelajaran: { type: "string" },
            profil_pelajar_pancasila: { type: "string" },
            diferensiasi: { type: "string" },
            asesmen: { type: "string" },
            kompetensi_awal: { type: "string" },
            sarana_prasarana: { type: "string" },
            pemahaman_bermakna: { type: "string" },
            pertanyaan_pemantik: { type: "string" },
            kegiatan_pendahuluan: { type: "string" },
            kegiatan_inti: { type: "string" },
            kegiatan_penutup: { type: "string" },
            pengayaan_remedial: { type: "string" },
            refleksi: { type: "string" },
            lampiran: { type: "string" }
          },
          required: ["alokasi_waktu", "capaian_pembelajaran", "tujuan_pembelajaran", "kegiatan_pendahuluan", "kegiatan_inti", "kegiatan_penutup", "asesmen"]
        }
      });

      const { 
        alokasi_waktu, 
        capaian_pembelajaran, 
        elemen_pembelajaran,
        tujuan_pembelajaran, 
        profil_pelajar_pancasila,
        diferensiasi,
        asesmen,
        ...kontenLengkap 
      } = result;

      setFormData(prev => ({
        ...prev,
        alokasi_waktu,
        capaian_pembelajaran,
        elemen_pembelajaran: elemen_pembelajaran || '',
        tujuan_pembelajaran,
        profil_pelajar_pancasila: profil_pelajar_pancasila || '',
        diferensiasi: diferensiasi || '',
        asesmen,
        konten_lengkap: JSON.stringify(kontenLengkap),
        generated_by_ai: true
      }));
      
      toast.success('Modul Ajar berhasil digenerate dengan AI');
    } catch (error) {
      toast.error('Gagal generate Modul Ajar');
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = () => {
    if (!formData.topik_materi || !formData.mata_pelajaran_nama || !formData.kelas_nama) {
      toast.error(`Mohon isi Topik/Materi, Mata Pelajaran, dan ${classWord}`);
      return;
    }

    // Ambil ulang dari localStorage saat submit untuk memastikan nilainya fresh
    let guruIdToSave = validGuruId;
    if (!guruIdToSave) {
      try {
        const s = localStorage.getItem('app_identity');
        const identity = s ? JSON.parse(s) : null;
        if (identity?.type === 'Guru' && identity?.id && identity.id !== 'admin_backdoor') {
          guruIdToSave = identity.id;
        }
      } catch {}
    }

    if (!guruIdToSave) {
      toast.error('Tidak dapat menyimpan: identitas guru tidak ditemukan. Silakan login ulang.');
      return;
    }

    const dataToSave = {
      ...formData,
      judul: formData.judul || formData.topik_materi,
      guru_id: guruIdToSave,
    };
    createMutation.mutate(dataToSave);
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

  const columns = [
    { header: 'Judul/Topik', accessor: 'topik_materi' },
    { header: 'Mata Pelajaran', accessor: 'mata_pelajaran_nama' },
    { header: classWord, accessor: 'kelas_nama' },
    { header: 'Fase', accessor: 'fase' },
    { 
      header: 'Mode', 
      accessor: (row) => row.deep_learning_mode ? '🧠 Deep Learning' : '📚 Standar'
    },
    { 
      header: 'Sumber', 
      accessor: (row) => row.generated_by_ai ? '🤖 AI' : '✍️ Manual'
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Generator Modul Ajar Kurikulum Merdeka"
        description="Buat Modul Ajar lengkap sesuai template resmi Kurikulum Merdeka"
        actions={
          canCreate && (
            <Button onClick={() => setShowDialog(true)}>
              <FileText className="w-4 h-4 mr-2" />
              Buat Modul Ajar Baru
            </Button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={rppList}
        isLoading={isLoading}
        emptyMessage="Belum ada Modul Ajar"
        actions={(row) => (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedRPP(row);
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
                  setSelectedRPP(row);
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
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Buat Modul Ajar Baru</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Topik/Materi *</Label>
                <Input
                  value={formData.topik_materi}
                  onChange={(e) => setFormData({ ...formData, topik_materi: e.target.value })}
                  placeholder="Contoh: Energi dan Perubahannya"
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
                    <SelectValue placeholder="Pilih Mata Pelajaran" />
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

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Semester *</Label>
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
                <Label>Alokasi Waktu</Label>
                <Input
                  value={formData.alokasi_waktu}
                  onChange={(e) => setFormData({ ...formData, alokasi_waktu: e.target.value })}
                  placeholder="Contoh: 2 x 40 menit"
                />
              </div>
              <div>
                <Label>Model Pembelajaran</Label>
                <Select value={formData.model_pembelajaran} onValueChange={(value) => setFormData({ ...formData, model_pembelajaran: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Problem-Based Learning (PBL)">Problem-Based Learning (PBL)</SelectItem>
                    <SelectItem value="Project-Based Learning (PJBL)">Project-Based Learning (PJBL)</SelectItem>
                    <SelectItem value="Discovery Learning">Discovery Learning</SelectItem>
                    <SelectItem value="Inquiry Learning">Inquiry Learning</SelectItem>
                    <SelectItem value="Cooperative Learning">Cooperative Learning</SelectItem>
                    <SelectItem value="Contextual Teaching Learning">Contextual Teaching Learning</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <Label className="text-base font-semibold">Mode Deep Learning</Label>
                <p className="text-sm text-gray-600">Aktifkan untuk pembelajaran berbasis masalah nyata, HOTS, dan penilaian autentik</p>
              </div>
              <Switch
                checked={formData.deep_learning_mode}
                onCheckedChange={(checked) => setFormData({ ...formData, deep_learning_mode: checked })}
              />
            </div>

            <div className="flex gap-2">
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
                    Generate Modul Ajar dengan AI
                  </>
                )}
              </Button>
            </div>

            {formData.generated_by_ai && (
              <>
                <div>
                  <Label>Capaian Pembelajaran (CP)</Label>
                  <Textarea
                    value={formData.capaian_pembelajaran}
                    onChange={(e) => setFormData({ ...formData, capaian_pembelajaran: e.target.value })}
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Elemen Pembelajaran</Label>
                  <Textarea
                    value={formData.elemen_pembelajaran}
                    onChange={(e) => setFormData({ ...formData, elemen_pembelajaran: e.target.value })}
                    rows={2}
                  />
                </div>

                <div>
                  <Label>Tujuan Pembelajaran (TP)</Label>
                  <Textarea
                    value={formData.tujuan_pembelajaran}
                    onChange={(e) => setFormData({ ...formData, tujuan_pembelajaran: e.target.value })}
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Profil Pelajar Pancasila</Label>
                  <Textarea
                    value={formData.profil_pelajar_pancasila}
                    onChange={(e) => setFormData({ ...formData, profil_pelajar_pancasila: e.target.value })}
                    rows={2}
                    placeholder="Dimensi profil pelajar Pancasila yang dikembangkan"
                  />
                </div>

                <div>
                  <Label>Diferensiasi Pembelajaran</Label>
                  <Textarea
                    value={formData.diferensiasi}
                    onChange={(e) => setFormData({ ...formData, diferensiasi: e.target.value })}
                    rows={3}
                    placeholder="Konten, Proses, dan Produk"
                  />
                </div>

                <div>
                  <Label>Asesmen</Label>
                  <Textarea
                    value={formData.asesmen}
                    onChange={(e) => setFormData({ ...formData, asesmen: e.target.value })}
                    rows={3}
                    placeholder="Diagnostik, Formatif, dan Sumatif"
                  />
                </div>

                <div>
                  <Label>Judul Modul Ajar *</Label>
                  <Input
                    value={formData.judul}
                    onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                    placeholder="Berikan judul yang menarik untuk modul ajar ini"
                  />
                </div>
              </>
            )}

            <div className="flex gap-2 justify-end pt-4 border-t">
              <Button variant="outline" onClick={() => setShowDialog(false)}>
                Batal
              </Button>
              <Button onClick={handleSubmit} disabled={createMutation.isPending}>
                Simpan Modul Ajar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between pr-6">
              <span className="text-base font-bold truncate">{selectedRPP?.judul || selectedRPP?.topik_materi}</span>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" variant="outline" onClick={() => exportRPPToPDF(selectedRPP)}>
                  <Download className="w-4 h-4 mr-1" /> Cetak PDF
                </Button>
                <Button size="sm" variant="outline" onClick={() => exportRPPToWord(selectedRPP)}>
                  <FileDown className="w-4 h-4 mr-1" /> Word
                </Button>
              </div>
            </DialogTitle>
          </DialogHeader>

          {selectedRPP && (() => {
            let konten = {};
            try { konten = JSON.parse(selectedRPP.konten_lengkap || '{}'); } catch (e) {}

            const stringify = (val) => {
              if (!val) return '-';
              if (typeof val === 'string') return val;
              if (typeof val === 'object') return Object.entries(val).map(([k, v]) => `${k}:\n${typeof v === 'object' ? JSON.stringify(v, null, 2) : v}`).join('\n\n');
              return String(val);
            };

            const Section = ({ label, children, bg = 'bg-gray-50' }) => (
              <div className="mb-4">
                <div className="bg-blue-900 text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-t">{label}</div>
                <div className={`${bg} border border-t-0 rounded-b px-3 py-2.5 text-sm whitespace-pre-wrap leading-relaxed`}>{stringify(children)}</div>
              </div>
            );

            return (
              <div className="space-y-2 pb-4">
                <div className="text-center border-b-2 border-blue-900 pb-4 mb-5">
                  <div className="text-xl font-extrabold tracking-widest">MODUL AJAR</div>
                  <div className="text-sm font-semibold text-gray-500">KURIKULUM MERDEKA</div>
                  <div className="text-base font-bold mt-1">{selectedRPP.judul || selectedRPP.topik_materi}</div>
                  {selectedRPP.deep_learning_mode && (
                    <span className="inline-block mt-1 bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-0.5 rounded-full">🧠 Mode Deep Learning</span>
                  )}
                </div>

                <div className="mb-4">
                  <div className="bg-blue-900 text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-t">Identitas Modul Ajar</div>
                  <table className="w-full text-sm border border-t-0 rounded-b overflow-hidden">
                    <tbody>
                      {[
                        ['Jenjang', selectedRPP.jenjang_pendidikan, 'Fase', selectedRPP.fase],
                        ['Mata Pelajaran', selectedRPP.mata_pelajaran_nama, classWord, selectedRPP.kelas_nama],
                        ['Semester', selectedRPP.semester, 'Alokasi Waktu', selectedRPP.alokasi_waktu],
                      ].map(([k1,v1,k2,v2], i) => (
                        <tr key={i} className="border-b">
                          <td className="font-semibold bg-gray-100 px-3 py-2 w-1/4">{k1}</td>
                          <td className="px-3 py-2 w-1/4">{v1 || '-'}</td>
                          <td className="font-semibold bg-gray-100 px-3 py-2 w-1/4">{k2}</td>
                          <td className="px-3 py-2 w-1/4">{v2 || '-'}</td>
                        </tr>
                      ))}
                      <tr className="border-b">
                        <td className="font-semibold bg-gray-100 px-3 py-2">Topik / Materi</td>
                        <td className="px-3 py-2" colSpan={3}>{selectedRPP.topik_materi || '-'}</td>
                      </tr>
                      <tr>
                        <td className="font-semibold bg-gray-100 px-3 py-2">Model Pembelajaran</td>
                        <td className="px-3 py-2" colSpan={3}>{selectedRPP.model_pembelajaran || '-'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <Section label="A. Kompetensi Awal">{konten.kompetensi_awal}</Section>
                <Section label="B. Profil Pelajar Pancasila">{selectedRPP.profil_pelajar_pancasila}</Section>
                <Section label="C. Sarana dan Prasarana">{konten.sarana_prasarana}</Section>
                <Section label="D. Capaian Pembelajaran (CP)">{selectedRPP.capaian_pembelajaran}</Section>
                <Section label="E. Elemen Pembelajaran">{selectedRPP.elemen_pembelajaran}</Section>
                <Section label="F. Tujuan Pembelajaran (TP)">{selectedRPP.tujuan_pembelajaran}</Section>
                <Section label="G. Pemahaman Bermakna">{konten.pemahaman_bermakna}</Section>
                <Section label="H. Pertanyaan Pemantik">{konten.pertanyaan_pemantik}</Section>

                <div className="mb-4">
                  <div className="bg-blue-900 text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-t">I. Kegiatan Pembelajaran</div>
                  <div className="border border-t-0 rounded-b p-3 space-y-3">
                    {konten.kegiatan_pendahuluan && (
                      <div>
                        <div className="text-xs font-bold bg-blue-100 text-blue-800 px-2 py-1 rounded mb-1">A. Pendahuluan</div>
                        <p className="text-sm whitespace-pre-wrap leading-relaxed pl-2">{stringify(konten.kegiatan_pendahuluan)}</p>
                      </div>
                    )}
                    {konten.kegiatan_inti && (
                      <div>
                        <div className="text-xs font-bold bg-green-100 text-green-800 px-2 py-1 rounded mb-1">B. Kegiatan Inti</div>
                        <p className="text-sm whitespace-pre-wrap leading-relaxed pl-2">{stringify(konten.kegiatan_inti)}</p>
                      </div>
                    )}
                    {konten.kegiatan_penutup && (
                      <div>
                        <div className="text-xs font-bold bg-amber-100 text-amber-800 px-2 py-1 rounded mb-1">C. Penutup dan Refleksi</div>
                        <p className="text-sm whitespace-pre-wrap leading-relaxed pl-2">{stringify(konten.kegiatan_penutup)}</p>
                      </div>
                    )}
                  </div>
                </div>

                <Section label="J. Asesmen">{selectedRPP.asesmen}</Section>
                <Section label="K. Diferensiasi Pembelajaran">{selectedRPP.diferensiasi}</Section>
                <Section label="L. Pengayaan dan Remedial">{konten.pengayaan_remedial}</Section>
                <Section label="M. Refleksi Guru dan Peserta Didik">{konten.refleksi}</Section>
                <Section label="N. Lampiran">{konten.lampiran}</Section>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Modul Ajar</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus Modul Ajar "{selectedRPP?.topik_materi}"?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(selectedRPP.id)}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}