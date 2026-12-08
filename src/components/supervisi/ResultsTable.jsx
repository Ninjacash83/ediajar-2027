import React, { useState, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Eye, Printer, Loader2 } from 'lucide-react';
import { useSupervisiRecords } from '@/hooks/useSupervisiData';
import { isSubmittedStatus } from '@/lib/supervisi/instruments';
import { teacherIdOf, formatTanggal } from '@/lib/supervisi/format';
import { logActivity } from '@/lib/activityLogger';
import ReportDialog from './ReportDialog';
import { StatusBadge, PredicateBadge } from './StatusBadge';

const NEXT = {
  SUBMITTED: { to: 'REVIEWED', label: 'Review', field: 'reviewed_at' },
  REVIEWED: { to: 'FOLLOW_UP', label: 'Mulai Tindak Lanjut' },
  FOLLOW_UP: { to: 'COMPLETED', label: 'Selesaikan', field: 'completed_at' },
};

// mode "results" = dengan aksi alur kerja (admin); mode "report" = hanya laporan
export default function ResultsTable({ type, mode = 'results' }) {
  const { records, isLoading, cfg, d } = useSupervisiRecords(type);
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [report, setReport] = useState(null);

  const list = useMemo(() => records.filter((r) => {
    if (!isSubmittedStatus(r.status)) return false;
    if (!q) return true;
    return `${d.teacherName(teacherIdOf(cfg, r))} ${d.subjectName(r.subject_id)}`.toLowerCase().includes(q.toLowerCase());
  }), [records, q, d, cfg]);

  const advance = async (r) => {
    const n = NEXT[r.status];
    const patch = { status: n.to, updated_by: d.identity?.name || '' };
    if (n.field) patch[n.field] = new Date().toISOString();
    if (r.status === 'SUBMITTED') {
      const note = window.prompt('Catatan review (opsional):', r.review_note || '');
      if (note === null) return;
      patch.review_note = note;
    }
    await base44.entities[cfg.entity].update(r.id, patch);
    logActivity({ activity_type: 'academic', module: cfg.title, description: `${n.label}: ${d.teacherName(teacherIdOf(cfg, r))}` });
    qc.invalidateQueries({ queryKey: ['sv-records'] });
    toast.success(`Status: ${n.label}`);
  };

  if (isLoading || d.loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>;

  return (
    <div className="space-y-3">
      <Input className="max-w-xs bg-white" placeholder="Cari guru / mapel…" value={q} onChange={(e) => setQ(e.target.value)} />
      {list.length === 0 ? (
        <Card className="rounded-2xl"><CardContent className="p-8 text-center text-gray-500">Belum ada data yang diajukan.</CardContent></Card>
      ) : (
        <Card className="rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs text-gray-600">
                <tr>
                  <th className="p-3">Guru</th><th className="p-3">Mapel / Kelas</th><th className="p-3">Tanggal</th>
                  <th className="p-3 text-center">Skor</th><th className="p-3 text-center">Nilai</th><th className="p-3">Predikat</th><th className="p-3">Status</th><th className="p-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="p-3 font-medium">{d.teacherName(teacherIdOf(cfg, r))}{type === 'peer' && <p className="text-xs text-gray-500 font-normal">Observer: {d.teacherName(r.observer_teacher_id)}</p>}</td>
                    <td className="p-3">{d.subjectName(r.subject_id)}<p className="text-xs text-gray-500">{d.className(r.class_id)}</p></td>
                    <td className="p-3 whitespace-nowrap">{formatTanggal(r.tanggal)}</td>
                    <td className="p-3 text-center">{r.total_score}/{cfg.maxScore}</td>
                    <td className="p-3 text-center font-bold">{r.final_score}</td>
                    <td className="p-3"><PredicateBadge predicate={r.predicate} /></td>
                    <td className="p-3"><StatusBadge status={r.status} /></td>
                    <td className="p-3">
                      <div className="flex gap-1.5 flex-wrap">
                        <Button size="sm" variant="outline" onClick={() => setReport(r)}><Eye className="w-3.5 h-3.5" /> Lihat</Button>
                        <Button size="sm" variant="outline" onClick={() => setReport(r)}><Printer className="w-3.5 h-3.5" /> Cetak/PDF</Button>
                        {mode === 'results' && d.isAdmin && NEXT[r.status] && <Button size="sm" onClick={() => advance(r)}>{NEXT[r.status].label}</Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <ReportDialog cfg={cfg} rec={report} data={d} onClose={() => setReport(null)} />
    </div>
  );
}