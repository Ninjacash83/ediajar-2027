import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, ChevronLeft, ChevronRight, Send, AlertTriangle, Check, Loader2 } from 'lucide-react';
import { computeScores, validateRecord } from '@/lib/supervisi/scoring';
import { isSubmittedStatus } from '@/lib/supervisi/instruments';
import { teacherField } from '@/lib/supervisi/format';
import { logActivity } from '@/lib/activityLogger';
import { StatusBadge } from './StatusBadge';
import IdentityStep from './IdentityStep';
import IndicatorStep from './IndicatorStep';
import RecapStep from './RecapStep';
import TextFieldsStep from './TextFieldsStep';
import FollowupStep from './FollowupStep';

function newRecord(cfg, data) {
  const base = {
    status: 'DRAFT',
    tahun_ajaran: data.school?.tahun_ajaran || '2026/2027',
    scores: {}, catatan: {}, refleksi: {},
    followups: [{}, {}, {}],
  };
  if (cfg.type === 'supervision') return { ...base, supervisor_id: data.me?.id || '', supervisor_name: data.school?.kepala_sekolah || '', umpan_balik: undefined };
  return { ...base, observer_teacher_id: data.myId || '', umpan_balik: {} };
}

export default function InstrumentWizard({ cfg, initial, data, onClose }) {
  const qc = useQueryClient();
  const isSup = cfg.type === 'supervision';
  const tField = teacherField(cfg);
  const [rec, setRec] = useState(() => initial || newRecord(cfg, data));
  const recRef = useRef(rec);
  const idRef = useRef(initial?.id || null);
  const dirtyRef = useRef(false);
  const queue = useRef(Promise.resolve());
  const [step, setStep] = useState(0);
  const [saveState, setSaveState] = useState('idle');
  const [issues, setIssues] = useState(null);

  const steps = useMemo(() => [
    { id: 'identity', label: 'Identitas' },
    ...cfg.sections.map((s) => ({ id: s.id, label: s.id, section: s })),
    { id: 'recap', label: 'Rekap' },
    { id: 'catatan', label: 'Catatan' },
    { id: 'refleksi', label: 'Refleksi' },
    ...(isSup ? [] : [{ id: 'umpan', label: 'Umpan Balik' }]),
    { id: 'tindak', label: 'Tindak Lanjut' },
  ], [cfg, isSup]);

  const locked = isSubmittedStatus(rec.status);
  const restricted = !data.isAdmin && (isSup || (rec.observed_teacher_id === data.myId && rec.observer_teacher_id !== data.myId));
  const canEdit = (id) => !locked && (!restricted || id === 'refleksi' || id === 'tindak');
  const calc = computeScores(cfg, rec.scores);

  const set = (patch) => {
    const n = { ...recRef.current, ...patch };
    recRef.current = n;
    dirtyRef.current = true;
    setRec(n);
    setSaveState('dirty');
  };
  const setGroup = (group, key, val) => set({ [group]: { ...(recRef.current[group] || {}), [key]: val } });
  const setScore = (key, patch) => set({ scores: { ...recRef.current.scores, [key]: { ...(recRef.current.scores?.[key] || {}), ...patch } } });

  const persist = useCallback((extra = {}) => {
    queue.current = queue.current.then(async () => {
      const r = { ...recRef.current, ...extra };
      if (!r[tField]) return null;
      const c = computeScores(cfg, r.scores);
      let status = r.status;
      if ((status === 'DRAFT' || status === 'SCHEDULED') && c.answered > 0) status = 'IN_PROGRESS';
      const payload = {
        ...r, status, section_scores: c.sectionScores, total_score: c.total, final_score: c.final, predicate: c.predicate,
        school_id: data.school?.id || r.school_id || '', updated_by: data.identity?.name || '',
      };
      ['id', 'created_date', 'updated_date', 'created_by_id', 'created_by', 'is_sample'].forEach((k) => delete payload[k]);
      Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
      setSaveState('saving');
      const E = base44.entities[cfg.entity];
      let saved;
      if (idRef.current) saved = await E.update(idRef.current, payload);
      else { saved = await E.create(payload); idRef.current = saved.id; logActivity({ activity_type: 'create', module: cfg.title, description: `Membuat ${cfg.title}` }); }
      recRef.current = { ...recRef.current, ...extra, id: saved.id, status };
      setRec(recRef.current);
      dirtyRef.current = false;
      setSaveState('saved');
      qc.invalidateQueries({ queryKey: ['sv-records'] });
      return saved;
    }).catch(() => { setSaveState('error'); return null; });
    return queue.current;
  }, [cfg, tField, data.school, data.identity, qc]);

  // Autosave (debounce)
  useEffect(() => {
    if (!dirtyRef.current || locked) return undefined;
    const t = setTimeout(() => persist(), 1500);
    return () => clearTimeout(t);
  }, [rec, locked, persist]);

  // Jumlah peserta didik dihitung dari data Siswa existing berdasarkan kelas
  const { data: studentCount } = useQuery({
    queryKey: ['sv-students', rec.class_id],
    enabled: !isSup && !!rec.class_id,
    queryFn: async () => (await base44.entities.Student.filter({ kelas_id: rec.class_id }, 'nama', 2000)).length,
  });
  useEffect(() => {
    if (!isSup && studentCount != null && studentCount !== recRef.current.jumlah_peserta && !locked && canEdit('identity')) set({ jumlah_peserta: studentCount });
  }, [studentCount]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = async () => {
    if (dirtyRef.current && !locked) await persist();
    onClose();
  };

  const submit = async () => {
    const found = validateRecord(cfg, recRef.current);
    setIssues(found);
    if (found.length) return;
    if (!window.confirm('Ajukan data ini? Setelah diajukan, skor dan isian tidak dapat diubah lagi.')) return;
    const saved = await persist({ status: 'SUBMITTED', submitted_at: new Date().toISOString() });
    if (!saved) { toast.error('Gagal menyimpan. Coba lagi.'); return; }
    logActivity({ activity_type: 'academic', module: cfg.title, description: `Submit ${cfg.title}` });
    toast.success('Berhasil diajukan');
    onClose();
  };

  const jump = (id) => { const i = steps.findIndex((s) => s.id === id); if (i >= 0) { setStep(i); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
  const cur = steps[step];
  const isLast = step === steps.length - 1;

  const body = () => {
    if (cur.id === 'identity') return <IdentityStep cfg={cfg} rec={rec} set={set} data={data} disabled={!canEdit('identity')} studentCount={studentCount} />;
    if (cur.section) return <IndicatorStep cfg={cfg} section={cur.section} scores={rec.scores || {}} onScore={setScore} disabled={!canEdit(cur.id)} subtotal={calc.sectionScores[cur.id]} />;
    if (cur.id === 'recap') return <RecapStep cfg={cfg} calc={calc} />;
    if (cur.id === 'catatan') {
      return <TextFieldsStep title={cfg.catatanTitle} fields={cfg.catatanFields} values={rec.catatan} onChange={(k, v) => setGroup('catatan', k, v)} disabled={!canEdit('catatan')} opsi={isSup ? cfg.tindakLanjutOpsi : null} opsiLabel={cfg.tindakLanjutLabel} />;
    }
    if (cur.id === 'refleksi') return <TextFieldsStep title={cfg.refleksiTitle} fields={cfg.refleksiFields} values={rec.refleksi} onChange={(k, v) => setGroup('refleksi', k, v)} disabled={!canEdit('refleksi')} />;
    if (cur.id === 'umpan') return <TextFieldsStep title={cfg.umpanTitle} fields={cfg.umpanFields} values={rec.umpan_balik} onChange={(k, v) => setGroup('umpan_balik', k, v)} disabled={!canEdit('umpan')} />;
    return <FollowupStep cfg={cfg} rows={rec.followups || []} onChange={(rows) => set({ followups: rows })} disabled={!canEdit('tindak')} />;
  };

  const saveText = { idle: '', dirty: 'Menyimpan otomatis…', saving: 'Menyimpan…', saved: 'Tersimpan', error: 'Gagal menyimpan' }[saveState];

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Button variant="ghost" size="sm" onClick={close}><ArrowLeft className="w-4 h-4" /> Kembali</Button>
        <h2 className="font-bold text-gray-800 text-sm sm:text-base flex-1 min-w-0 truncate">{cfg.title}</h2>
        <StatusBadge status={rec.status} />
        <span className={`text-xs flex items-center gap-1 ${saveState === 'error' ? 'text-red-600' : 'text-gray-500'}`}>
          {saveState === 'saving' && <Loader2 className="w-3 h-3 animate-spin" />}
          {saveState === 'saved' && <Check className="w-3 h-3 text-emerald-600" />}
          {saveText}
        </span>
      </div>

      {locked && <div className="rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-sm p-3">Data sudah diajukan dan dikunci (hanya dapat dilihat).</div>}
      {!locked && restricted && <div className="rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm p-3">Anda dapat mengisi bagian Refleksi dan Tindak Lanjut. Bagian lain hanya dapat dilihat.</div>}

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {steps.map((s, i) => (
          <button key={s.id} onClick={() => setStep(i)} className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border ${i === step ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 hover:bg-blue-50'}`}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden"><div className="h-full bg-blue-600 transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
      <div className="flex justify-between text-xs text-gray-500">
        <span>Langkah {step + 1} dari {steps.length}</span>
        <span>Skor sementara: {calc.total}/{cfg.maxScore} · {calc.answered}/{calc.count} indikator</span>
      </div>

      <Card className="rounded-2xl"><CardContent className="p-4 sm:p-6">{body()}</CardContent></Card>

      {issues && issues.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-2">
          <p className="font-semibold text-red-700 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Belum lengkap — {issues.length} hal perlu dilengkapi:</p>
          <ul className="text-sm text-red-700 space-y-1 max-h-60 overflow-auto">
            {issues.map((it, i) => (
              <li key={i}><button className="underline text-left" onClick={() => jump(it.step)}>{it.text}</button></li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex justify-between gap-2 sticky bottom-0 bg-white/90 backdrop-blur py-3 border-t">
        <Button variant="outline" disabled={step === 0} onClick={() => { setStep(step - 1); window.scrollTo({ top: 0 }); }}><ChevronLeft className="w-4 h-4" /> Sebelumnya</Button>
        {!isLast ? (
          <Button onClick={() => { setStep(step + 1); window.scrollTo({ top: 0 }); }}>Berikutnya <ChevronRight className="w-4 h-4" /></Button>
        ) : locked || restricted ? (
          <Button onClick={close}>Selesai</Button>
        ) : (
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={submit}><Send className="w-4 h-4" /> Ajukan (Submit)</Button>
        )}
      </div>
    </div>
  );
}