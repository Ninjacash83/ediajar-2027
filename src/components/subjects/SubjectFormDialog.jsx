import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { baseSubjectName } from '@/lib/subjectUtils';

const emptyForm = { nama_mapel: '', jumlah_jam: '', kkm: '75', guru_pengampu_id: '', kelas_ids: [], jam_per_kelas: {} };

export default function SubjectFormDialog({ open, subject, classes = [], teachers = [], isProcessing, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!open) return;
    setForm(subject ? {
      nama_mapel: subject.nama_mapel || '',
      jumlah_jam: subject.jumlah_jam?.toString() || '',
      kkm: subject.kkm?.toString() || '75',
      guru_pengampu_id: subject.guru_pengampu_id || '',
      kelas_ids: subject.kelas_ids || [],
      jam_per_kelas: subject.jam_per_kelas || {},
    } : emptyForm);
  }, [open, subject]);

  const toggleKelas = (id) => setForm((f) => {
    if (f.kelas_ids.includes(id)) {
      return { ...f, kelas_ids: f.kelas_ids.filter((x) => x !== id) };
    }
    return {
      ...f,
      kelas_ids: [...f.kelas_ids, id],
      jam_per_kelas: { ...f.jam_per_kelas, [id]: f.jam_per_kelas[id] ?? f.jumlah_jam },
    };
  });

  const setJamKelas = (id, value) => setForm((f) => ({ ...f, jam_per_kelas: { ...f.jam_per_kelas, [id]: value } }));

  const cleaned = baseSubjectName(form.nama_mapel);
  const hasSuffix = form.nama_mapel.trim() !== '' && cleaned !== form.nama_mapel.trim();

  const handleSubmit = (e) => {
    e.preventDefault();
    const jumlah = parseInt(form.jumlah_jam) || 0;
    const jam_per_kelas = {};
    form.kelas_ids.forEach((id) => {
      const value = parseInt(form.jam_per_kelas[id]);
      jam_per_kelas[id] = value > 0 ? value : jumlah;
    });
    onSubmit({
      ...form,
      nama_mapel: cleaned,
      kelas_ids: form.kelas_ids,
      jumlah_jam: jumlah,
      jam_per_kelas,
      kkm: parseInt(form.kkm) || 75,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{subject ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Nama Mata Pelajaran *</Label>
            <Input
              value={form.nama_mapel}
              onChange={(e) => setForm({ ...form, nama_mapel: e.target.value })}
              placeholder="Matematika, Bahasa Indonesia, dll"
              required
            />
            {hasSuffix ? (
              <p className="text-xs text-amber-600 mt-1">Angka kelas pada nama dihapus otomatis menjadi "{cleaned}" — kelasnya pilih di bawah.</p>
            ) : (
              <p className="text-xs text-gray-500 mt-1">Tulis nama mapel saja tanpa angka kelas.</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <Label>Kelas</Label>
              <div className="flex gap-2 text-xs font-semibold">
                <button type="button" onClick={() => setForm({ ...form, kelas_ids: classes.map((c) => c.id) })} className="text-emerald-600">Pilih semua</button>
                <button type="button" onClick={() => setForm({ ...form, kelas_ids: [] })} className="text-gray-500">Kosongkan</button>
              </div>
            </div>
            <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-2 flex flex-wrap gap-1.5">
              {classes.length === 0 ? (
                <p className="text-xs text-gray-500 p-1">Belum ada data kelas.</p>
              ) : classes.map((c) => {
                const active = form.kelas_ids.includes(c.id);
                return (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => toggleKelas(c.id)}
                    className={`px-2.5 py-1 rounded-full border text-xs font-semibold transition-colors ${active ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                  >
                    {c.nama_kelas}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-gray-500 mt-1">Satu mapel bisa dipakai beberapa kelas sekaligus.</p>
          </div>

          <div>
            <Label>Jumlah Jam per Minggu *</Label>
            <Input
              type="number"
              min="1"
              value={form.jumlah_jam}
              onChange={(e) => setForm({ ...form, jumlah_jam: e.target.value })}
              required
            />
            <p className="text-xs text-gray-500 mt-1">Dipakai untuk semua kelas, kecuali diatur khusus di bawah.</p>
          </div>

          {form.kelas_ids.length > 1 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
              <p className="text-xs font-semibold text-emerald-800 mb-2">Jam per kelas (boleh berbeda)</p>
              <div className="grid grid-cols-2 gap-2">
                {form.kelas_ids.map((id) => {
                  const kelas = classes.find((c) => c.id === id);
                  return (
                    <div key={id} className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-700 w-14 truncate">{kelas?.nama_kelas || '?'}</span>
                      <Input
                        type="number"
                        min="1"
                        className="h-8 text-sm"
                        value={form.jam_per_kelas[id] ?? form.jumlah_jam}
                        onChange={(e) => setJamKelas(id, e.target.value)}
                      />
                      <span className="text-xs text-gray-500">jam</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <div>
            <Label>KKM (Kriteria Ketuntasan Minimal) *</Label>
            <Input
              type="number"
              min="0"
              max="100"
              value={form.kkm}
              onChange={(e) => setForm({ ...form, kkm: e.target.value })}
              required
            />
          </div>
          <div>
            <Label>Guru Pengampu</Label>
            <Select value={form.guru_pengampu_id} onValueChange={(v) => setForm({ ...form, guru_pengampu_id: v })}>
              <SelectTrigger><SelectValue placeholder="Pilih Guru" /></SelectTrigger>
              <SelectContent>
                {teachers.map((teacher) => (
                  <SelectItem key={teacher.id} value={teacher.id}>{teacher.nama}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isProcessing}>Batal</Button>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isProcessing}>
              {subject ? 'Simpan Perubahan' : 'Tambah Mapel'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}