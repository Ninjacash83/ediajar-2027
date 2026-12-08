import React, { useState, useEffect, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, FileText, Pencil, Trash2, Loader2 } from 'lucide-react';
import { useSupervisiRecords } from '@/hooks/useSupervisiData';
import { isSubmittedStatus, STATUS_LABEL, STATUS_FLOW } from '@/lib/supervisi/instruments';
import { teacherIdOf, formatTanggal } from '@/lib/supervisi/format';
import { logActivity } from '@/lib/activityLogger';
import InstrumentWizard from './InstrumentWizard';
import ReportDialog from './ReportDialog';
import { StatusBadge, PredicateBadge } from './StatusBadge';

export default function RecordListPage({ type }) {
  const { records, isLoading, cfg, d } = useSupervisiRecords(type);
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [report, setReport] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const isSup = type === 'supervision';
  const canCreate = isSup ? d.isAdmin : (d.isAdmin || !!d.myId);

  useEffect(() => {
    const openId = new URLSearchParams(window.location.search).get('open');
    if (openId && records.length && !editing) {
      const r = records.find((x) => x.id === openId);
      if (r) setEditing({ rec: r });
    }
  }, [records]); // eslint-disable-line react-hooks/exhaustive-deps

  const list = useMemo(() => records.filter((r) => {
    if (status && r.status !== status) return false;
    if (!q) return true;
    const hay = `${d.teacherName(teacherIdOf(cfg, r))} ${d.subjectName(r.subject_id)} ${d.className(r.class_id)}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  }), [records, q, status, d, cfg]);

  const remove = async (r) => {
    if (!window.confirm('Hapus data ini?')) return;
    await base44.entities[cfg.entity].delete(r.id);
    logActivity({ activity_type: 'delete', module: cfg.title, description: `Hapus ${cfg.title}` });
    qc.invalidateQueries({ queryKey: ['sv-records'] });
    toast.success('Data dihapus');
  };

  if (editing) {
    return <InstrumentWizard key={editing.rec?.id || 'new'} cfg={cfg} initial={editing.rec} data={d} onClose={() => { setEditing(null); qc.invalidateQueries({ queryKey: ['sv-records'] }); }} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{isSup ? 'Supervisi Guru' : 'Observasi Guru Sejawat'}</h1>
          <p className="text-sm text-gray-600">{cfg.title} — {d.school?.nama_sekolah || ''}, {cfg.period}</p>
        </div>
        {canCreate && <Button onClick={() => setEditing({ rec: null })}><Plus className="w-4 h-4" /> {isSup ? 'Supervisi Baru' : 'Observasi Baru'}</Button>}
      </div>

      <div className="flex gap-2 flex-wrap">
        <Input className="max-w-xs bg-white" placeholder="Cari guru / mapel / kelas…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="h-9 rounded-md border bg-white px-3 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Semua status</option>
          {STATUS_FLOW.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </div>

      {isLoading || d.loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>
      ) : list.length === 0 ? (
        <Card className="rounded-2xl"><CardContent className="p-10 text-center text-gray-500">Belum ada data.{canCreate && ' Klik tombol di kanan atas untuk memulai.'}</CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map((r) => {
            const submitted = isSubmittedStatus(r.status);
            const canDelete = !submitted && (d.isAdmin || (!isSup && r.observer_teacher_id === d.myId));
            return (
              <Card key={r.id} className="rounded-2xl hover:shadow-md transition-shadow">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{d.teacherName(teacherIdOf(cfg, r))}</p>
                      <p className="text-xs text-gray-500 truncate">{d.subjectName(r.subject_id)} · {d.className(r.class_id)}</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="text-xs text-gray-600 space-y-0.5">
                    <p>Tanggal: {formatTanggal(r.tanggal) || '-'}</p>
                    {!isSup && <p>Observer: {d.teacherName(r.observer_teacher_id)}</p>}
                    <p className="flex items-center gap-2">Nilai: <b>{r.total_score ? r.final_score : '-'}</b> <PredicateBadge predicate={r.predicate} /></p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" variant="outline" onClick={() => setEditing({ rec: r })}>
                      <Pencil className="w-3.5 h-3.5" /> {submitted ? 'Buka' : 'Lanjutkan'}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setReport(r)}><FileText className="w-3.5 h-3.5" /> Lihat</Button>
                    {canDelete && <Button size="sm" variant="ghost" className="text-red-600" onClick={() => remove(r)}><Trash2 className="w-3.5 h-3.5" /></Button>}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      <ReportDialog cfg={cfg} rec={report} data={d} onClose={() => setReport(null)} />
    </div>
  );
}