import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileDown, Printer, BarChart3 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useAnakSholeh from '@/components/anaksholeh/useAnakSholeh';
import AnakSholehHeader from '@/components/anaksholeh/AnakSholehHeader';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { rangeFor, isApproved, inRange, programStats, progressOf } from '@/lib/anaksholeh/progress';

export default function AnakSholehLaporan() {
  const as = useAnakSholeh();
  const [mode, setMode] = useState('bulanan');
  const [kelasFilter, setKelasFilter] = useState('all');
  const range = rangeFor(mode);

  const { data: logs = [] } = useQuery({
    queryKey: ['report-logs', as.me?.id, kelasFilter, range.start, range.end, as.isTeacher],
    queryFn: async () => {
      const query = { tanggal: { $gte: range.start, $lte: range.end } };
      if (as.isStudent && as.me?.id) query.siswa_id = as.me.id;
      if (as.isTeacher && kelasFilter !== 'all') query.kelas_id = kelasFilter;
      return (await base44.entities.KAIHActivityLog.filter(query, { sort: '-tanggal', limit: 500 }))?.items || [];
    },
    enabled: as.isTeacher || !!as.me?.id,
  });

  const { data: reflections = [] } = useQuery({
    queryKey: ['report-reflections', as.me?.id, kelasFilter, as.isTeacher],
    queryFn: async () => {
      const query = {};
      if (as.isStudent && as.me?.id) query.siswa_id = as.me.id;
      return (await base44.entities.KAIHReflection.filter(query, { sort: '-tanggal', limit: 300 }))?.items || [];
    },
    enabled: as.isTeacher || !!as.me?.id,
  });

  const habitRows = useMemo(() => as.habits.map((h) => {
    const done = logs.filter((l) => isApproved(l) && l.habit_kode === h.kode).length;
    return { habit: h, done, target: h.target_mingguan || 0, pct: progressOf(done, h.target_mingguan) };
  }), [logs, as.habits]);

  const perStudent = useMemo(() => {
    const map = new Map();
    logs.forEach((l) => {
      const key = l.siswa_id || l.siswa_nama;
      if (!map.has(key)) map.set(key, { nama: l.siswa_nama, kelas: l.kelas_nama || '', approved: 0, pending: 0 });
      const row = map.get(key);
      if (isApproved(l)) row.approved += 1;
      else if (l.status === 'Pending Ortu' || l.status === 'Pending Guru') row.pending += 1;
    });
    return [...map.values()].sort((a, b) => b.approved - a.approved);
  }, [logs]);

  const approved = logs.filter(isApproved).length;
  const pending = logs.filter((l) => l.status === 'Pending Ortu' || l.status === 'Pending Guru').length;
  const periodLabel = `${range.start} s.d. ${range.end}`;

  const buildHtml = () => {
    const rows = habitRows.map((r) => `<tr><td>${r.habit.urutan}. ${r.habit.nama}</td><td style="text-align:center">${r.done}</td><td style="text-align:center">${r.target || '-'}</td><td style="text-align:center">${r.pct === null ? '-' : r.pct + '%'}</td></tr>`).join('');
    const studentRows = perStudent.map((s) => `<tr><td>${s.nama}</td><td>${s.kelas}</td><td style="text-align:center">${s.approved}</td><td style="text-align:center">${s.pending}</td></tr>`).join('');
    return `<!doctype html><html><head><meta charset="utf-8"><title>Laporan 7 KAIH</title>
    <style>body{font-family:Arial,sans-serif;padding:24px;color:#111}h1{font-size:18px;margin:0}h2{font-size:14px;margin:18px 0 6px}p{font-size:11px;color:#555}table{width:100%;border-collapse:collapse;font-size:11px;margin-bottom:12px}th,td{border:1px solid #cbd5e1;padding:5px 6px;text-align:left}th{background:#ecfdf5}</style>
    </head><body>
    <h1>Laporan 7 KAIH & LKS Digital — ANAK SHOLEH</h1>
    <p>${as.schoolProfile?.nama_sekolah || ''} · ${as.isStudent ? `Siswa: ${as.me?.nama || '-'} (${as.kelasNama || '-'})` : `Kelas: ${kelasFilter === 'all' ? 'Semua kelas' : as.classes.find((c) => c.id === kelasFilter)?.nama_kelas || '-'}`}</p>
    <p>Periode ${mode}: ${periodLabel} · Tahun pelajaran ${as.tahunAjaran || '-'} · Semester ${as.semester}</p>
    <h2>Rekap Kebiasaan</h2>
    <table><thead><tr><th>Kebiasaan</th><th>Aktivitas Terverifikasi</th><th>Target/Minggu</th><th>Progress</th></tr></thead><tbody>${rows}</tbody></table>
    <h2>Statistik Verifikasi</h2>
    <table><thead><tr><th>Status</th><th>Jumlah</th></tr></thead><tbody>
      <tr><td>Terverifikasi (Approved)</td><td>${approved}</td></tr>
      <tr><td>Menunggu verifikasi</td><td>${pending}</td></tr>
      <tr><td>Jurnal refleksi</td><td>${reflections.length}</td></tr>
    </tbody></table>
    ${perStudent.length > 0 && !as.isStudent ? `<h2>Rekap per Siswa</h2><table><thead><tr><th>Nama</th><th>Kelas</th><th>Terverifikasi</th><th>Menunggu</th></tr></thead><tbody>${studentRows}</tbody></table>` : ''}
    <p style="margin-top:16px">Persentase merupakan indikator konsistensi aktivitas, bukan ukuran mutlak akhlak, iman, atau kualitas pribadi siswa.</p>
    </body></html>`;
  };

  const print = () => {
    const w = window.open('', '_blank', 'width=900,height=700');
    if (!w) return;
    w.document.write(buildHtml());
    w.document.close();
    w.focus();
    w.print();
  };

  const exportCsv = () => {
    const lines = [
      ['Kebiasaan', 'Aktivitas Terverifikasi', 'Target per Minggu', 'Progress'],
      ...habitRows.map((r) => [r.habit.nama, r.done, r.target, r.pct === null ? '' : `${r.pct}%`]),
      [],
      ['Status', 'Jumlah'],
      ['Terverifikasi', approved],
      ['Menunggu', pending],
      ['Jurnal Refleksi', reflections.length],
    ];
    const csv = lines.map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-7kaih-${mode}-${range.start}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-3 pb-10">
      <AnakSholehHeader
        icon={BarChart3}
        accent="from-blue-700 to-indigo-600"
        label="Anak Sholeh · Laporan Terintegrasi"
        title="Laporan 7 KAIH & LKS"
        description={`${as.isStudent ? as.me?.nama || '-' : 'Rekap kelas & sekolah'} · ${periodLabel}`}
      />

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-100 bg-white p-2.5 shadow-sm">
        <Select value={mode} onValueChange={setMode}>
          <SelectTrigger className="h-8 w-32 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="mingguan">Mingguan</SelectItem>
            <SelectItem value="bulanan">Bulanan</SelectItem>
            <SelectItem value="semester">Semester</SelectItem>
            <SelectItem value="tahunan">Tahunan</SelectItem>
          </SelectContent>
        </Select>
        {as.isTeacher && (
          <Select value={kelasFilter} onValueChange={setKelasFilter}>
            <SelectTrigger className="h-8 w-40 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua kelas</SelectItem>
              {as.classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        <button onClick={print} className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-sm font-bold text-white">
          <Printer className="h-3.5 w-3.5" /> Cetak / PDF
        </button>
        <button onClick={exportCsv} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-sm font-bold text-white">
          <FileDown className="h-3.5 w-3.5" /> Excel/CSV
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Kpi label="Terverifikasi" value={approved} tone="bg-emerald-50 text-emerald-700" />
        <Kpi label="Menunggu" value={pending} tone="bg-amber-50 text-amber-700" />
        <Kpi label="Jurnal" value={reflections.length} tone="bg-violet-50 text-violet-700" />
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <p className="mb-2 flex items-center gap-1.5 text-base font-bold text-gray-800">
          <BarChart3 className="h-4 w-4 text-blue-600" /> Rekap per Kebiasaan
        </p>
        <div className="space-y-1.5">
          {habitRows.map((r) => (
            <div key={r.habit.kode}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-slate-700">{r.habit.urutan}. {r.habit.nama}</span>
                <span className="font-bold text-slate-500">
                  {r.pct === null ? `${r.done} aktivitas` : `${r.done}/${r.target} · ${r.pct}%`}
                </span>
              </div>
              <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-blue-500" style={{ width: `${r.pct || 0}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <p className="mb-2 text-base font-bold text-gray-800">Rekap Program LKS</p>
        <div className="space-y-1.5">
          {as.programs.map((p) => {
            const s = programStats(logs, p, range);
            return (
              <div key={p.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-2 py-1.5">
                <span className="text-sm font-bold text-slate-700">{p.nama}</span>
                <span className="text-xs font-bold text-slate-500">
                  {s.done} terverifikasi · {s.pending} menunggu
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {perStudent.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="mb-2 text-base font-bold text-gray-800">Rekap per Siswa</p>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-400">
                <th className="py-1.5">Nama</th>
                <th className="py-1.5">Kelas</th>
                <th className="py-1.5 text-center">Terverifikasi</th>
                <th className="py-1.5 text-center">Menunggu</th>
              </tr>
            </thead>
            <tbody>
              {perStudent.map((s) => (
                <tr key={s.nama} className="border-b border-slate-50 last:border-0">
                  <td className="py-1.5 font-semibold text-slate-700">{s.nama}</td>
                  <td className="py-1.5 text-slate-500">{s.kelas || '-'}</td>
                  <td className="py-1.5 text-center font-bold text-emerald-600">{s.approved}</td>
                  <td className="py-1.5 text-center font-bold text-amber-600">{s.pending}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="rounded-xl bg-blue-50 p-2 text-xs text-blue-700">
        Persentase merupakan indikator konsistensi aktivitas, bukan ukuran mutlak akhlak, iman, atau kualitas pribadi siswa. Aktivitas ibadah tidak dijadikan kompetisi antarsiswa.
      </p>
    </div>
  );
}

function Kpi({ label, value, tone }) {
  return (
    <div className={`rounded-xl border border-gray-100 p-4 ${tone}`}>
      <p className="text-lg font-extrabold leading-none">{value}</p>
      <p className="mt-1 text-xs font-bold">{label}</p>
    </div>
  );
}