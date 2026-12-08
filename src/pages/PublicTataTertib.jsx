import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, ScrollText } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function PublicTataTertib() {
  const { schoolWord } = useSchoolTerminology();
  const [filterTingkat, setFilterTingkat] = useState('all');

  const { data: rules = [], isLoading } = useQuery({
    queryKey: ['tataTertib-public'],
    queryFn: () => base44.entities.TataTertib.list(),
  });

  const filtered = rules
    .filter(r => filterTingkat === 'all' || r.tingkat === filterTingkat)
    .sort((a, b) => b.poin - a.poin);

  const tingkatColors = {
    'Ringan': 'bg-blue-100 text-blue-700',
    'Sedang': 'bg-yellow-100 text-yellow-700',
    'Berat': 'bg-red-100 text-red-700',
  };

  const kategoriColors = {
    'Kedisiplinan': 'bg-purple-100 text-purple-700',
    'Ketertiban': 'bg-blue-100 text-blue-700',
    'Kebersihan': 'bg-green-100 text-green-700',
    'Kesopanan': 'bg-pink-100 text-pink-700',
    'Keamanan': 'bg-red-100 text-red-700',
    'Akademik': 'bg-indigo-100 text-indigo-700',
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-500 to-rose-600 px-4 pt-10 pb-6 text-white">
        <Link to="/StudentDashboard" className="inline-flex items-center gap-1 text-white/80 text-sm mb-4 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
            <ScrollText className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{`Tata Tertib ${schoolWord}`}</h1>
            <p className="text-white/70 text-sm">Daftar peraturan & poin pelanggaran</p>
          </div>
        </div>
      </div>

      <div className="px-4 mt-4">
        <Select value={filterTingkat} onValueChange={setFilterTingkat}>
          <SelectTrigger className="w-full bg-white">
            <SelectValue placeholder="Filter Tingkat" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Tingkat</SelectItem>
            <SelectItem value="Ringan">Ringan</SelectItem>
            <SelectItem value="Sedang">Sedang</SelectItem>
            <SelectItem value="Berat">Berat</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="px-4 mt-4 space-y-3">
        {isLoading ? (
          <p className="text-center text-gray-400 py-10">Memuat data...</p>
        ) : filtered.length === 0 ? (
          <p className="text-center text-gray-400 py-10">Belum ada data tata tertib</p>
        ) : (
          filtered.map((rule) => (
            <Card key={rule.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-gray-800 flex-1">{rule.nama_pelanggaran}</p>
                  <Badge className="bg-gray-800 text-white text-xs flex-shrink-0">{rule.poin} poin</Badge>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {rule.kategori && <Badge className={kategoriColors[rule.kategori] || 'bg-gray-100 text-gray-700'}>{rule.kategori}</Badge>}
                  {rule.tingkat && <Badge className={tingkatColors[rule.tingkat] || 'bg-gray-100 text-gray-700'}>{rule.tingkat}</Badge>}
                </div>
                {rule.sanksi && (
                  <p className="text-xs text-gray-500 mt-2">Sanksi: {rule.sanksi}</p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}