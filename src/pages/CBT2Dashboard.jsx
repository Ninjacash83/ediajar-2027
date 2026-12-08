import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Database, FileText, Users, Activity, CalendarClock, Target, ArrowRight } from 'lucide-react';

const StatCard = ({ icon: Icon, label, value, tone }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-4">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs font-medium text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${tone}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  </div>
);

export default function CBT2Dashboard() {
  const { data: bankCount = 0 } = useQuery({
    queryKey: ['cbt2BankCount'],
    queryFn: () => base44.entities.CBTBankQuestion.count({}),
  });

  const { data: exams = [] } = useQuery({
    queryKey: ['cbt2DashboardExams'],
    queryFn: async () => {
      const res = await base44.entities.CBTExam.list({ sort: '-created_date', limit: 200 });
      return res.items || [];
    },
  });

  const { data: results = [] } = useQuery({
    queryKey: ['cbt2DashboardResults'],
    queryFn: async () => {
      const res = await base44.entities.CBTResult.list({ sort: '-created_date', limit: 300 });
      return res.items || [];
    },
  });

  const stats = useMemo(() => {
    const now = Date.now();
    const aktif = exams.filter((e) => e.status === 'Aktif').length;
    const terjadwal = exams.filter((e) => e.tanggal_mulai && new Date(e.tanggal_mulai).getTime() > now && e.status !== 'Selesai' && e.status !== 'Ditutup').length;
    const selesai = results.filter((r) => r.status === 'Selesai');
    const rata = selesai.length ? selesai.reduce((s, r) => s + (Number(r.nilai) || 0), 0) / selesai.length : 0;
    return { aktif, terjadwal, peserta: results.length, rata };
  }, [exams, results]);

  const rekap = useMemo(() => {
    const byExam = {};
    results.forEach((r) => {
      if (!r.ujian_id) return;
      byExam[r.ujian_id] = byExam[r.ujian_id] || [];
      byExam[r.ujian_id].push(Number(r.nilai) || 0);
    });
    return exams
      .map((e) => {
        const nilai = byExam[e.id] || [];
        const rata = nilai.length ? nilai.reduce((a, b) => a + b, 0) / nilai.length : 0;
        const lulus = nilai.filter((n) => n >= (Number(e.passing_grade) || 75)).length;
        return {
          id: e.id,
          judul: e.judul_ujian,
          status: e.status,
          peserta: nilai.length,
          rata: Math.round(rata * 10) / 10,
          tertinggi: nilai.length ? Math.max(...nilai) : 0,
          ketuntasan: nilai.length ? Math.round((lulus / nilai.length) * 100) : 0,
        };
      })
      .filter((e) => e.peserta > 0)
      .sort((a, b) => b.peserta - a.peserta)
      .slice(0, 6);
  }, [exams, results]);

  const chartData = rekap.map((r) => ({ name: r.judul?.length > 18 ? `${r.judul.slice(0, 18)}…` : r.judul, rata: r.rata }));

  const aktivitas = useMemo(
    () => [...results].sort((a, b) => new Date(b.waktu_selesai || b.updated_date || 0) - new Date(a.waktu_selesai || a.updated_date || 0)).slice(0, 6),
    [results]
  );

  const judulUjian = (id) => exams.find((e) => e.id === id)?.judul_ujian || 'Ujian';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard CBT 2.0</h1>
        <p className="text-sm text-gray-600 mt-1">Ringkasan bank soal, ujian, dan hasil pengerjaan peserta.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard icon={Database} label="Bank Soal" value={bankCount} tone="bg-indigo-50 text-indigo-600" />
        <StatCard icon={FileText} label="Total Ujian" value={exams.length} tone="bg-blue-50 text-blue-600" />
        <StatCard icon={Activity} label="Ujian Aktif" value={stats.aktif} tone="bg-emerald-50 text-emerald-600" />
        <StatCard icon={CalendarClock} label="Ujian Terjadwal" value={stats.terjadwal} tone="bg-amber-50 text-amber-600" />
        <StatCard icon={Users} label="Peserta Ujian" value={stats.peserta} tone="bg-purple-50 text-purple-600" />
        <StatCard icon={Target} label="Rata-rata Nilai" value={stats.rata ? stats.rata.toFixed(1) : '—'} tone="bg-rose-50 text-rose-600" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <Card className="xl:col-span-2">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold text-gray-700">Rata-rata Nilai per Ujian</CardTitle></CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-sm text-gray-500">Belum ada hasil ujian.</div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef2f7" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => [`${v}`, 'Rata-rata']} />
                    <Bar dataKey="rata" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold text-gray-700">Aktivitas Terbaru</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {aktivitas.length === 0 ? (
              <p className="text-sm text-gray-500 py-6 text-center">Belum ada aktivitas.</p>
            ) : (
              aktivitas.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-2 border-b border-gray-100 last:border-0 pb-2 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-sm text-gray-800 truncate">{judulUjian(a.ujian_id)}</p>
                    <p className="text-xs text-gray-500">{a.status} · nilai {a.nilai ?? '-'}</p>
                  </div>
                  <Badge variant="outline" className="flex-shrink-0">{a.status === 'Selesai' ? 'Selesai' : 'Proses'}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold text-gray-700">Rekap Hasil Ujian</CardTitle>
          <Link to="/CBTResults" className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
            Lihat semua <ArrowRight className="w-3 h-3" />
          </Link>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {rekap.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">Belum ada peserta yang menyelesaikan ujian.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                  <th className="py-2 pr-3 font-medium">Ujian</th>
                  <th className="py-2 px-3 font-medium">Peserta</th>
                  <th className="py-2 px-3 font-medium">Rata-rata</th>
                  <th className="py-2 px-3 font-medium">Tertinggi</th>
                  <th className="py-2 px-3 font-medium">Ketuntasan</th>
                </tr>
              </thead>
              <tbody>
                {rekap.map((r) => (
                  <tr key={r.id} className="border-b border-gray-50 last:border-0">
                    <td className="py-2 pr-3 text-gray-800">{r.judul}</td>
                    <td className="py-2 px-3 text-gray-700">{r.peserta}</td>
                    <td className="py-2 px-3 text-gray-700">{r.rata}</td>
                    <td className="py-2 px-3 text-gray-700">{r.tertinggi}</td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500" style={{ width: `${r.ketuntasan}%` }} />
                        </div>
                        <span className="text-xs text-gray-600">{r.ketuntasan}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}