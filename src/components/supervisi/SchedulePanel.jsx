import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { CalendarPlus, Play, Trash2 } from 'lucide-react';
import { useSupervisiRecords } from '@/hooks/useSupervisiData';
import { INSTRUMENTS } from '@/lib/supervisi/instruments';
import { teacherIdOf, formatHariTanggal } from '@/lib/supervisi/format';
import { logActivity } from '@/lib/activityLogger';
import { StatusBadge } from './StatusBadge';

const sel = 'h-9 w-full rounded-md border bg-white px-3 text-sm';

export default function SchedulePanel() {
  const sup = useSupervisiRecords('supervision');
  const peer = useSupervisiRecords('peer');
  const d = sup.d;
  const qc = useQueryClient();
  const nav = useNavigate();
  const [f, setF] = useState({ type: d.isAdmin ? 'supervision' : 'peer', teacher: '', observer: '', subject_id: '', class_id: '', semester: '', tanggal: '', jam_pelajaran: '' });
  const set = (p) => setF((s) => ({ ...s, ...p }));
  const type = d.isAdmin ? f.type : 'peer';
  const cfg = INSTRUMENTS[type];

  const create = async () => {
    if (!f.teacher || !f.tanggal) { toast.error('Guru dan tanggal wajib diisi'); return; }
    const base = {
      subject_id: f.subject_id, class_id: f.class_id, semester: f.semester || undefined, tanggal: f.tanggal, jam_pelajaran: f.jam_pelajaran,
      tahun_ajaran: d.school?.tahun_ajaran || '2026/2027', school_id: d.school?.id || '', status: 'SCHEDULED', scores: {}, catatan: {}, refleksi: {},
      followups: [{}, {}, {}], updated_by: d.identity?.name || '',
    };
    const payload = type === 'supervision'
      ? { ...base, teacher_id: f.teacher, supervisor_id: d.me?.id || '', supervisor_name: d.school?.kepala_sekolah || '' }
      : { ...base, observed_teacher_id: f.teacher, observer_teacher_id: d.isAdmin ? (f.observer || d.myId || '') : d.myId, umpan_balik: {} };
    Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
    await base44.entities[cfg.entity].create(payload);
    logActivity({ activity_type: 'agenda', module: 'Jadwal Supervisi', description: `Jadwal ${cfg.title}` });
    qc.invalidateQueries({ queryKey: ['sv-records'] });
    toast.success('Jadwal dibuat');
    set({ teacher: '', subject_id: '', class_id: '', tanggal: '', jam_pelajaran: '' });
  };

  const start = async (c, r) => {
    await base44.entities[c.entity].update(r.id, { status: 'IN_PROGRESS' });
    qc.invalidateQueries({ queryKey: ['sv-records'] });
    nav(`${c.type === 'supervision' ? '/SupervisiGuru' : '/ObservasiSejawat'}?open=${r.id}`);
  };
  const remove = async (c, r) => {
    if (!window.confirm('Hapus jadwal ini?')) return;
    await base44.entities[c.entity].delete(r.id);
    qc.invalidateQueries({ queryKey: ['sv-records'] });
  };

  const items = [
    ...sup.records.map((r) => ({ cfg: INSTRUMENTS.supervision, r })),
    ...peer.records.map((r) => ({ cfg: INSTRUMENTS.peer, r })),
  ].filter((x) => x.r.status === 'SCHEDULED').sort((a, b) => String(a.r.tanggal).localeCompare(String(b.r.tanggal)));

  const canSchedule = d.isAdmin || !!d.myId;

  return (
    <div className="space-y-6">
      {canSchedule && (
        <Card className="rounded-2xl">
          <CardContent className="p-4 sm:p-6 space-y-4">
            <h2 className="font-bold text-gray-800 flex items-center gap-2"><CalendarPlus className="w-5 h-5 text-blue-600" /> Buat Jadwal</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {d.isAdmin && (
                <select className={sel} value={f.type} onChange={(e) => set({ type: e.target.value })}>
                  <option value="supervision">Supervisi Guru</option>
                  <option value="peer">Observasi Guru Sejawat</option>
                </select>
              )}
              <select className={sel} value={f.teacher} onChange={(e) => set({ teacher: e.target.value })}>
                <option value="">{type === 'supervision' ? 'Guru yang disupervisi' : 'Guru yang diobservasi'}</option>
                {d.teachers.filter((t) => t.status_aktif !== false).map((t) => <option key={t.id} value={t.id}>{t.nama}</option>)}
              </select>
              {type === 'peer' && d.isAdmin && (
                <select className={sel} value={f.observer} onChange={(e) => set({ observer: e.target.value })}>
                  <option value="">Guru sejawat/observer</option>
                  {d.teachers.filter((t) => t.status_aktif !== false).map((t) => <option key={t.id} value={t.id}>{t.nama}</option>)}
                </select>
              )}
              <select className={sel} value={f.subject_id} onChange={(e) => set({ subject_id: e.target.value })}>
                <option value="">Mata pelajaran</option>
                {d.subjects.map((s) => <option key={s.id} value={s.id}>{s.nama_mapel}</option>)}
              </select>
              <select className={sel} value={f.class_id} onChange={(e) => set({ class_id: e.target.value })}>
                <option value="">Kelas</option>
                {d.classes.map((c) => <option key={c.id} value={c.id}>{c.nama_kelas}</option>)}
              </select>
              <select className={sel} value={f.semester} onChange={(e) => set({ semester: e.target.value })}>
                <option value="">Semester</option><option>Ganjil</option><option>Genap</option>
              </select>
              <Input type="date" value={f.tanggal} onChange={(e) => set({ tanggal: e.target.value })} />
              <Input placeholder="Jam pelajaran" value={f.jam_pelajaran} onChange={(e) => set({ jam_pelajaran: e.target.value })} />
            </div>
            <Button onClick={create}>Simpan Jadwal</Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="font-bold text-gray-800">Jadwal Mendatang</h2>
        {items.length === 0 && <Card className="rounded-2xl"><CardContent className="p-8 text-center text-gray-500 text-sm">Belum ada jadwal.</CardContent></Card>}
        {items.map(({ cfg: c, r }) => (
          <Card key={r.id} className="rounded-2xl">
            <CardContent className="p-4 flex items-center gap-3 flex-wrap">
              <div className="flex-1 min-w-[200px]">
                <p className="font-semibold">{d.teacherName(teacherIdOf(c, r))}</p>
                <p className="text-xs text-gray-500">{c.type === 'supervision' ? 'Supervisi Guru' : `Observasi Sejawat · Observer: ${d.teacherName(r.observer_teacher_id)}`}</p>
                <p className="text-xs text-gray-600">{formatHariTanggal(r.tanggal)} · {d.subjectName(r.subject_id)} · {d.className(r.class_id)} {r.jam_pelajaran && `· Jam ${r.jam_pelajaran}`}</p>
              </div>
              <StatusBadge status={r.status} />
              {(c.type === 'peer' ? (d.isAdmin || r.observer_teacher_id === d.myId) : d.isAdmin) && (
                <Button size="sm" onClick={() => start(c, r)}><Play className="w-3.5 h-3.5" /> Mulai</Button>
              )}
              {(d.isAdmin || r.observer_teacher_id === d.myId) && <Button size="sm" variant="ghost" className="text-red-600" onClick={() => remove(c, r)}><Trash2 className="w-3.5 h-3.5" /></Button>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}