import React, { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import * as XLSX from 'xlsx';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, Printer, FileSpreadsheet, Search, Activity } from 'lucide-react';
import { analyzeExam, RECOMMENDATION_STYLE, ratio, pct } from '@/lib/assessment/analysis';
import { buildAnalysisHtml, openPrintWindow } from '@/lib/assessment/print';
import ItemDetailDialog from '@/components/assessment/ItemDetailDialog';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';

const StatCard = ({ label, value, sub, tone = 'slate' }) => {
  const tones = {
    slate: 'bg-white border-slate-200 text-slate-800',
    green: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
    amber: 'bg-amber-50 border-amber-200 text-amber-800',
  };
  return (
    <div className={`rounded-xl border p-3 ${tones[tone] || tones.slate}`}>
      <p className="text-[11px] uppercase tracking-wide opacity-70 font-semibold">{label}</p>
      <p className="text-xl font-bold leading-tight mt-0.5">{value}</p>
      {sub && <p className="text-[11px] opacity-70 mt-0.5">{sub}</p>}
    </div>
  );
};

export default function AnalisisButirSoal() {
  const urlParams = new URLSearchParams(window.location.search);
  const [examId, setExamId] = useState(urlParams.get('exam_id') || '');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('semua');
  const [sortKey, setSortKey] = useState('nomor');
  const [detailItem, setDetailItem] = useState(null);
  const { teacherRecord, isTeacherLogin } = useTeacherIdentity();

  const { data: exams = [] } = useQuery({ queryKey: ['cbtExams'], queryFn: () => base44.entities.CBTExam.list('-tanggal_mulai') });
  const { data: school } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const list = await base44.entities.SchoolProfile.list(); return list[0] || null; },
  });
  const { data: subjects = [] } = useQuery({ queryKey: ['subjects'], queryFn: () => base44.entities.Subject.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });
  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });

  const { data: questions = [] } = useQuery({
    queryKey: ['cbtQuestions', examId],
    queryFn: () => base44.entities.CBTQuestion.filter({ ujian_id: examId }, 'nomor_soal'),
    enabled: !!examId,
  });
  const { data: results = [] } = useQuery({
    queryKey: ['cbtResultsAnalysis', examId],
    queryFn: () => base44.entities.CBTResult.filter({ ujian_id: examId }),
    enabled: !!examId,
  });

  const exam = exams.find((e) => e.id === examId) || null;
  const subjectName = subjects.find((s) => s.id === exam?.mata_pelajaran_id)?.nama_mapel || '';
  const className = classes.find((c) => c.id === exam?.kelas_id)?.nama_kelas || '';
  const guru = teachers.find((t) => t.id === exam?.guru_id) || (isTeacherLogin ? teacherRecord : null);
  const kurikulum = teachers.find((t) => t.tugas_tambahan === 'Waka Kurikulum') || null;

  const analysis = useMemo(
    () => analyzeExam({ exam, questions, results, students }),
    [exam, questions, results, students]
  );

  const rows = useMemo(() => {
    let list = [...analysis.items];
    if (search.trim()) list = list.filter((it) => String(it.nomor).includes(search.trim()));
    if (filterStatus !== 'semua') list = list.filter((it) => it.recommendation === filterStatus);
    if (sortKey === 'kesukaran') list.sort((a, b) => (a.p ?? 9) - (b.p ?? 9));
    else if (sortKey === 'daya') list.sort((a, b) => (b.d ?? -9) - (a.d ?? -9));
    else list.sort((a, b) => (a.nomor || 0) - (b.nomor || 0));
    return list;
  }, [analysis.items, search, filterStatus, sortKey]);

  const handlePrint = () => {
    if (!exam) return;
    openPrintWindow(buildAnalysisHtml({ exam, subjectName, className, school, guru, kurikulum, analysis }));
  };

  const handleExport = () => {
    const sheetRows = [
      ['ANALISIS BUTIR SOAL', exam?.judul_ujian || ''],
      ['Mata Pelajaran', subjectName],
      ['Kelas', className],
      ['Guru', guru?.nama || ''],
      ['Jumlah Peserta', analysis.stats.peserta],
      ['Rata-rata', analysis.stats.rataRata ?? '-'],
      ['Reliabilitas (KR-20)', ratio(analysis.reliability.value), analysis.reliability.category],
      [],
      ['No', 'Kunci', 'Benar', 'Jumlah Valid', 'P', 'Kategori Kesukaran', 'D', 'Kategori Daya Pembeda', 'r', 'Validitas', 'Rekomendasi'],
      ...analysis.items.map((it) => [
        it.nomor, it.kunci || '', it.benar, it.validCount, it.p ?? '', it.kategoriKesukaran,
        it.d ?? '', it.kategoriDayaPembeda, it.r ?? '', it.validity, it.recommendation,
      ]),
    ];
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(sheetRows);
    ws['!cols'] = [{ wch: 5 }, { wch: 8 }, { wch: 8 }, { wch: 12 }, { wch: 8 }, { wch: 18 }, { wch: 8 }, { wch: 20 }, { wch: 8 }, { wch: 16 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, ws, 'Analisis Butir');
    XLSX.writeFile(wb, `Analisis_Butir_${(exam?.judul_ujian || 'ujian').replace(/\s+/g, '_')}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-white p-4 lg:p-6">
      <div className="max-w-7xl mx-auto space-y-4">
        <PageHeader
          title="📊 Analisis Butir Soal"
          description="Hitung tingkat kesukaran, daya pembeda, distraktor, validitas, dan reliabilitas butir soal"
          actions={
            <>
              <Button variant="outline" onClick={handleExport} disabled={!exam || analysis.items.length === 0}>
                <FileSpreadsheet className="w-4 h-4 mr-2" /> Excel
              </Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handlePrint} disabled={!exam || analysis.items.length === 0}>
                <Printer className="w-4 h-4 mr-2" /> Cetak Laporan
              </Button>
            </>
          }
        />

        <div className="bg-white rounded-2xl border shadow-sm p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <Label className="text-xs font-semibold">Pilih Ujian CBT</Label>
            <Select value={examId} onValueChange={setExamId}>
              <SelectTrigger className="mt-1"><SelectValue placeholder="Pilih ujian yang sudah selesai dilaksanakan" /></SelectTrigger>
              <SelectContent className="max-h-72">
                {exams.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.judul_ujian} — {subjects.find((s) => s.id === e.mata_pelajaran_id)?.nama_mapel || '-'} ({e.status})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <div className="text-xs text-gray-500 leading-relaxed">
              <p>Peserta selesai: <b>{analysis.stats.peserta}</b></p>
              <p>Butir soal: <b>{analysis.stats.jumlahSoal}</b></p>
              <p>KMK / KKM: <b>{analysis.stats.passing}</b></p>
            </div>
          </div>
        </div>

        {!examId && (
          <div className="bg-white rounded-2xl border border-dashed p-12 text-center text-gray-500 flex flex-col items-center gap-2">
            <Activity className="w-8 h-8 text-emerald-500" />
            Pilih ujian terlebih dahulu untuk memulai analisis butir soal.
          </div>
        )}

        {examId && (
          <>
            {analysis.warnings.length > 0 && (
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 flex gap-2 text-xs text-amber-800">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>{analysis.warnings.map((w, i) => <p key={i}>{w}</p>)}</div>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
              <StatCard label="Peserta" value={analysis.stats.peserta} tone="blue" />
              <StatCard label="Jumlah Soal" value={analysis.stats.jumlahSoal} />
              <StatCard label="Rata-rata" value={analysis.stats.rataRata ?? '-'} />
              <StatCard label="Tertinggi" value={analysis.stats.tertinggi ?? '-'} tone="green" />
              <StatCard label="Terendah" value={analysis.stats.terendah ?? '-'} tone="amber" />
              <StatCard label="Std. Deviasi" value={analysis.stats.stdDev ?? '-'} />
              <StatCard label="Ketuntasan" value={pct(analysis.stats.ketuntasan)} sub={`${analysis.stats.tuntas} dari ${analysis.stats.peserta} siswa`} tone="green" />
              <StatCard label="Reliabilitas" value={ratio(analysis.reliability.value)} sub={analysis.reliability.category} tone="blue" />
            </div>

            <div className="bg-white rounded-2xl border shadow-sm p-4">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nomor soal..." className="pl-9 w-44 h-9" />
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-48 h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="semua">Semua rekomendasi</SelectItem>
                    <SelectItem value="DIPERTAHANKAN">Dipertahankan</SelectItem>
                    <SelectItem value="DIREVISI">Direvisi</SelectItem>
                    <SelectItem value="DIBUANG">Dibuang</SelectItem>
                    <SelectItem value="PERLU DITINJAU">Perlu ditinjau</SelectItem>
                    <SelectItem value="URAIAN">Uraian</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sortKey} onValueChange={setSortKey}>
                  <SelectTrigger className="w-44 h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nomor">Urut nomor soal</SelectItem>
                    <SelectItem value="kesukaran">Urut kesukaran</SelectItem>
                    <SelectItem value="daya">Urut daya pembeda</SelectItem>
                  </SelectContent>
                </Select>
                <span className="ml-auto text-xs text-gray-500">{rows.length} butir ditampilkan</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-emerald-700 text-white">
                      <th className="border border-emerald-600 px-2 py-2 w-12">No</th>
                      <th className="border border-emerald-600 px-2 py-2 text-left">Butir Soal</th>
                      <th className="border border-emerald-600 px-2 py-2 w-14">Kunci</th>
                      <th className="border border-emerald-600 px-2 py-2 w-16">Benar</th>
                      <th className="border border-emerald-600 px-2 py-2 w-32">Kesukaran</th>
                      <th className="border border-emerald-600 px-2 py-2 w-36">Daya Pembeda</th>
                      <th className="border border-emerald-600 px-2 py-2 w-28">Validitas</th>
                      <th className="border border-emerald-600 px-2 py-2 w-32">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr><td colSpan={8} className="text-center py-8 text-gray-400">DATA BELUM MEMADAI — tidak ada butir yang cocok</td></tr>
                    ) : rows.map((it) => (
                      <tr key={it.id} className="hover:bg-emerald-50/60 cursor-pointer" onClick={() => setDetailItem(it)}>
                        <td className="border border-gray-200 px-2 py-1.5 text-center font-semibold">{it.nomor}</td>
                        <td className="border border-gray-200 px-2 py-1.5 max-w-[320px] truncate text-gray-700">
                          {String(it.pertanyaan || '').replace(/<[^>]+>/g, ' ').slice(0, 90)}
                        </td>
                        <td className="border border-gray-200 px-2 py-1.5 text-center">{it.kunci || '-'}</td>
                        <td className="border border-gray-200 px-2 py-1.5 text-center">{it.benar}/{it.validCount}</td>
                        <td className="border border-gray-200 px-2 py-1.5 text-center">
                          {ratio(it.p)} <span className="text-gray-500">({it.kategoriKesukaran})</span>
                        </td>
                        <td className="border border-gray-200 px-2 py-1.5 text-center">
                          {ratio(it.d)} <span className="text-gray-500">({it.kategoriDayaPembeda})</span>
                        </td>
                        <td className="border border-gray-200 px-2 py-1.5 text-center">
                          {it.validity === 'Data Belum Memadai' ? '-' : ratio(it.r)}
                          <div className="text-[10px] text-gray-500">{it.validity}</div>
                        </td>
                        <td className="border border-gray-200 px-2 py-1.5 text-center">
                          <Badge variant="outline" className={`text-[10px] ${RECOMMENDATION_STYLE[it.recommendation] || ''}`}>{it.recommendation}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border shadow-sm p-4">
                <h3 className="text-sm font-bold text-gray-800 mb-2">Reliabilitas Instrumen</h3>
                <p className="text-xs text-gray-600">Metode: {analysis.reliability.method}</p>
                <p className="text-xs text-gray-600">Jumlah butir dikotomis: {analysis.reliability.k}</p>
                <p className="text-2xl font-bold text-emerald-700 mt-1">{ratio(analysis.reliability.value)}</p>
                <p className="text-xs text-gray-600">{analysis.reliability.category}{analysis.reliability.reason ? ` — ${analysis.reliability.reason}` : ''}</p>
              </div>
              <div className="bg-white rounded-2xl border shadow-sm p-4">
                <h3 className="text-sm font-bold text-gray-800 mb-2">Rekomendasi Kualitas Soal</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <p className="bg-green-50 border border-green-200 rounded p-2">Dipertahankan: <b>{analysis.distribution.dipertahankan}</b></p>
                  <p className="bg-amber-50 border border-amber-200 rounded p-2">Direvisi: <b>{analysis.distribution.direvisi}</b></p>
                  <p className="bg-red-50 border border-red-200 rounded p-2">Dibuang: <b>{analysis.distribution.dibuang}</b></p>
                  <p className="bg-blue-50 border border-blue-200 rounded p-2">Perlu ditinjau: <b>{analysis.distribution.ditinjau}</b></p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <ItemDetailDialog open={!!detailItem} onOpenChange={(v) => !v && setDetailItem(null)} item={detailItem} exam={exam} />
    </div>
  );
}