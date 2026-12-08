import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';

export const LEVEL_KOGNITIF = [
  'C1: Mengingat',
  'C2: Memahami',
  'C3: Menerapkan',
  'C4: Menganalisis',
  'C5: Mengevaluasi',
  'C6: Mencipta',
];

export const BENTUK_SOAL = [
  'Pilihan Ganda',
  'Pilihan Ganda Kompleks',
  'Benar/Salah',
  'Menjodohkan',
  'Isian Singkat',
  'Uraian',
];

export const TINGKAT_KESUKARAN = ['Mudah', 'Sedang', 'Sukar'];

export const emptyItem = (index, usedNumbers = []) => {
  let nomor = index + 1;
  while (usedNumbers.includes(nomor)) nomor += 1;
  return {
    nomor: index + 1,
    kompetensi: '',
    tujuan_pembelajaran: '',
    materi: '',
    indikator_soal: '',
    level_kognitif: 'C2: Memahami',
    bentuk_soal: 'Pilihan Ganda',
    nomor_soal: nomor,
    tingkat_kesukaran: 'Sedang',
    bobot: 1,
  };
};

export default function BlueprintItemsEditor({ items = [], onChange }) {
  const update = (idx, patch) => onChange(items.map((it, i) => (i === idx ? { ...it, ...patch } : it)));

  const addRow = () => {
    const used = items.map((it) => Number(it.nomor_soal) || 0);
    onChange([...items, emptyItem(items.length, used)]);
  };

  const removeRow = (idx) => onChange(items.filter((_, i) => i !== idx).map((it, i) => ({ ...it, nomor: i + 1 })));

  const moveRow = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [row] = next.splice(idx, 1);
    next.splice(target, 0, row);
    onChange(next.map((it, i) => ({ ...it, nomor: i + 1 })));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-semibold">Detail Indikator ({items.length} baris)</Label>
        <Button type="button" size="sm" variant="outline" onClick={addRow}>
          <Plus className="w-3.5 h-3.5 mr-1" /> Tambah Baris
        </Button>
      </div>

      {items.length === 0 && (
        <p className="text-xs text-gray-500 border border-dashed rounded-lg p-4 text-center">
          Belum ada indikator. Klik "Tambah Baris" untuk mulai menyusun kisi-kisi.
        </p>
      )}

      <div className="space-y-3 max-h-[42vh] overflow-y-auto pr-1">
        {items.map((it, idx) => (
          <div key={idx} className="border rounded-lg p-3 bg-slate-50 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Indikator #{idx + 1}</span>
              <div className="flex items-center gap-1">
                <Button type="button" size="icon" variant="ghost" className="h-6 w-6" onClick={() => moveRow(idx, -1)}>
                  <ArrowUp className="w-3 h-3" />
                </Button>
                <Button type="button" size="icon" variant="ghost" className="h-6 w-6" onClick={() => moveRow(idx, 1)}>
                  <ArrowDown className="w-3 h-3" />
                </Button>
                <Button type="button" size="icon" variant="ghost" className="h-6 w-6 text-red-500" onClick={() => removeRow(idx)}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2">
                <Label className="text-xs">Kompetensi / Capaian Pembelajaran</Label>
                <Textarea rows={2} value={it.kompetensi || ''} onChange={(e) => update(idx, { kompetensi: e.target.value })} placeholder="Contoh: Peserta didik mampu menganalisis..." />
              </div>
              <div className="col-span-2">
                <Label className="text-xs">Tujuan Pembelajaran</Label>
                <Textarea rows={2} value={it.tujuan_pembelajaran || ''} onChange={(e) => update(idx, { tujuan_pembelajaran: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">Materi Pokok</Label>
                <Input value={it.materi || ''} onChange={(e) => update(idx, { materi: e.target.value })} placeholder="Contoh: Sistem Persamaan Linear" />
              </div>
              <div>
                <Label className="text-xs">Indikator Soal</Label>
                <Input value={it.indikator_soal || ''} onChange={(e) => update(idx, { indikator_soal: e.target.value })} placeholder="Contoh: Disajikan data, peserta didik dapat..." />
              </div>
              <div>
                <Label className="text-xs">Level Kognitif</Label>
                <Select value={it.level_kognitif || ''} onValueChange={(v) => update(idx, { level_kognitif: v })}>
                  <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Pilih level" /></SelectTrigger>
                  <SelectContent>{LEVEL_KOGNITIF.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Bentuk Soal</Label>
                <Select value={it.bentuk_soal || ''} onValueChange={(v) => update(idx, { bentuk_soal: v })}>
                  <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Pilih bentuk" /></SelectTrigger>
                  <SelectContent>{BENTUK_SOAL.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Nomor Soal</Label>
                <Input type="number" min={1} value={it.nomor_soal ?? ''} onChange={(e) => update(idx, { nomor_soal: Number(e.target.value) })} className="h-8" />
              </div>
              <div>
                <Label className="text-xs">Tingkat Kesukaran</Label>
                <Select value={it.tingkat_kesukaran || ''} onValueChange={(v) => update(idx, { tingkat_kesukaran: v })}>
                  <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Pilih" /></SelectTrigger>
                  <SelectContent>{TINGKAT_KESUKARAN.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Bobot Soal</Label>
                <Input type="number" min={0} value={it.bobot ?? ''} onChange={(e) => update(idx, { bobot: Number(e.target.value) })} className="h-8" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}