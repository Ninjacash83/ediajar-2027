import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ClipboardList, BookHeart, BarChart3, Filter } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useAnakSholeh from '@/components/anaksholeh/useAnakSholeh';
import ActivityFeed from '@/components/anaksholeh/ActivityFeed';
import ReflectionPanel from '@/components/anaksholeh/ReflectionPanel';
import HabitRekap from '@/components/anaksholeh/HabitRekap';
import AnakSholehHeader from '@/components/anaksholeh/AnakSholehHeader';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { buildVerificationPayload } from '@/lib/anaksholeh/verify';
import { rangeFor, programStats } from '@/lib/anaksholeh/progress';

const TABS = [
  { key: 'aktivitas', label: 'Aktivitas', icon: ClipboardList },
  { key: 'refleksi', label: 'Jurnal Refleksi', icon: BookHeart },
  { key: 'rekap', label: 'Rekap', icon: BarChart3 },
];

export default function BukuKendali() {
  const as = useAnakSholeh();
  const [tab, setTab] = useState('aktivitas');
  const [mode, setMode] = useState('bulanan');
  const [kelasFilter, setKelasFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const range = rangeFor(mode);

  const { data: logs = [], refetch } = useQuery({
    queryKey: ['bk-logs', as.me?.id, kelasFilter, range.start, range.end, as.isTeacher],
    queryFn: async () => {
      const query = { tanggal: { $gte: range.start, $lte: range.end } };
      if (as.isStudent && as.me?.id) query.siswa_id = as.me.id;
      if (as.isTeacher && kelasFilter !== 'all') query.kelas_id = kelasFilter;
      const page = await base44.entities.KAIHActivityLog.filter(query, { sort: '-tanggal', limit: 300 });
      return page?.items || [];
    },
    enabled: as.isTeacher || !!as.me?.id,
  });

  const { data: reflections = [], refetch: refetchReflections } = useQuery({
    queryKey: ['bk-reflections', as.me?.id, kelasFilter, as.isTeacher],
    queryFn: async () => {
      const query = {};
      if (as.isStudent && as.me?.id) query.siswa_id = as.me.id;
      if (as.isTeacher && kelasFilter !== 'all') query.kelas_id = kelasFilter;
      const page = await base44.entities.KAIHReflection.filter(query, { sort: '-tanggal', limit: 100 });
      return page?.items || [];
    },
    enabled: as.isTeacher || !!as.me?.id,
  });

  const verify = async (log, status, catatan, peran) => {
    await base44.entities.KAIHActivityLog.update(log.id, buildVerificationPayload(log, {
      status, catatan, peran, oleh: as.identity?.name || 'Pengguna',
    }));
    toast.success('Status verifikasi diperbarui');
    refetch();
  };

  const filtered = statusFilter === 'all' ? logs : logs.filter((l) => l.status === statusFilter);

  return (
    <div className="mx-auto max-w-4xl space-y-3 pb-10">
      <AnakSholehHeader
        icon={ClipboardList}
        label="Anak Sholeh · Buku Kendali"
        title="Buku Kendali Pembiasaan Karakter"
        description={as.isTeacher ? 'Monitoring & verifikasi aktivitas siswa sesuai penugasan.' : 'Catat aktivitas, refleksi, dan capaian kebiasaanmu setiap hari.'}
      />

      <div className="flex gap-2 overflow-x-auto rounded-xl border border-gray-100 bg-white p-2 shadow-sm">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${
              tab === t.key ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-gray-100 bg-white p-2.5 shadow-sm">
        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500"><Filter className="h-3 w-3" /> Filter</span>
        <Select value={mode} onValueChange={setMode}>
          <SelectTrigger className="h-8 w-28 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="harian">Harian</SelectItem>
            <SelectItem value="mingguan">Mingguan</SelectItem>
            <SelectItem value="bulanan">Bulanan</SelectItem>
            <SelectItem value="semester">Semester</SelectItem>
            <SelectItem value="tahunan">Tahunan</SelectItem>
          </SelectContent>
        </Select>
        {as.isTeacher && (
          <Select value={kelasFilter} onValueChange={setKelasFilter}>
            <SelectTrigger className="h-8 w-36 text-sm"><SelectValue placeholder="Semua kelas" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua kelas</SelectItem>
              {as.classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        {tab === 'aktivitas' && (
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-8 w-36 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua status</SelectItem>
              <SelectItem value="Pending Ortu">Pending Ortu</SelectItem>
              <SelectItem value="Pending Guru">Pending Guru</SelectItem>
              <SelectItem value="Approved">Approved</SelectItem>
              <SelectItem value="Revisi">Revisi</SelectItem>
              <SelectItem value="Ditolak">Ditolak</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>

      {tab === 'aktivitas' && (
        <ActivityFeed
          logs={filtered}
          habits={as.habits}
          canVerify={as.isTeacher}
          canParentVerify={as.isStudent}
          showStudent={as.isTeacher}
          onVerify={verify}
        />
      )}

      {tab === 'refleksi' && (
        <ReflectionPanel
          student={as.isStudent ? as.me : null}
          reflections={reflections}
          onSaved={refetchReflections}
          canRespond={as.isTeacher}
          respondentName={as.identity?.name || ''}
        />
      )}

      {tab === 'rekap' && (
        <div className="space-y-3">
          <HabitRekap logs={logs} habits={as.habits} mode={mode} title={`Rekap Kebiasaan (${mode})`} />
          <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <p className="mb-2 text-base font-bold text-gray-800">Rekap Program LKS</p>
            <div className="space-y-2">
              {as.programs.map((p) => {
                const stats = programStats(logs, p, range);
                return (
                  <div key={p.id} className="rounded-xl bg-slate-50 p-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-700">{p.nama}</p>
                      <span className="text-xs font-bold text-slate-500">{stats.pct === null ? `${stats.done} aktivitas` : `${stats.pct}%`}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${stats.pct || 0}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-slate-400">Terverifikasi: {stats.done} · Menunggu: {stats.pending} · Target/minggu: {stats.target || '-'}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}