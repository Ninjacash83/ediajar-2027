import React, { useEffect, useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import BlueprintItemsEditor from '@/components/assessment/BlueprintItemsEditor';

export const JENIS_UJIAN = [
  'Ujian Harian', 'PTS', 'PAS', 'PAT', 'Ujian Sekolah', 'Ujian Praktik',
  'Asesmen Sumatif', 'Asesmen Diagnostik', 'Lainnya',
];

const emptyForm = (school, teacher) => ({
  nama_kisi: '',
  tahun_ajaran: school?.tahun_ajaran || '',
  semester: 'Ganjil',
  mata_pelajaran_id: '',
  mata_pelajaran: '',
  kelas_ids: [],
  kelas_nama: '',
  guru_id: teacher?.id || '',
  guru_nama: teacher?.nama || '',
  jenis_ujian: 'PTS',
  tanggal_penyusunan: new Date().toISOString().slice(0, 10),
  jumlah_soal_rencana: 0,
  keterangan: '',
  items: [],
});

export default function BlueprintFormDialog({ open, onOpenChange, initial, subjects = [], classes = [], teachers = [], school, defaultTeacher, onSave, isSaving }) {
  const [form, setForm] = useState(emptyForm(school, defaultTeacher));

  useEffect(() => {
    if (open) setForm(initial ? { ...emptyForm(school, defaultTeacher), ...initial, items: initial.items || [] } : emptyForm(school, defaultTeacher));
  }, [open, initial]);

  const set = (patch) => setForm((p) => ({ ...p, ...patch }));

  const toggleKelas = (cls) => {
    const ids = form.kelas_ids || [];
    const nextIds = ids.includes(cls.id) ? ids.filter((x) => x !== cls.id) : [...ids, cls.id];
    const names = classes.filter((c) => nextIds.includes(c.id)).map((c) => c.nama_kelas);
    set({ kelas_ids: nextIds, kelas_nama: names.join(', ') });
  };

  const summary = useMemo(() => {
    const count = (key) => (form.items || []).reduce((acc, it) => {
      const k = it[key] || '-';
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {});
    return {
      level: count('level_kognitif'),
      bentuk: count('bentuk_soal'),
      kesukaran: count('tingkat_kesukaran'),
      total: (form.items || []).length,
      bobot: (form.items || []).reduce((s, it) => s + (Number(it.bobot) || 0), 0),
    };
  }, [form.items]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nama_kisi.trim()) return toast.error('Nama kisi-kisi wajib diisi');
    if (!form.mata_pelajaran) return toast.error('Mata pelajaran wajib dipilih');

    const nomorList = (form.items || []).map((it) => Number(it.nomor_soal)).filter((n) => n > 0);
    if (new Set(nomorList).size !== nomorList.length) return toast.error('Nomor soal tidak boleh duplikat dalam satu kisi-kisi');

    onSave({
      ...form,
      jumlah_soal_rencana: Number(form.jumlah_soal_rencana) || form.items.length,
      items: (form.items || []).map((it, idx) => ({ ...it, nomor: idx + 1 })),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[820px] max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-emerald-700">
            {initial ? 'Edit Kisi-Kisi Soal' : 'Tambah Kisi-Kisi Soal'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Label className="text-xs">Nama Kisi-Kisi *</Label>
              <Input value={form.nama_kisi} onChange={(e) => set({ nama_kisi: e.target.value })} placeholder="Contoh: Kisi-Kisi PTS Matematika Kelas X" />
            </div>

            <div>
              <Label className="text-xs">Tahun Pelajaran</Label>
              <Input value={form.tahun_ajaran} onChange={(e) => set({ tahun_ajaran: e.target.value })} placeholder="2026/2027" />
            </div>
            <div>
              <Label className="text-xs">Semester</Label>
              <Select value={form.semester} onValueChange={(v) => set({ semester: v })}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ganjil">Ganjil</SelectItem>
                  <SelectItem value="Genap">Genap</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Mata Pelajaran *</Label>
              <Select
                value={form.mata_pelajaran}
                onValueChange={(v) => {
                  const sub = subjects.find((s) => s.nama_mapel === v);
                  set({ mata_pelajaran: v, mata_pelajaran_id: sub?.id || '' });
                }}
              >
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Pilih mata pelajaran" /></SelectTrigger>
                <SelectContent className="max-h-60">
                  {[...new Set(subjects.map((s) => s.nama_mapel))].filter(Boolean).map((name) => (
                    <SelectItem key={name} value={name}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Jenis Ujian</Label>
              <Select value={form.jenis_ujian} onValueChange={(v) => set({ jenis_ujian: v })}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-60">
                  {JENIS_UJIAN.map((j) => <SelectItem key={j} value={j}>{j}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Guru Penyusun</Label>
              <Select
                value={form.guru_id || 'none'}
                onValueChange={(v) => {
                  const t = teachers.find((x) => x.id === v);
                  set({ guru_id: v === 'none' ? '' : v, guru_nama: t?.nama || '' });
                }}
              >
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Pilih guru" /></SelectTrigger>
                <SelectContent className="max-h-60">
                  <SelectItem value="none">-</SelectItem>
                  {teachers.map((t) => <SelectItem key={t.id} value={t.id}>{t.nama}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Tanggal Penyusunan</Label>
              <Input type="date" value={form.tanggal_penyusunan || ''} onChange={(e) => set({ tanggal_penyusunan: e.target.value })} />
            </div>

            <div>
              <Label className="text-xs">Jumlah Soal Rencana</Label>
              <Input type="number" min={0} value={form.jumlah_soal_rencana ?? ''} onChange={(e) => set({ jumlah_soal_rencana: Number(e.target.value) })} />
            </div>
            <div>
              <Label className="text-xs">Keterangan</Label>
              <Input value={form.keterangan || ''} onChange={(e) => set({ keterangan: e.target.value })} placeholder="Opsional" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <Label className="text-xs font-semibold">Kelas Sasaran</Label>
              {classes.length > 0 && (
                <button
                  type="button"
                  className="text-xs text-emerald-600 underline"
                  onClick={() => {
                    const allIds = classes.map((c) => c.id);
                    const allSelected = allIds.every((id) => (form.kelas_ids || []).includes(id));
                    set({ kelas_ids: allSelected ? [] : allIds, kelas_nama: allSelected ? '' : classes.map((c) => c.nama_kelas).join(', ') });
                  }}
                >
                  {classes.every((c) => (form.kelas_ids || []).includes(c.id)) ? 'Batalkan Semua' : 'Pilih Semua'}
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-1.5 max-h-32 overflow-y-auto border rounded-lg p-2">
              {classes.map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-emerald-50 rounded px-1 py-0.5">
                  <input type="checkbox" checked={(form.kelas_ids || []).includes(c.id)} onChange={() => toggleKelas(c)} className="accent-emerald-600" />
                  {c.nama_kelas}
                </label>
              ))}
              {classes.length === 0 && <p className="text-xs text-gray-400 col-span-3">Belum ada data kelas</p>}
            </div>
          </div>

          <BlueprintItemsEditor items={form.items || []} onChange={(items) => set({ items })} />

          <div className="border rounded-lg p-3 bg-emerald-50/60 text-xs space-y-1">
            <p className="font-semibold text-emerald-700">Ringkasan Distribusi</p>
            <p>Jumlah soal: <b>{summary.total}</b> — bobot total: <b>{summary.bobot}</b>{form.jumlah_soal_rencana ? ` — rencana: ${form.jumlah_soal_rencana}` : ''}</p>
            <p>Level kognitif: {Object.entries(summary.level).map(([k, v]) => `${k} (${v})`).join(', ') || '-'}</p>
            <p>Bentuk soal: {Object.entries(summary.bentuk).map(([k, v]) => `${k} (${v})`).join(', ') || '-'}</p>
            <p>Kesukaran: {Object.entries(summary.kesukaran).map(([k, v]) => `${k} (${v})`).join(', ') || '-'}</p>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>Batal</Button>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isSaving}>
              {isSaving ? 'Menyimpan...' : 'Simpan Kisi-Kisi'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}