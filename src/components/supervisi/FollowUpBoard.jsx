import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { useSupervisiRecords } from '@/hooks/useSupervisiData';
import { isSubmittedStatus } from '@/lib/supervisi/instruments';
import { teacherIdOf } from '@/lib/supervisi/format';
import { logActivity } from '@/lib/activityLogger';

const PROGRESS = ['Belum', 'Proses', 'Selesai'];
const PCOLOR = { Belum: 'bg-gray-100', Proses: 'bg-amber-100', Selesai: 'bg-emerald-100' };

function TypeSection({ type }) {
  const { records, isLoading, cfg, d } = useSupervisiRecords(type);
  const qc = useQueryClient();
  const recs = records.filter((r) => isSubmittedStatus(r.status) && (r.followups || []).some((f) => f.temuan || f.rencana));

  const update = async (r, idx, patch) => {
    const followups = r.followups.map((f, i) => (i === idx ? { ...f, ...patch } : f));
    await base44.entities[cfg.entity].update(r.id, { followups, updated_by: d.identity?.name || '' });
    logActivity({ activity_type: 'update', module: 'Tindak Lanjut', description: `Update tindak lanjut ${d.teacherName(teacherIdOf(cfg, r))}` });
    qc.invalidateQueries({ queryKey: ['sv-records'] });
    toast.success('Tindak lanjut diperbarui');
  };

  if (isLoading || d.loading) return <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-blue-600" /></div>;
  return (
    <div className="space-y-3">
      <h2 className="font-bold text-gray-800">{type === 'supervision' ? 'Supervisi Guru' : 'Observasi Guru Sejawat'}</h2>
      {recs.length === 0 && <Card className="rounded-2xl"><CardContent className="p-6 text-sm text-gray-500 text-center">Belum ada kesepakatan tindak lanjut.</CardContent></Card>}
      {recs.map((r) => (
        <Card key={r.id} className="rounded-2xl">
          <CardContent className="p-4 space-y-3">
            <p className="font-semibold">{d.teacherName(teacherIdOf(cfg, r))} <span className="text-xs font-normal text-gray-500">· {d.subjectName(r.subject_id)} · {r.tanggal}</span></p>
            {r.followups.map((f, i) => (f.temuan || f.rencana) && (
              <div key={i} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start border-t pt-2 text-sm">
                <div className="md:col-span-3"><p className="text-xs text-gray-500">{cfg.followCols[0].label}</p>{f.temuan}</div>
                <div className="md:col-span-3"><p className="text-xs text-gray-500">{cfg.followCols[1].label}</p>{f.rencana}</div>
                <div className="md:col-span-2"><p className="text-xs text-gray-500">{cfg.followCols[2].label}</p>{f.waktu || '-'}</div>
                <div className="md:col-span-2">
                  <p className="text-xs text-gray-500">{cfg.followCols[3].label}</p>
                  <Input className="h-8" defaultValue={f.bukti || ''} onBlur={(e) => e.target.value !== (f.bukti || '') && update(r, i, { bukti: e.target.value })} />
                </div>
                <div className="md:col-span-2">
                  <p className="text-xs text-gray-500">Progres</p>
                  <select className={`h-8 w-full rounded-md border px-2 text-sm ${PCOLOR[f.progres || 'Belum']}`} value={f.progres || 'Belum'} onChange={(e) => update(r, i, { progres: e.target.value })}>
                    {PROGRESS.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function FollowUpBoard() {
  return (
    <div className="space-y-8">
      <TypeSection type="supervision" />
      <TypeSection type="peer" />
    </div>
  );
}