import React, { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import MathHtml from '@/components/cbt2/MathHtml';
import { Search, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

const PAGE_SIZE = 10;
const TIPE = ['Pilihan Ganda', 'Essay', 'Benar/Salah'];
const OPSI = ['a', 'b', 'c', 'd', 'e'];

const plain = (html) => String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export default function LegacyBankList() {
  const [search, setSearch] = useState('');
  const [tipe, setTipe] = useState('all');
  const [page, setPage] = useState(0);
  const [preview, setPreview] = useState(null);

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['cbtLegacyQuestions'],
    queryFn: async () => {
      const res = await base44.entities.CBTQuestion.list({ sort: '-created_date', limit: 500 });
      return res.items || [];
    },
  });

  const { data: exams = [] } = useQuery({
    queryKey: ['cbtLegacyExams'],
    queryFn: async () => {
      const res = await base44.entities.CBTExam.list({ sort: '-created_date', limit: 300 });
      return res.items || [];
    },
  });

  const examTitle = useMemo(() => {
    const map = {};
    exams.forEach((e) => { map[e.id] = e.judul_ujian || 'Ujian'; });
    return map;
  }, [exams]);

  const filtered = useMemo(() => {
    const key = search.toLowerCase().trim();
    return questions.filter((q) => {
      if (tipe !== 'all' && q.tipe_soal !== tipe) return false;
      if (!key) return true;
      const haystack = [plain(q.pertanyaan), q.jawaban_benar, q.pembahasan, examTitle[q.ujian_id]].join(' ').toLowerCase();
      return haystack.includes(key);
    });
  }, [questions, tipe, search, examTitle]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages - 1);
  const rows = filtered.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-sm text-blue-800">
        {questions.length} soal tersimpan dari CBT versi sebelumnya. Untuk mengubah soal, buka Daftar Ujian lalu pilih Kelola Soal pada ujian terkait.
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-3 flex flex-col md:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} placeholder="Cari soal, kunci, atau nama ujian…" className="pl-9" />
        </div>
        <Select value={tipe} onValueChange={(v) => { setTipe(v); setPage(0); }}>
          <SelectTrigger className="md:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua tipe</SelectItem>
            {TIPE.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-gray-500">Memuat bank soal sebelumnya…</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            <p className="font-medium text-gray-700">Belum ada soal yang cocok</p>
            <p className="text-sm mt-1">Coba kata kunci atau tipe soal lain.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {rows.map((q) => (
              <li key={q.id} className="p-4 hover:bg-gray-50/70 transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                      <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-100">{q.tipe_soal}</Badge>
                      {q.nomor_soal ? <Badge variant="outline">No. {q.nomor_soal}</Badge> : null}
                      <Badge variant="outline">{examTitle[q.ujian_id] || 'Ujian tidak ditemukan'}</Badge>
                      <Badge variant="outline">Bobot {q.bobot || 1}</Badge>
                    </div>
                    <p className="text-sm text-gray-800 line-clamp-2">{plain(q.pertanyaan)}</p>
                    <p className="text-xs text-gray-500 mt-1">Kunci: {q.jawaban_benar || '-'}</p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Button size="icon" variant="ghost" title="Pratinjau" onClick={() => setPreview(q)}><Eye className="w-4 h-4" /></Button>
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
          <DialogHeader><DialogTitle>Pratinjau Soal Sebelumnya</DialogTitle></DialogHeader>
          {preview && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-100">{preview.tipe_soal}</Badge>
                {preview.nomor_soal ? <Badge variant="outline">No. {preview.nomor_soal}</Badge> : null}
                <Badge variant="outline">{examTitle[preview.ujian_id] || 'Ujian tidak ditemukan'}</Badge>
              </div>
              {preview.gambar_url ? (
                <img src={preview.gambar_url} alt="Gambar soal" className="max-h-64 rounded-lg border border-gray-200" />
              ) : null}
              <MathHtml html={preview.pertanyaan} className="prose prose-sm max-w-none text-gray-800" />
              {preview.tipe_soal !== 'Essay' && (
                <div className="space-y-1.5 pt-1">
                  {OPSI.map((k) => {
                    const teks = preview[`pilihan_${k}`];
                    if (!teks) return null;
                    const benar = String(preview.jawaban_benar || '').toUpperCase() === k.toUpperCase();
                    return (
                      <div key={k} className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${benar ? 'border-emerald-300 bg-emerald-50' : 'border-gray-200'}`}>
                        <span className="font-semibold text-gray-600 uppercase">{k}.</span>
                        <MathHtml html={teks} className="flex-1 text-gray-800" />
                        {benar ? <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Kunci</Badge> : null}
                      </div>
                    );
                  })}
                </div>
              )}
              {preview.tipe_soal === 'Essay' && (
                <p className="text-sm text-gray-700"><span className="font-semibold">Kunci:</span> {preview.jawaban_benar || '-'}</p>
              )}
              {preview.pembahasan ? (
                <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
                  <p className="text-xs font-semibold text-gray-500 mb-1">Pembahasan</p>
                  <MathHtml html={preview.pembahasan} className="text-sm text-gray-800" />
                </div>
              ) : null}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}