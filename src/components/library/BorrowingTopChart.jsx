import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Users, GraduationCap } from 'lucide-react';

export default function BorrowingTopChart({ borrowings, members, students, classes }) {
  const [tab, setTab] = useState('siswa'); // 'siswa' | 'kelas'

  // Hitung peminjam per siswa
  const topSiswa = useMemo(() => {
    const counts = {};
    borrowings.forEach(b => {
      const member = members.find(m => m.id === b.anggota_id);
      if (!member || member.tipe_anggota !== 'Siswa') return;
      const siswaId = member.siswa_id;
      counts[siswaId] = (counts[siswaId] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([siswaId, total]) => {
        const siswa = students.find(s => s.id === siswaId);
        const kelas = classes.find(k => k.id === siswa?.kelas_id);
        return { siswaId, nama: siswa?.nama || '-', kelas: kelas?.nama_kelas || '-', total };
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }, [borrowings, members, students, classes]);

  // Hitung peminjam per kelas
  const topKelas = useMemo(() => {
    const counts = {};
    borrowings.forEach(b => {
      const member = members.find(m => m.id === b.anggota_id);
      if (!member || member.tipe_anggota !== 'Siswa') return;
      const siswa = students.find(s => s.id === member.siswa_id);
      const kelas = classes.find(k => k.id === siswa?.kelas_id);
      const kelasNama = kelas?.nama_kelas || 'Tidak Diketahui';
      counts[kelasNama] = (counts[kelasNama] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([nama, total]) => ({ nama, total }))
      .sort((a, b) => b.total - a.total);
  }, [borrowings, members, students, classes]);

  const data = tab === 'siswa' ? topSiswa : topKelas;
  const maxVal = data[0]?.total || 1;

  const medalColors = ['text-yellow-500', 'text-gray-400', 'text-amber-600'];
  const medalEmoji = ['🥇', '🥈', '🥉'];

  return (
    <Card className="shadow-sm border border-gray-100">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="text-base font-bold text-gray-800 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Peminjam Terbanyak
          </CardTitle>
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setTab('siswa')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${tab === 'siswa' ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Per Siswa
            </button>
            <button
              onClick={() => setTab('kelas')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${tab === 'kelas' ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <Users className="w-3.5 h-3.5" />
              Per Kelas
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="text-center text-gray-400 py-6 text-sm">Belum ada data peminjaman siswa</p>
        ) : (
          <div className="space-y-2">
            {data.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3">
                {/* Rank */}
                <div className="w-8 text-center flex-shrink-0">
                  {idx < 3
                    ? <span className="text-lg">{medalEmoji[idx]}</span>
                    : <span className="text-xs font-bold text-gray-400 w-8 text-center">#{idx + 1}</span>
                  }
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-semibold text-gray-800 truncate">{item.nama}</span>
                    <span className="text-sm font-bold text-blue-700 ml-2 flex-shrink-0">{item.total}x</span>
                  </div>
                  {tab === 'siswa' && (
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs px-1.5 py-0">{item.kelas}</Badge>
                    </div>
                  )}
                  {/* Bar */}
                  <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${idx === 0 ? 'bg-yellow-400' : idx === 1 ? 'bg-gray-400' : idx === 2 ? 'bg-amber-500' : 'bg-blue-400'}`}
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