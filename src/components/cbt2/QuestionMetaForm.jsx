import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const TIPE_SOAL = ['Pilihan Ganda', 'Pilihan Ganda Kompleks', 'Benar/Salah', 'Isian Singkat', 'Esai'];
const KOGNITIF = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
const KESUKARAN = ['Mudah', 'Sedang', 'Sukar'];

export default function QuestionMetaForm({ draft, onChange, subjects, classes }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="sm:col-span-2">
        <Label className="text-xs text-gray-600">Bentuk Soal</Label>
        <Select value={draft.tipe_soal} onValueChange={(v) => onChange('tipe_soal', v)}>
          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            {TIPE_SOAL.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs text-gray-600">Mata Pelajaran</Label>
        <Select
          value={draft.mata_pelajaran_id || 'none'}
          onValueChange={(v) => {
            if (v === 'none') { onChange('mata_pelajaran_id', ''); onChange('mata_pelajaran_nama', ''); return; }
            const s = subjects.find((x) => x.id === v);
            onChange('mata_pelajaran_id', v);
            onChange('mata_pelajaran_nama', s?.nama_mapel || '');
          }}
        >
          <SelectTrigger className="mt-1"><SelectValue placeholder="Pilih mapel" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">— Tidak ditentukan —</SelectItem>
            {subjects.map((s) => <SelectItem key={s.id} value={s.id}>{s.nama_mapel}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs text-gray-600">Kelas</Label>
        <Select
          value={draft.kelas_id || 'none'}
          onValueChange={(v) => {
            if (v === 'none') { onChange('kelas_id', ''); onChange('kelas_nama', ''); return; }
            const c = classes.find((x) => x.id === v);
            onChange('kelas_id', v);
            onChange('kelas_nama', c?.nama_kelas || '');
          }}
        >
          <SelectTrigger className="mt-1"><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">— Semua kelas —</SelectItem>
            {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs text-gray-600">Kategori / Materi</Label>
        <Input
          className="mt-1"
          value={draft.kategori || ''}
          onChange={(e) => onChange('kategori', e.target.value)}
          placeholder="mis. Aljabar, Teks Eksposisi"
        />
      </div>

      <div>
        <Label className="text-xs text-gray-600">Semester</Label>
        <Select value={draft.semester || 'Ganjil'} onValueChange={(v) => onChange('semester', v)}>
          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Ganjil">Ganjil</SelectItem>
            <SelectItem value="Genap">Genap</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs text-gray-600">Level Kognitif</Label>
        <Select value={draft.level_kognitif || 'C2'} onValueChange={(v) => onChange('level_kognitif', v)}>
          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            {KOGNITIF.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs text-gray-600">Tingkat Kesukaran</Label>
        <Select value={draft.tingkat_kesukaran || 'Sedang'} onValueChange={(v) => onChange('tingkat_kesukaran', v)}>
          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            {KESUKARAN.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs text-gray-600">Bobot Nilai</Label>
        <Input
          type="text"
          inputMode="decimal"
          className="mt-1"
          placeholder="mis. 2,5"
          value={draft.bobot ?? 1}
          onChange={(e) => {
            const raw = e.target.value.replace(',', '.');
            if (raw !== '' && !/^\d*\.?\d*$/.test(raw)) return;
            onChange('bobot', raw === '' ? '' : Number(raw));
          }}
        />
      </div>
    </div>
  );
}