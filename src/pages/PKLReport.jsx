import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/components/ui/PageHeader';
import { FileText, TrendingUp, Building2, Printer } from 'lucide-react';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { Button } from '@/components/ui/button';
import usePageLock from '@/components/utils/usePageLock';

const statusConfig = {
  Ditempatkan: 'bg-blue-100 text-blue-700',
  'Sedang PKL': 'bg-amber-100 text-amber-700',
  Selesai: 'bg-green-100 text-green-700',
  Dibatalkan: 'bg-red-100 text-red-700',
};

export default function PKLReport() {
  usePageLock('pkl_report');
  const [placements, setPlacements] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [journals, setJournals] = useState([]);
  const [schoolProfile, setSchoolProfile] = useState(null);

  useEffect(() => {
    (async () => {
      const [p, a, j, profiles] = await Promise.all([
        base44.entities.PKLPlacement.list(),
        base44.entities.PKLAssessment.list(),
        base44.entities.PKLJournal.list(),
        base44.entities.SchoolProfile.list(),
      ]);
      setPlacements(p);
      setAssessments(a);
      setJournals(j);
      if (profiles[0]) setSchoolProfile(profiles[0]);
    })();
  }, []);

  const getStudentAssessment = (placementId) => {
    const items = assessments.filter(a => a.placement_id === placementId);
    if (items.length === 0) return { avg: '-', count: 0 };
    const avg = Math.round(items.reduce((sum, a) => sum + a.nilai, 0) / items.length);
    return { avg, count: items.length };
  };

  const getStudentJournalCount = (placementId) => journals.filter(j => j.placement_id === placementId).length;

  const handlePrint = () => {
    const headers = ['No', 'Siswa', 'Mitra', 'Status', 'Jml Jurnal', 'Rata Nilai'];
    const rows = placements.map((b, i) => {
      const { avg } = getStudentAssessment(b.id);
      return [
        i + 1,
        b.siswa_nama || '-',
        b.mitra_nama || '-',
        b.status || '-',
        getStudentJournalCount(b.id),
        avg,
      ];
    });
    exportTableToPDF('Laporan Rekap PKL', headers, rows, '', '', schoolProfile);
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Laporan PKL" description="Rekap keseluruhan data Praktik Kerja Lapangan" actions={<Button onClick={handlePrint} variant="outline" size="sm"><Printer className="w-4 h-4 mr-1" /> Cetak PDF</Button>} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Total Penempatan</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{placements.length}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Total Jurnal</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{journals.length}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Total Penilaian</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{assessments.length}</p></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Rekap Per Siswa</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {placements.map(item => {
              const { avg, count } = getStudentAssessment(item.id);
              const journalCount = getStudentJournalCount(item.id);
              return (
                <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{item.siswa_nama}</span>
                      <Badge className={statusConfig[item.status]}>{item.status}</Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Building2 className="w-3 h-3" /><span>{item.mitra_nama}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Jurnal</p>
                      <p className="font-semibold">{journalCount}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Rata Nilai</p>
                      <p className="font-semibold">{avg}</p>
                    </div>
                  </div>
                </div>
              );
            })}
            {placements.length === 0 && <p className="text-muted-foreground text-center py-4">Belum ada data penempatan PKL</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}