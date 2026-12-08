import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Settings, Plus, Save, CalendarRange, ShieldAlert } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useAnakSholeh from '@/components/anaksholeh/useAnakSholeh';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AGAMA_OPTIONS, HABIT_STYLES, HABIT_ICONS, HABIT_ICON_OPTIONS, TEMA_11_BULAN, KEGIATAN_RAMADAN, KEGIATAN_REGULER } from '@/lib/anaksholeh/constants';
import AnakSholehHeader from '@/components/anaksholeh/AnakSholehHeader';

const TABS = ['Kebiasaan', 'Program LKS', 'Kalender Tematik'];

export default function KAIHMaster() {
  const as = useAnakSholeh();
  const [tab, setTab] = useState('Kebiasaan');
  const [habitEdit, setHabitEdit] = useState(null);
  const [programEdit, setProgramEdit] = useState(null);
  const [saving, setSaving] = useState(false);

  const { data: habits, refetch: refetchHabits } = useQuery({
    queryKey: ['master-habits'],
    queryFn: async () => (await base44.entities.KAIHHabit.filter({}, { sort: 'urutan', limit: 50 }))?.items || [],
    enabled: as.isTeacher,
  });

  const { data: programs = [], refetch: refetchPrograms } = useQuery({
    queryKey: ['master-programs'],
    queryFn: async () => (await base44.entities.LKSProgram.list({ sort: 'urutan', limit: 50 }))?.items || [],
    enabled: as.isTeacher,
  });

  if (!as.isTeacher) {
    return (
      <div className="mx-auto max-w-md p-6 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-500" />
        <p className="mt-2 text-sm font-extrabold text-slate-800">Akses terbatas</p>
        <p className="mt-1 text-xs text-slate-500">Halaman master 7 KAIH hanya untuk guru/admin sesuai kewenangan.</p>
      </div>
    );
  }

  const saveHabit = async () => {
    if (!habitEdit?.nama) { toast.error('Nama kebiasaan wajib diisi'); return; }
    setSaving(true);
    try {
      const payload = {
        nama: habitEdit.nama,
        deskripsi: habitEdit.deskripsi || '',
        target_harian: Number(habitEdit.target_harian) || 1,
        target_mingguan: Number(habitEdit.target_mingguan) || 0,
        ikon: habitEdit.ikon,
        warna: habitEdit.warna,
        aktif: habitEdit.aktif !== false,
        indikator: Array.isArray(habitEdit.indikator)
          ? habitEdit.indikator
          : String(habitEdit.indikator || '').split('\n').map((s) => s.trim()).filter(Boolean),
        varian_indikator: habitEdit.varian_indikator || [],
      };
      if (habitEdit.id) await base44.entities.KAIHHabit.update(habitEdit.id, payload);
      else await base44.entities.KAIHHabit.create({ ...payload, kode: habitEdit.nama.toLowerCase().replace(/[^a-z0-9]+/g, '_'), urutan: (habits?.length || 0) + 1 });
      toast.success('Master kebiasaan disimpan');
      setHabitEdit(null);
      refetchHabits();
    } catch {
      toast.error('Gagal menyimpan kebiasaan');
    } finally {
      setSaving(false);
    }
  };

  const saveProgram = async () => {
    if (!programEdit?.nama) { toast.error('Nama program wajib diisi'); return; }
    setSaving(true);
    try {
      const payload = {
        nama: programEdit.nama,
        tipe: programEdit.tipe,
        agama: programEdit.agama,
        tema: programEdit.tema || '',
        deskripsi: programEdit.deskripsi || '',
        bulan_hijriah: programEdit.bulan_hijriah || '',
        tahun_ajaran: programEdit.tahun_ajaran || as.tahunAjaran,
        semester: programEdit.semester,
        tanggal_mulai: programEdit.tanggal_mulai || '',
        tanggal_selesai: programEdit.tanggal_selesai || '',
        target_mingguan: Number(programEdit.target_mingguan) || 0,
        kegiatan: programEdit.kegiatan || [],
        aktif: programEdit.aktif !== false,
        urutan: programEdit.urutan || (programs.length + 1),
      };
      if (programEdit.id) await base44.entities.LKSProgram.update(programEdit.id, payload);
      else await base44.entities.LKSProgram.create(payload);
      toast.success('Program LKS disimpan');
      setProgramEdit(null);
      refetchPrograms();
    } catch {
      toast.error('Gagal menyimpan program');
    } finally {
      setSaving(false);
    }
  };

  const kegiatanSumber = programEdit?.tipe === 'Ramadan' ? KEGIATAN_RAMADAN : KEGIATAN_REGULER;

  return (
    <div className="mx-auto max-w-4xl space-y-3 pb-10">
      <AnakSholehHeader
        icon={Settings}
        accent="from-slate-800 to-emerald-700"
        label="Super Admin · Anak Sholeh"
        title="Master 7 KAIH & Program LKS"
        description="Atur kebiasaan, indikator, target, dan periode program tanpa mengubah kode."
      />

      <div className="flex flex-wrap gap-2 rounded-xl border border-gray-100 bg-white p-2 shadow-sm">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${tab === t ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Kebiasaan' && (
        <div className="space-y-2">
          <button
            onClick={() => setHabitEdit({ nama: '', deskripsi: '', target_harian: 1, target_mingguan: 7, ikon: 'bookheart', warna: 'emerald', indikator: '', aktif: true })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Kebiasaan
          </button>
          {(habits || []).map((h) => (
            <button key={h.id} onClick={() => setHabitEdit({ ...h, indikator: (h.indikator || []).join('\n') })}
              className="flex w-full items-center justify-between rounded-xl border border-gray-100 bg-white p-3 text-left shadow-sm transition hover:shadow-md">
              <div className="flex items-center gap-3">
                <span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white ${(HABIT_STYLES[h.warna] || HABIT_STYLES.emerald).grad}`}>
                  {React.createElement(HABIT_ICONS[h.ikon] || HABIT_ICONS.bookheart, { className: 'h-5 w-5' })}
                </span>
                <div>
                  <p className="text-sm font-bold text-gray-800">{h.urutan}. {h.nama}</p>
                  <p className="text-xs text-gray-500">Target {h.target_harian || 1}/hari · {h.target_mingguan || 0}/minggu · {(h.indikator || []).length} indikator</p>
                </div>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${h.aktif === false ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-600'}`}>
                {h.aktif === false ? 'Nonaktif' : 'Aktif'}
              </span>
            </button>
          ))}
        </div>
      )}

      {tab === 'Program LKS' && (
        <div className="space-y-2">
          <button
            onClick={() => setProgramEdit({
              nama: '', tipe: 'Reguler 11 Bulan', agama: 'Semua', tema: '', deskripsi: '', bulan_hijriah: '',
              tahun_ajaran: as.tahunAjaran, semester: as.semester, tanggal_mulai: '', tanggal_selesai: '',
              target_mingguan: 5, kegiatan: [], aktif: true,
            })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-3 py-2 text-sm font-semibold text-white hover:bg-purple-700"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Program
          </button>
          {programs.map((p) => (
            <button key={p.id} onClick={() => setProgramEdit({ ...p })}
              className="flex w-full items-center justify-between rounded-xl border border-gray-100 bg-white p-3 text-left shadow-sm transition hover:shadow-md">
              <div>
                <p className="text-sm font-bold text-gray-800">{p.nama}</p>
                <p className="text-xs text-slate-400">{p.tipe} · {p.tanggal_mulai || '-'} s.d. {p.tanggal_selesai || '-'} · {(p.kegiatan || []).length} kegiatan</p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${p.aktif === false ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-600'}`}>
                {p.aktif === false ? 'Nonaktif' : 'Aktif'}
              </span>
            </button>
          ))}
        </div>
      )}

      {tab === 'Kalender Tematik' && (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="mb-2 flex items-center gap-1.5 text-base font-bold text-gray-800">
            <CalendarRange className="h-4 w-4 text-emerald-600" /> Tema Pembiasaan 11 Bulan
          </p>
          <div className="space-y-1">
            {TEMA_11_BULAN.map((t) => (
              <div key={t.bulan_hijriah} className="flex items-center gap-2 rounded-lg bg-slate-50 px-2 py-1.5">
                <span className="w-28 flex-shrink-0 text-xs font-extrabold text-emerald-700">{t.bulan_hijriah}</span>
                <span className="text-xs text-slate-600">{t.tema}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Tema bersifat contoh kalender tematik program siswa Muslim dan dapat disesuaikan sekolah. Untuk siswa non-Muslim, gunakan tema karakter sesuai kalender pendidikan dan keyakinan.
          </p>
        </div>
      )}

      {/* Dialog kebiasaan */}
      <Dialog open={!!habitEdit} onOpenChange={(v) => !v && setHabitEdit(null)}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader><DialogTitle className="text-base font-extrabold">Master Kebiasaan</DialogTitle></DialogHeader>
          {habitEdit && (
            <div className="space-y-2">
              <Field label="Nama"><Input value={habitEdit.nama} onChange={(e) => setHabitEdit({ ...habitEdit, nama: e.target.value })} /></Field>
              <Field label="Deskripsi"><Textarea rows={2} value={habitEdit.deskripsi || ''} onChange={(e) => setHabitEdit({ ...habitEdit, deskripsi: e.target.value })} /></Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Target harian"><Input type="number" value={habitEdit.target_harian} onChange={(e) => setHabitEdit({ ...habitEdit, target_harian: e.target.value })} /></Field>
                <Field label="Target mingguan"><Input type="number" value={habitEdit.target_mingguan} onChange={(e) => setHabitEdit({ ...habitEdit, target_mingguan: e.target.value })} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Warna">
                  <Select value={habitEdit.warna} onValueChange={(v) => setHabitEdit({ ...habitEdit, warna: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{Object.keys(HABIT_STYLES).map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Ikon (termasuk ikon religi)">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                      {React.createElement(HABIT_ICONS[habitEdit.ikon] || HABIT_ICONS.bookheart, { className: 'h-4 w-4' })}
                    </span>
                    <Select value={habitEdit.ikon} onValueChange={(v) => setHabitEdit({ ...habitEdit, ikon: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{HABIT_ICON_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </Field>
              </div>
              <Field label="Indikator (satu per baris)">
                <Textarea rows={5} value={habitEdit.indikator || ''} onChange={(e) => setHabitEdit({ ...habitEdit, indikator: e.target.value })} />
              </Field>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <input type="checkbox" checked={habitEdit.aktif !== false} onChange={(e) => setHabitEdit({ ...habitEdit, aktif: e.target.checked })} /> Aktif
              </label>
              <button onClick={saveHabit} disabled={saving} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                <Save className="h-4 w-4" /> Simpan
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog program */}
      <Dialog open={!!programEdit} onOpenChange={(v) => !v && setProgramEdit(null)}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader><DialogTitle className="text-base font-extrabold">Program LKS & Periode</DialogTitle></DialogHeader>
          {programEdit && (
            <div className="space-y-2">
              <Field label="Nama program"><Input value={programEdit.nama} onChange={(e) => setProgramEdit({ ...programEdit, nama: e.target.value })} /></Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Tipe">
                  <Select value={programEdit.tipe} onValueChange={(v) => setProgramEdit({ ...programEdit, tipe: v, kegiatan: [] })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ramadan">Ramadan</SelectItem>
                      <SelectItem value="Reguler 11 Bulan">Reguler 11 Bulan</SelectItem>
                      <SelectItem value="Tahunan">Tahunan</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Agama">
                  <Select value={programEdit.agama} onValueChange={(v) => setProgramEdit({ ...programEdit, agama: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Semua">Semua (lintas keyakinan)</SelectItem>
                      {AGAMA_OPTIONS.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field label="Tema"><Input value={programEdit.tema || ''} onChange={(e) => setProgramEdit({ ...programEdit, tema: e.target.value })} /></Field>
              <Field label="Deskripsi"><Textarea rows={2} value={programEdit.deskripsi || ''} onChange={(e) => setProgramEdit({ ...programEdit, deskripsi: e.target.value })} /></Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Mulai"><Input type="date" value={programEdit.tanggal_mulai || ''} onChange={(e) => setProgramEdit({ ...programEdit, tanggal_mulai: e.target.value })} /></Field>
                <Field label="Selesai"><Input type="date" value={programEdit.tanggal_selesai || ''} onChange={(e) => setProgramEdit({ ...programEdit, tanggal_selesai: e.target.value })} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Tahun pelajaran"><Input value={programEdit.tahun_ajaran || ''} onChange={(e) => setProgramEdit({ ...programEdit, tahun_ajaran: e.target.value })} /></Field>
                <Field label="Target per minggu"><Input type="number" value={programEdit.target_mingguan} onChange={(e) => setProgramEdit({ ...programEdit, target_mingguan: e.target.value })} /></Field>
              </div>
              <Field label="Kegiatan LKS (terhubung ke 7 KAIH)">
                <div className="max-h-44 space-y-1 overflow-y-auto rounded-xl bg-slate-50 p-2">
                  {kegiatanSumber.map((k) => {
                    const checked = (programEdit.kegiatan || []).some((x) => x.kode === k.kode);
                    return (
                      <label key={k.kode} className="flex items-center gap-2 text-sm text-slate-600">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const list = programEdit.kegiatan || [];
                            setProgramEdit({
                              ...programEdit,
                              kegiatan: e.target.checked ? [...list, k] : list.filter((x) => x.kode !== k.kode),
                            });
                          }}
                        />
                        {k.nama} <span className="text-xs text-gray-500">({k.habit_kode})</span>
                      </label>
                    );
                  })}
                </div>
              </Field>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <input type="checkbox" checked={programEdit.aktif !== false} onChange={(e) => setProgramEdit({ ...programEdit, aktif: e.target.checked })} /> Program aktif
              </label>
              <button onClick={saveProgram} disabled={saving} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-purple-600 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-60">
                <Settings className="h-4 w-4" /> Simpan Program
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <Label className="mb-1 block text-sm font-bold text-slate-600">{label}</Label>
      {children}
    </div>
  );
}