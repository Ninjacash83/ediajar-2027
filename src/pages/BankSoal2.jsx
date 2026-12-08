import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import QuestionPreview from '@/components/cbt2/QuestionPreview';
import DistributeToExamDialog from '@/components/cbt2/DistributeToExamDialog';
import LegacyBankList from '@/components/cbt2/LegacyBankList';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Search, Plus, Pencil, Copy, Send, Trash2, Download, Upload, ChevronLeft, ChevronRight, Eye } from 'lucide-react';

const PAGE_SIZE = 10;
const TIPE = ['Pilihan Ganda', 'Pilihan Ganda Kompleks', 'Benar/Salah', 'Isian Singkat', 'Esai'];
const KESUKARAN = ['Mudah', 'Sedang', 'Sukar'];

const plain = (html) => String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export default function BankSoal2() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileRef = useRef(null);
  const [source, setSource] = useState('baru');
  const [search, setSearch] = useState('');
  const [tipe, setTipe] = useState('all');
  const [kesukaran, setKesukaran] = useState('all');
  const [page, setPage] = useState(0);
  const [preview, setPreview] = useState(null);
  const [sending, setSending] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const query = useMemo(() => {
    const q = {};
    if (tipe !== 'all') q.tipe_soal = tipe;
    if (kesukaran !== 'all') q.tingkat_kesukaran = kesukaran;
    return q;
  }, [tipe, kesukaran]);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['cbt2Bank', query],
    queryFn: async () => {
      const res = await base44.entities.CBTBankQuestion.filter(query, { sort: '-created_date', limit: 500 });
      return res.items || [];
    },
  });

  const filtered = useMemo(() => {
    const key = search.toLowerCase().trim();
    if (!key) return items;
    return items.filter((i) => [i.kategori, i.mata_pelajaran_nama, i.kelas_nama, plain(i.pertanyaan)]
      .join(' ').toLowerCase().includes(key));
  }, [items, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages - 1);
  const rows = filtered.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['cbt2Bank'] });

  const handleDuplicate = async (q) => {
    const payload = { ...q };
    delete payload.id; delete payload.created_date; delete payload.updated_date; delete payload.created_by_id;
    await base44.entities.CBTBankQuestion.create({ ...payload, status: 'Draft', dipakai_di: [] });
    toast.success('Soal diduplikasi');
    refresh();
  };

  const handleDelete = async () => {
    await base44.entities.CBTBankQuestion.delete(deleting.id);
    toast.success('Soal dihapus');
    setDeleting(null);
    refresh();
  };

  const handleExport = () => {
    const data = filtered.map((q, idx) => ({
      No: idx + 1,
      Mapel: q.mata_pelajaran_nama || '',
      Kelas: q.kelas_nama || '',
      Kategori: q.kategori || '',
      Tipe: q.tipe_soal || '',
      Pertanyaan: plain(q.pertanyaan),
      Kunci: (q.kunci || []).join(', '),
      JawabanAlternatif: (q.jawaban_alternatif || []).join(' | '),
      Pembahasan: q.pembahasan || '',
      Kognitif: q.level_kognitif || '',
      Kesukaran: q.tingkat_kesukaran || '',
      Bobot: q.bobot || 1,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Bank Soal');
    XLSX.writeFile(wb, `Bank-Soal-CBT2-${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast.success('Export Excel selesai');
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      const payloads = list
        .filter((x) => x && (x.pertanyaan || x.question))
        .map((x) => ({
          tipe_soal: TIPE.includes(x.tipe_soal) ? x.tipe_soal : 'Pilihan Ganda',
          pertanyaan: x.pertanyaan || x.question || '',
          opsi: Array.isArray(x.opsi) ? x.opsi : [],
          kunci: Array.isArray(x.kunci) ? x.kunci : (x.jawaban_benar ? [x.jawaban_benar] : []),
          jawaban_alternatif: Array.isArray(x.jawaban_alternatif) ? x.jawaban_alternatif : [],
          pembahasan: x.pembahasan || '',
          kategori: x.kategori || '',
          mata_pelajaran_id: x.mata_pelajaran_id || '',
          mata_pelajaran_nama: x.mata_pelajaran_nama || '',
          kelas_id: x.kelas_id || '',
          kelas_nama: x.kelas_nama || '',
          level_kognitif: x.level_kognitif || 'C2',
          tingkat_kesukaran: x.tingkat_kesukaran || 'Sedang',
          bobot: Number(x.bobot) || 1,
          status: 'Siap',
        }));
      if (!payloads.length) { toast.error('Tidak ada soal valid pada file'); return; }
      await base44.entities.CBTBankQuestion.bulkCreate(payloads);
      toast.success(`${payloads.length} soal berhasil diimpor`);
      refresh();
    } catch (err) {
      toast.error('Format JSON tidak valid');
    }
  };

  const headerBar = (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bank Soal CBT 2.0</h1>
          <p className="text-sm text-gray-600 mt-1">Kumpulan soal mandiri yang siap didistribusikan ke ujian.</p>
        </div>
        {source === 'baru' && (
          <div className="flex flex-wrap items-center gap-2">
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
            <Button variant="outline" onClick={() => fileRef.current?.click()}><Upload className="w-4 h-4 mr-1" /> Impor JSON</Button>
            <Button variant="outline" onClick={handleExport}><Download className="w-4 h-4 mr-1" /> Export Excel</Button>
            <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => navigate('/SoalCreatorStudio')}>
              <Plus className="w-4 h-4 mr-1" /> Buat Soal
            </Button>
          </div>
        )}
      </div>

      <div className="flex gap-1 p-1 bg-white border border-gray-200 rounded-xl w-fit">
        {[['baru', 'Bank Soal 2.0'], ['lama', 'Bank Soal Sebelumnya']].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setSource(key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${source === key ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );

  if (source === 'lama') {
    return (
      <div className="space-y-5">
        {headerBar}
        <LegacyBankList />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {headerBar}

      <div className="bg-white rounded-xl border border-gray-200 p-3 flex flex-col md:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} placeholder="Cari soal, materi, mapel…" className="pl-9" />
        </div>
        <Select value={tipe} onValueChange={(v) => { setTipe(v); setPage(0); }}>
          <SelectTrigger className="md:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua tipe</SelectItem>
            {TIPE.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={kesukaran} onValueChange={(v) => { setKesukaran(v); setPage(0); }}>
          <SelectTrigger className="md:w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua tingkat</SelectItem>
            {KESUKARAN.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-gray-500">Memuat bank soal…</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            <p className="font-medium text-gray-700">Belum ada soal yang cocok</p>
            <p className="text-sm mt-1">Buat soal baru dari SoalCreator Studio 2.0.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {rows.map((q) => (
              <li key={q.id} className="p-4 hover:bg-gray-50/70 transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">{q.tipe_soal}</Badge>
                      {q.kategori ? <Badge variant="outline">{q.kategori}</Badge> : null}
                      {q.mata_pelajaran_nama ? <Badge variant="outline">{q.mata_pelajaran_nama}</Badge> : null}
                      {q.kelas_nama ? <Badge variant="outline">{q.kelas_nama}</Badge> : null}
                      <Badge variant="outline">{q.tingkat_kesukaran}</Badge>
                      <Badge variant="outline">{q.level_kognitif}</Badge>
                      {q.status === 'Draft' ? <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Draft</Badge> : null}
                    </div>
                    <p className="text-sm text-gray-800 line-clamp-2">{plain(q.pertanyaan)}</p>
                    {(q.dipakai_di || []).length > 0 && (
                      <p className="text-xs text-emerald-700 mt-1">Dipakai di {q.dipakai_di.length} ujian</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Button size="icon" variant="ghost" title="Pratinjau" onClick={() => setPreview(q)}><Eye className="w-4 h-4" /></Button>
                    <Button size="icon" variant="ghost" title="Ubah" onClick={() => navigate(`/SoalCreatorStudio?id=${q.id}`)}><Pencil className="w-4 h-4" /></Button>
                    <Button size="icon" variant="ghost" title="Duplikat" onClick={() => handleDuplicate(q)}><Copy className="w-4 h-4" /></Button>
                    <Button size="icon" variant="ghost" title="Kirim ke ujian" onClick={() => setSending(q)}><Send className="w-4 h-4 text-indigo-600" /></Button>
                    <Button size="icon" variant="ghost" title="Hapus" onClick={() => setDeleting(q)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {filtered.length > PAGE_SIZE && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-sm text-gray-600">
            <span>{current * PAGE_SIZE + 1}–{Math.min((current + 1) * PAGE_SIZE, filtered.length)} dari {filtered.length} soal</span>
            <div className="flex items-center gap-1">
              <Button size="icon" variant="outline" className="h-8 w-8" disabled={current === 0} onClick={() => setPage(current - 1)}><ChevronLeft className="w-4 h-4" /></Button>
              <Button size="icon" variant="outline" className="h-8 w-8" disabled={current >= totalPages - 1} onClick={() => setPage(current + 1)}><ChevronRight className="w-4 h-4" /></Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={!!preview} onOpenChange={() => setPreview(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Pratinjau Soal</DialogTitle></DialogHeader>
          {preview && <QuestionPreview draft={preview} />}
        </DialogContent>
      </Dialog>

      {sending && <DistributeToExamDialog question={sending} onClose={() => { setSending(null); refresh(); }} />}

      <AlertDialog open={!!deleting} onOpenChange={() => setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus soal ini?</AlertDialogTitle>
            <AlertDialogDescription>Soal akan dihapus dari bank soal. Soal yang sudah dikirim ke ujian tidak terpengaruh.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={handleDelete}>Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}