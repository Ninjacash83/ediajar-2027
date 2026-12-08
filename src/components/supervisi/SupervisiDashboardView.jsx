import React, { useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Users, UserCheck, UserX, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useSupervisiRecords } from '@/hooks/useSupervisiData';
import { INSTRUMENTS, isSubmittedStatus } from '@/lib/supervisi/instruments';
import { computeScores, indicatorKey } from '@/lib/supervisi/scoring';
import { formatTanggal } from '@/lib/supervisi/format';
import { PredicateBadge } from './StatusBadge';

function Stat({ icon: Icon, label, value, color }) {
  return (
    <Card className="rounded-2xl"><CardContent className="p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}><Icon className="w-5 h-5" /></div>
      <div><p className="text-xs text-gray-500">{label}</p><p className="text-xl font-bold">{value}</p></div>
    </CardContent></Card>
  );
}

export default function SupervisiDashboardView() {
  const sup = useSupervisiRecords('supervision');
  const peer = useSupervisiRecords('peer');
  const d = sup.d;
  const cfg = INSTRUMENTS.supervision;
  const [pick, setPick] = useState('');

  const stats = useMemo(() => {
    const done = sup.records.filter((r) => isSubmittedStatus(r.status));
    const guruList = d.teachers.filter((t) => t.jabatan === 'Guru' && t.status_aktif !== false);
    const supervised = new Set(done.map((r) => r.teacher_id));
    const calcs = done.map((r) => computeScores(cfg, r.scores));
    const avg = calcs.length ? Math.round((calcs.reduce((a, c) => a + c.final, 0) / calcs.length) * 100) / 100 : 0;
    const pred = { 'Sangat Baik': 0, Baik: 0, Cukup: 0, 'Perlu Bimbingan': 0 };
    calcs.forEach((c) => { pred[c.predicate] += 1; });
    const aspects = cfg.sections.map((s) => {
      const pct = calcs.length ? calcs.reduce((a, c) => a + (c.sectionScores[s.id].score / c.sectionScores[s.id].max) * 100, 0) / calcs.length : 0;
      return { name: s.short, persen: Math.round(pct * 10) / 10 };
    });
    const ind = [];
    cfg.sections.forEach((s) => s.indicators.forEach((t, i) => {
      const vals = done.map((r) => Number(r.scores?.[indicatorKey(s.id, i + 1)]?.score)).filter((v) => v >= 1);
      if (vals.length) ind.push({ label: `${s.id}.${i + 1}`, text: t, avg: vals.reduce((a, b) => a + b, 0) / vals.length });
    }));
    ind.sort((a, b) => b.avg - a.avg);
    return { total: guruList.length, supervisedCount: guruList.filter((t) => supervised.has(t.id)).length, avg, pred, aspects, strong: ind.slice(0, 5), weak: [...ind].reverse().slice(0, 5), done };
  }, [sup.records, d.teachers, cfg]);

  if (sup.isLoading || peer.isLoading || d.loading) return <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>;

  const history = (stats.done || []).filter((r) => !pick || r.teacher_id === pick).sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)));
  const peerDone = peer.records.filter((r) => isSubmittedStatus(r.status)).sort((a, b) => String(b.tanggal).localeCompare(String(a.tanggal)));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {d.isAdmin && <Stat icon={Users} label="Jumlah Guru" value={stats.total} color="bg-blue-100 text-blue-600" />}
        {d.isAdmin && <Stat icon={UserCheck} label="Sudah Disupervisi" value={stats.supervisedCount} color="bg-emerald-100 text-emerald-600" />}
        {d.isAdmin && <Stat icon={UserX} label="Belum Disupervisi" value={Math.max(0, stats.total - stats.supervisedCount)} color="bg-orange-100 text-orange-600" />}
        <Stat icon={TrendingUp} label="Rata-rata Nilai" value={stats.avg} color="bg-purple-100 text-purple-600" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(stats.pred).map(([k, v]) => (
          <Card key={k} className="rounded-2xl"><CardContent className="p-4"><PredicateBadge predicate={k} /><p className="text-2xl font-bold mt-2">{v}</p></CardContent></Card>
        ))}
      </div>

      <Card className="rounded-2xl"><CardContent className="p-4">
        <h3 className="font-bold text-gray-800 mb-3">Rata-rata Setiap Aspek (% dari skor maksimal)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.aspects}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="persen" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent></Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[['Indikator Terkuat', stats.strong, 'text-emerald-700'], ['Indikator yang Perlu Dikembangkan', stats.weak, 'text-orange-700']].map(([title, rows, cls]) => (
          <Card key={title} className="rounded-2xl"><CardContent className="p-4 space-y-2">
            <h3 className={`font-bold ${cls}`}>{title}</h3>
            {rows.length === 0 && <p className="text-sm text-gray-500">Belum ada data supervisi yang diajukan.</p>}
            {rows.map((r) => (
              <div key={r.label} className="flex gap-2 text-sm border-t pt-2">
                <span className="font-semibold w-10 shrink-0">{r.label}</span>
                <span className="flex-1">{r.text}</span>
                <span className="font-bold">{r.avg.toFixed(2)}</span>
              </div>
            ))}
          </CardContent></Card>
        ))}
      </div>

      <Card className="rounded-2xl"><CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-bold text-gray-800">Histori Supervisi {d.isAdmin ? 'per Guru' : ''}</h3>
          {d.isAdmin && (
            <select className="h-9 rounded-md border px-3 text-sm bg-white" value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="">Semua guru</option>
              {d.teachers.map((t) => <option key={t.id} value={t.id}>{t.nama}</option>)}
            </select>
          )}
        </div>
        {history.length === 0 ? <p className="text-sm text-gray-500">Belum ada histori.</p> : history.map((r) => (
          <div key={r.id} className="flex items-center gap-3 text-sm border-t pt-2 flex-wrap">
            <span className="font-medium flex-1 min-w-[140px]">{d.teacherName(r.teacher_id)}</span>
            <span className="text-gray-500">{formatTanggal(r.tanggal)}</span>
            <span className="font-bold">{r.final_score}</span><PredicateBadge predicate={r.predicate} />
          </div>
        ))}
      </CardContent></Card>

      <Card className="rounded-2xl"><CardContent className="p-4 space-y-3">
        <h3 className="font-bold text-gray-800">Histori Observasi Sejawat</h3>
        {peerDone.length === 0 ? <p className="text-sm text-gray-500">Belum ada histori.</p> : peerDone.map((r) => (
          <div key={r.id} className="flex items-center gap-3 text-sm border-t pt-2 flex-wrap">
            <span className="font-medium flex-1 min-w-[140px]">{d.teacherName(r.observed_teacher_id)} <span className="text-xs text-gray-500">oleh {d.teacherName(r.observer_teacher_id)}</span></span>
            <span className="text-gray-500">{formatTanggal(r.tanggal)}</span>
            <span className="font-bold">{r.final_score}</span>
          </div>
        ))}
      </CardContent></Card>
    </div>
  );
}