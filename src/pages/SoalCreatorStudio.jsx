import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import QuestionMetaForm from '@/components/cbt2/QuestionMetaForm';
import QuestionBodyEditor from '@/components/cbt2/QuestionBodyEditor';
import OptionEditor from '@/components/cbt2/OptionEditor';
import QuestionPreview from '@/components/cbt2/QuestionPreview';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Save, RotateCcw, FileText, CheckCircle2 } from 'lucide-react';

const STORAGE_ID = 'app_identity';

const emptyDraft = (identity, tahunAjaran) => ({
  kategori: '',
  mata_pelajaran_id: '',
  mata_pelajaran_nama: '',
  kelas_id: '',
  kelas_nama: '',
  tahun_ajaran: tahunAjaran || '',
  semester: 'Ganjil',
  guru_id: identity?.id || '',
  guru_nama: identity?.name || '',
  tipe_soal: 'Pilihan Ganda',
  pertanyaan: '',
  gambar_url: '',
  rtl: false,
  opsi: [
    { kode: 'A', teks: '' },
    { kode: 'B', teks: '' },
    { kode: 'C', teks: '' },
    { kode: 'D', teks: '' },
    { kode: 'E', teks: '' },
  ],
  kunci: [],
  jawaban_alternatif: [],
  pembahasan: '',
  rubrik: '',
  level_kognitif: 'C2',
  tingkat_kesukaran: 'Sedang',
  bobot: 1,
});

export default function SoalCreatorStudio() {
  const navigate = useNavigate();
  const editId = new URLSearchParams(window.location.search).get('id');
  const identity = useMemo(() => {
    try { const s = localStorage.getItem(STORAGE_ID); return s ? JSON.parse(s) : null; } catch { return null; }
  }, []);
  const draftKey = `cbt2_soal_draft_${identity?.id || 'guest'}`;

  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  const { data: subjects = [] } = useQuery({
    queryKey: ['cbt2Subjects'],
    queryFn: () => base44.entities.Subject.list('-nama_mapel', 200),
  });
  const { data: classes = [] } = useQuery({
    queryKey: ['cbt2Classes'],
    queryFn: () => base44.entities.Class.list('nama_kelas', 200),
  });
  const { data: school } = useQuery({
    queryKey: ['cbt2School'],
    queryFn: async () => (await base44.entities.SchoolProfile.list())[0] || null,
  });

  // Muat data: edit soal existing → data bank, selain itu → draft otomatis
  useEffect(() => {
    if (draft) return;
    if (editId) {
      base44.entities.CBTBankQuestion.get(editId).then((q) => {
        setDraft({ ...emptyDraft(identity, school?.tahun_ajaran), ...q });
      });
      return;
    }
    const saved = localStorage.getItem(draftKey);
    if (saved) {
      try { setDraft(JSON.parse(saved)); return; } catch { /* abaikan */ }
    }
    setDraft(emptyDraft(identity, school?.tahun_ajaran));
  }, [editId, school?.tahun_ajaran, draft, draftKey, identity]);

  // Penyimpanan draft otomatis
  useEffect(() => {
    if (!draft || editId) return;
    localStorage.setItem(draftKey, JSON.stringify(draft));
  }, [draft, draftKey, editId]);

  const setField = (field, value) => {
    if (field === 'tipe_soal') {
      const isPG = value === 'Pilihan Ganda' || value === 'Pilihan Ganda Kompleks';
      setDraft((prev) => ({
        ...prev,
        tipe_soal: value,
        kunci: [],
        opsi: isPG
          ? (prev.opsi?.length ? prev.opsi : ['A', 'B', 'C', 'D', 'E'].map((kode) => ({ kode, teks: '' })))
          : [],
      }));
      return;
    }
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const plain = (draft.pertanyaan || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
    if (!plain) return 'Naskah soal belum diisi';
    if (draft.tipe_soal === 'Pilihan Ganda' || draft.tipe_soal === 'Pilihan Ganda Kompleks') {
      if (!(draft.kunci || []).length) return 'Tentukan kunci jawaban terlebih dahulu';
      if ((draft.opsi || []).some((o) => !String(o.teks || '').trim())) return 'Semua pilihan jawaban harus diisi';
    }
    if (draft.tipe_soal === 'Benar/Salah' && !(draft.kunci || []).length) return 'Tentukan kunci Benar atau Salah';
    if (draft.tipe_soal === 'Isian Singkat' && !(draft.jawaban_alternatif || []).some((j) => j && j.trim())) {
      return 'Isi minimal satu alternatif jawaban benar';
    }
    return null;
  };

  const handleSave = async (status = 'Siap') => {
    const err = validate();
    if (err) { toast.error(err); return; }
    setSaving(true);
    try {
      const payload = { ...draft, status };
      delete payload.id;
      delete payload.created_date;
      delete payload.updated_date;
      delete payload.created_by_id;
      if (editId) {
        await base44.entities.CBTBankQuestion.update(editId, payload);
        toast.success('Soal berhasil diperbarui');
        navigate('/BankSoal2');
      } else {
        await base44.entities.CBTBankQuestion.create(payload);
        toast.success(status === 'Draft' ? 'Soal disimpan sebagai draft' : 'Soal tersimpan di bank soal');
        const keep = emptyDraft(identity, school?.tahun_ajaran);
        setDraft({
          ...keep,
          mata_pelajaran_id: draft.mata_pelajaran_id,
          mata_pelajaran_nama: draft.mata_pelajaran_nama,
          kelas_id: draft.kelas_id,
          kelas_nama: draft.kelas_nama,
          tahun_ajaran: draft.tahun_ajaran,
          semester: draft.semester,
          kategori: draft.kategori,
          tipe_soal: draft.tipe_soal,
          opsi: draft.tipe_soal === 'Pilihan Ganda' || draft.tipe_soal === 'Pilihan Ganda Kompleks' ? keep.opsi : [],
        });
        localStorage.removeItem(draftKey);
      }
    } catch (e) {
      toast.error('Gagal menyimpan soal');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    localStorage.removeItem(draftKey);
    setDraft(emptyDraft(identity, school?.tahun_ajaran));
    toast.success('Form dikosongkan');
  };

  if (!draft) {
    return <div className="flex items-center justify-center min-h-[40vh] text-gray-500">Memuat studio…</div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-600" />
            {editId ? 'Ubah Soal' : 'SoalCreator Studio 2.0'}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Editor soal dengan rumus KaTeX, editor Arab RTL, harakat virtual, dan pratinjau langsung.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleReset}><RotateCcw className="w-4 h-4 mr-1" /> Kosongkan</Button>
          <Button variant="outline" onClick={() => handleSave('Draft')} disabled={saving}>
            <FileText className="w-4 h-4 mr-1" /> Draft
          </Button>
          <Button onClick={() => handleSave('Siap')} disabled={saving} className="bg-indigo-600 hover:bg-indigo-700">
            <Save className="w-4 h-4 mr-1" /> {saving ? 'Menyimpan…' : 'Simpan Soal'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <div className="xl:col-span-3 space-y-4">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-gray-700">Identitas Soal</CardTitle></CardHeader>
            <CardContent>
              <QuestionMetaForm draft={draft} onChange={setField} subjects={subjects} classes={classes} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-gray-700">Naskah Soal</CardTitle></CardHeader>
            <CardContent>
              <QuestionBodyEditor draft={draft} onChange={setField} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-gray-700">Jawaban & Pembahasan</CardTitle></CardHeader>
            <CardContent>
              <OptionEditor draft={draft} onChange={setField} />
            </CardContent>
          </Card>
        </div>

        <div className="xl:col-span-2">
          <Card className="xl:sticky xl:top-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Pratinjau Langsung
              </CardTitle>
            </CardHeader>
            <CardContent className="max-h-[70vh] overflow-y-auto">
              <QuestionPreview draft={draft} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}