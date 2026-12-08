import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Pill, Flag, Award, AlertTriangle, PackageX, CheckCircle2, Clock, XCircle } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, RadialBarChart, RadialBar
} from 'recharts';

const STATUS_COLORS = {
  'Terpenuhi': '#22c55e',
  'Dalam Proses': '#f59e0b',
  'Belum': '#ef4444',
};

const PENGADUAN_COLORS = {
  'Pending': '#94a3b8',
  'Ditinjau': '#3b82f6',
  'Selesai': '#22c55e',
  'Ditolak': '#ef4444',
};

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <Card className="flex items-center gap-3 p-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 truncate">{label}</p>
        <p className="text-xl font-bold text-gray-800 leading-tight">{value}</p>
        {sub && <p className="text-xs text-gray-400 truncate">{sub}</p>}
      </div>
    </Card>
  );
}

export default function MainSummaryDashboard() {
  const { data: medicines = [] } = useQuery({
    queryKey: ['summaryMedicineStock'],
    queryFn: () => base44.entities.MedicineStock.list(),
  });
  const { data: pengaduan = [] } = useQuery({
    queryKey: ['summaryPengaduan'],
    queryFn: () => base44.entities.Pengaduan.list(),
  });
  const { data: instruments = [] } = useQuery({
    queryKey: ['summaryAccreditation'],
    queryFn: () => base44.entities.AccreditationInstrument.list(),
  });

  // ── Stok Obat ──
  const totalStock = useMemo(() => medicines.reduce((sum, m) => sum + (m.stok || 0), 0), [medicines]);
  const lowStockItems = useMemo(() => medicines.filter(m => (m.stok || 0) <= (m.stok_minimum || 0)), [medicines]);
  const today = new Date();
  const expiringSoon = useMemo(() => medicines.filter(m => {
    if (!m.tanggal_kadaluarsa) return false;
    const d = new Date(m.tanggal_kadaluarsa);
    const diff = (d - today) / (1000 * 60 * 60 * 24);
    return diff <= 30 && diff >= 0;
  }), [medicines]);
  const expired = useMemo(() => medicines.filter(m => {
    if (!m.tanggal_kadaluarsa) return false;
    return new Date(m.tanggal_kadaluarsa) < today;
  }), [medicines]);

  const stockByCategory = useMemo(() => {
    const map = {};
    medicines.forEach(m => {
      const k = m.kategori || 'Lainnya';
      map[k] = (map[k] || 0) + (m.stok || 0);
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [medicines]);

  const topStock = useMemo(() =>
    [...medicines].sort((a, b) => (b.stok || 0) - (a.stok || 0)).slice(0, 8)
      .map(m => ({ name: m.nama_obat?.length > 14 ? m.nama_obat.slice(0, 14) + '…' : m.nama_obat, stok: m.stok || 0 })),
  [medicines]);

  // ── Pengaduan ──
  const pengaduanStats = useMemo(() => {
    const counts = { 'Pending': 0, 'Ditinjau': 0, 'Selesai': 0, 'Ditolak': 0 };
    pengaduan.forEach(p => { if (counts[p.status] !== undefined) counts[p.status]++; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [pengaduan]);
  const totalPengaduan = pengaduan.length;
  const pengaduanSelesai = pengaduan.filter(p => p.status === 'Selesai').length;

  // ── Akreditasi ──
  const accStats = useMemo(() => {
    const counts = { 'Terpenuhi': 0, 'Dalam Proses': 0, 'Belum': 0 };
    instruments.forEach(i => { if (counts[i.status] !== undefined) counts[i.status]++; });
    return counts;
  }, [instruments]);
  const totalInstruments = instruments.length;
  const terpenuhi = accStats['Terpenuhi'];
  const accProgress = totalInstruments > 0 ? Math.round((terpenuhi / totalInstruments) * 100) : 0;
  const accPieData = useMemo(() =>
    Object.entries(accStats).map(([name, value]) => ({ name, value })),
  [accStats]);

  const loading = medicines === undefined || pengaduan === undefined || instruments === undefined;

  if (loading && totalStock === 0 && totalPengaduan === 0 && totalInstruments === 0) {
    return (
      <div className="mb-8">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Award className="w-5 h-5 text-blue-600" />
          </div>
          <h2 className="text-lg font-bold text-gray-800">Ringkasan Utama</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map(i => (
            <Card key={i} className="h-64 animate-pulse bg-gray-100 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2.5 mb-5">
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <Award className="w-5 h-5 text-blue-600" />
        </div>
        <h2 className="text-lg font-bold text-gray-800">Ringkasan Utama</h2>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5 mb-5">
        <StatCard icon={Pill} label="Total Stok Obat" value={totalStock} sub={`${medicines.length} jenis`} color="bg-emerald-500" />
        <StatCard icon={AlertTriangle} label="Stok Menipis" value={lowStockItems.length} sub="perlu restock" color="bg-amber-500" />
        <StatCard icon={PackageX} label="Akan Kadaluarsa" value={expiringSoon.length} sub="≤ 30 hari" color="bg-orange-500" />
        <StatCard icon={Flag} label="Total Pengaduan" value={totalPengaduan} sub={`${pengaduanSelesai} selesai`} color="bg-blue-500" />
        <StatCard icon={CheckCircle2} label="Akreditasi Terpenuhi" value={terpenuhi} sub={`dari ${totalInstruments} butir`} color="bg-green-600" />
        <StatCard icon={Award} label="Progres Akreditasi" value={`${accProgress}%`} sub="pemenuhan" color="bg-indigo-500" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Stok Obat per Kategori */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Pill className="w-4 h-4 text-emerald-600" />
              <h3 className="font-semibold text-sm text-gray-800">Stok Obat per Kategori</h3>
            </div>
            {stockByCategory.length === 0 ? (
              <EmptyState text="Belum ada data stok obat" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={stockByCategory} margin={{ top: 5, right: 5, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" name="Stok" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Status Pengaduan */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Flag className="w-4 h-4 text-blue-600" />
              <h3 className="font-semibold text-sm text-gray-800">Status Pengaduan Siswa</h3>
            </div>
            {totalPengaduan === 0 ? (
              <EmptyState text="Belum ada pengaduan" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pengaduanStats}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={2}
                  >
                    {pengaduanStats.map((entry) => (
                      <Cell key={entry.name} fill={PENGADUAN_COLORS[entry.name] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Progres Akreditasi */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Award className="w-4 h-4 text-indigo-600" />
              <h3 className="font-semibold text-sm text-gray-800">Progres Akreditasi Sekolah</h3>
            </div>
            {totalInstruments === 0 ? (
              <EmptyState text="Belum ada instrumen akreditasi" />
            ) : (
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={140}>
                  <RadialBarChart
                    innerRadius="70%"
                    outerRadius="100%"
                    data={[{ name: 'Progres', value: accProgress, fill: '#6366f1' }]}
                    startAngle={90}
                    endAngle={90 - (accProgress / 100) * 360}
                  >
                    <RadialBar background dataKey="value" cornerRadius={10} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="-mt-[88px] text-center pointer-events-none">
                  <p className="text-2xl font-bold text-gray-800">{accProgress}%</p>
                  <p className="text-xs text-gray-400">Terpenuhi</p>
                </div>
                <div className="flex flex-wrap justify-center gap-3 mt-6 text-xs">
                  <LegendItem color={STATUS_COLORS['Terpenuhi']} label="Terpenuhi" value={accStats['Terpenuhi']} />
                  <LegendItem color={STATUS_COLORS['Dalam Proses']} label="Dalam Proses" value={accStats['Dalam Proses']} />
                  <LegendItem color={STATUS_COLORS['Belum']} label="Belum" value={accStats['Belum']} />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Stok Obat */}
      {topStock.length > 0 && (
        <Card className="mt-5 rounded-2xl">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Pill className="w-4 h-4 text-emerald-600" />
              <h3 className="font-semibold text-sm text-gray-800">Stok Obat Tertinggi</h3>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topStock} layout="vertical" margin={{ top: 5, right: 10, left: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
                <Tooltip />
                <Bar dataKey="stok" name="Stok" fill="#10b981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function LegendItem({ color, label, value }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
      <span className="text-gray-600">{label}</span>
      <span className="font-semibold text-gray-800">{value}</span>
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="h-[220px] flex flex-col items-center justify-center text-gray-400">
      <CheckCircle2 className="w-8 h-8 mb-2 opacity-40" />
      <p className="text-xs">{text}</p>
    </div>
  );
}