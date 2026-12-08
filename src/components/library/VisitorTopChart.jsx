import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Users, GraduationCap } from 'lucide-react';

export default function VisitorTopChart({ visitors }) {
  const [tab, setTab] = useState('siswa');

  const topSiswa = useMemo(() => {
    const counts = {};
    visitors.filter(v => v.tipe_pengunjung === 'Siswa').forEach(v => {
      const key = v.nama?.trim() || '-';
      if (!counts[key]) counts[key] = { nama: key, kelas: v.kelas || '-', total: 0 };
      counts[key].total++;
    });
    return Object.values(counts).sort((a, b) => b.total - a.total).slice(0, 10);
  }, [visitors]);

  const topKelas = useMemo(() => {
    const counts = {};
    visitors.filter(v => v.tipe_pengunjung === 'Siswa' && v.kelas).forEach(v => {
      const key = v.kelas?.trim() || 'Tidak Diketahui';
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([nama, total]) => ({ nama, total }))
      .sort((a, b) => b.total - a.total);
  }, [visitors]);

  const data = tab === 'siswa' ? topSiswa : topKelas;
  const maxVal = data[0]?.total || 1;
  const medalEmoji = ['🥇', '🥈', '🥉'];
  const barColors = ['bg-yellow-400', 'bg-gray-400', 'bg-amber-500'];

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-base font-bold text-gray-800 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Pengunjung Terbanyak
          </CardTitle>
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setTab('siswa')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${tab === 'siswa' ? 'bg-white shadow text-teal-700' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <GraduationCap className="w-3.5 h-3.5" /> Per Siswa
            </button>
            <button
              onClick={() => setTab('kelas')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${tab === 'kelas' ? 'bg-white shadow text-teal-700' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <Users className="w-3.5 h-3.5" /> Per Kelas
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="text-center text-gray-400 py-6 text-sm">Belum ada data kunjungan siswa</p>
        ) : (
          <div className="space-y-2">
            {data.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-8 text-center flex-shrink-0">
                  {idx < 3
                    ? <span className="text-lg">{medalEmoji[idx]}</span>
                    : <span className="text-xs font-bold text-gray-400">#{idx + 1}</span>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-semibold text-gray-800 truncate">{item.nama}</span>
                    <span className="text-sm font-bold text-teal-700 ml-2 flex-shrink-0">{item.total}x</span>
                  </div>
                  {tab === 'siswa' && item.kelas !== '-' && (
                    <Badge variant="secondary" className="text-xs px-1.5 py-0 mb-0.5">{item.kelas}</Badge>
                  )}
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mt-1">
                    <div
                      className={`h-full rounded-full ${barColors[idx] || 'bg-teal-400'}`}
                      style={{ width: `${(item.total / maxVal) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}