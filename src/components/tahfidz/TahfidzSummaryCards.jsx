import React, { useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Award, Activity } from 'lucide-react';

const NILAI_OPTIONS = [
  { value: 'Mumtaz', label: 'Mumtaz', color: 'bg-emerald-500', ring: 'ring-emerald-200', soft: 'bg-emerald-50 text-emerald-700' },
  { value: 'Jayyid Jiddan', label: 'Jayyid Jiddan', color: 'bg-teal-500', ring: 'ring-teal-200', soft: 'bg-teal-50 text-teal-700' },
  { value: 'Jayyid', label: 'Jayyid', color: 'bg-cyan-500', ring: 'ring-cyan-200', soft: 'bg-cyan-50 text-cyan-700' },
  { value: 'Maqbul', label: 'Maqbul', color: 'bg-amber-500', ring: 'ring-amber-200', soft: 'bg-amber-50 text-amber-700' },
];

const STATUS_OPTIONS = [
  { value: 'Lancar', label: 'Lancar', color: 'bg-green-500', ring: 'ring-green-200', soft: 'bg-green-50 text-green-700' },
  { value: 'Cukup Lancar', label: 'Cukup Lancar', color: 'bg-yellow-500', ring: 'ring-yellow-200', soft: 'bg-yellow-50 text-yellow-700' },
  { value: 'Belum Lancar', label: 'Belum Lancar', color: 'bg-red-500', ring: 'ring-red-200', soft: 'bg-red-50 text-red-700' },
  { value: 'Murojaah', label: 'Murojaah', color: 'bg-blue-500', ring: 'ring-blue-200', soft: 'bg-blue-50 text-blue-700' },
];

export default function TahfidzSummaryCards({ data }) {
  const { nilaiCounts, statusCounts, totalSiswa } = useMemo(() => {
    const uniqueSiswa = new Set();
    const nilaiCounts = {};
    const statusCounts = {};
    NILAI_OPTIONS.forEach(o => (nilaiCounts[o.value] = new Set()));
    STATUS_OPTIONS.forEach(o => (statusCounts[o.value] = new Set()));

    data.forEach(h => {
      if (!h.siswa_id) return;
      uniqueSiswa.add(h.siswa_id);
      if (h.nilai && nilaiCounts[h.nilai]) nilaiCounts[h.nilai].add(h.siswa_id);
      if (h.status && statusCounts[h.status]) statusCounts[h.status].add(h.siswa_id);
    });

    return {
      nilaiCounts: Object.fromEntries(Object.entries(nilaiCounts).map(([k, v]) => [k, v.size])),
      statusCounts: Object.fromEntries(Object.entries(statusCounts).map(([k, v]) => [k, v.size])),
      totalSiswa: uniqueSiswa.size,
    };
  }, [data]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
      {/* Card ringkasan nilai */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              <Award className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-800">Jumlah Siswa berdasarkan Nilai</h3>
              <p className="text-xs text-gray-500">Total {totalSiswa} siswa unik</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {NILAI_OPTIONS.map(o => (
              <div key={o.value} className={`rounded-xl ${o.soft} p-3 ring-1 ${o.ring}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`inline-block w-2.5 h-2.5 rounded-full ${o.color}`} />
                  <span className="text-xs font-semibold">{o.label}</span>
                </div>
                <p className="text-2xl font-bold leading-none">{nilaiCounts[o.value] || 0}</p>
                <p className="text-[10px] opacity-70 mt-0.5">siswa</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Card ringkasan status kelancaran */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <Activity className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-800">Jumlah Siswa berdasarkan Status Kelancaran</h3>
              <p className="text-xs text-gray-500">Total {totalSiswa} siswa unik</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {STATUS_OPTIONS.map(o => (
              <div key={o.value} className={`rounded-xl ${o.soft} p-3 ring-1 ${o.ring}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`inline-block w-2.5 h-2.5 rounded-full ${o.color}`} />
                  <span className="text-xs font-semibold">{o.label}</span>
                </div>
                <p className="text-2xl font-bold leading-none">{statusCounts[o.value] || 0}</p>
                <p className="text-[10px] opacity-70 mt-0.5">siswa</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}