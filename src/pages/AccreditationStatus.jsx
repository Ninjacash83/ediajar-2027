import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/components/ui/PageHeader';
import { Award, CheckCircle, Clock, TrendingUp, BarChart3 } from 'lucide-react';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function AccreditationStatus() {
  const { schoolWord } = useSchoolTerminology();
  const [instruments, setInstruments] = useState([]);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const data = await base44.entities.AccreditationInstrument.list();
    setInstruments(data);
  };

  const stats = useMemo(() => {
    const terpenuhi = instruments.filter(i => i.status === 'Terpenuhi').length;
    const proses = instruments.filter(i => i.status === 'Dalam Proses').length;
    const belum = instruments.filter(i => i.status === 'Belum').length;
    const totalBobot = instruments.reduce((s, i) => s + (i.status === 'Terpenuhi' ? i.bobot : 0), 0);
    const maxBobot = instruments.reduce((s, i) => s + i.bobot, 0);
    const persentase = maxBobot > 0 ? Math.round((totalBobot / maxBobot) * 100) : 0;
    const predikat = persentase >= 91 ? 'A (Unggul)' : persentase >= 81 ? 'B (Baik)' : persentase >= 71 ? 'C (Cukup)' : 'D (Kurang)';
    return { terpenuhi, proses, belum, total: instruments.length, persentase, predikat };
  }, [instruments]);

  const standarSummary = useMemo(() => {
    const groups = {};
    instruments.forEach(i => {
      if (!groups[i.standar]) groups[i.standar] = { total: 0, terpenuhi: 0, process: 0 };
      groups[i.standar].total += i.bobot;
      if (i.status === 'Terpenuhi') groups[i.standar].terpenuhi += i.bobot;
      if (i.status === 'Dalam Proses') groups[i.standar].process += i.bobot;
    });
    return Object.entries(groups).map(([name, data]) => ({
      name,
      persentase: data.total > 0 ? Math.round((data.terpenuhi / data.total) * 100) : 0,
      terpenuhi: data.terpenuhi,
      total: data.total,
    }));
  }, [instruments]);

  return (
    <div className="space-y-4">
      <PageHeader title="Status Akreditasi" description={`Ringkasan status akreditasi ${schoolWord.toLowerCase()}`} />

      <Card>
        <CardContent className="p-6 text-center space-y-3">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-amber-100 to-amber-200">
            <Award className="w-10 h-10 text-amber-600" />
          </div>
          <div>
            <p className="text-3xl font-bold">{stats.persentase}%</p>
            <Badge className="mt-1 text-base px-3 py-1">{stats.predikat}</Badge>
          </div>
          <div className="flex justify-center gap-6 text-sm">
            <span className="text-green-600">✓ {stats.terpenuhi} Terpenuhi</span>
            <span className="text-amber-600">⏳ {stats.proses} Dalam Proses</span>
            <span className="text-red-600">✗ {stats.belum} Belum</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {standarSummary.map(s => (
          <Card key={s.name}>
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">{s.name}</span>
                <span className="text-sm font-bold">{s.persentase}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-green-500 h-2.5 rounded-full transition-all" style={{ width: `${s.persentase}%` }}></div>
              </div>
              <p className="text-xs text-muted-foreground">{s.terpenuhi} / {s.total} bobot terpenuhi</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}