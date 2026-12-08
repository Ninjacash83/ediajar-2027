import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Minus, X, AlertCircle } from 'lucide-react';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';
import {
  JAM_LABELS, RUANG_OPTIONS, SESI_OPTIONS, STATUS_OPTIONS,
  buildJamRowsFromItem, emptyJamRows, buildSchedulePayload, getSesiNumber, validateScheduleForm,
} from '@/lib/examScheduleUtils';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const EMPTY_FORM = {
  nama_ujian: '', hari: '', tanggal: '', sesi: '1', ruangan: '',
  kelas_ids: [], keterangan: '', status: 'Terjadwal',
};

const emptyPair = () => ({ kelas_id: '', mapel: '' });

export default function ExamScheduleFormDialog({
  open, onClose, editingItem, examNames, classes, subjects = [], teachers = [],
  classWord, isAdmin, isProcessing, onSave, schedules = [],
}) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [jamRows, setJamRows] = useState(emptyJamRows());
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    if (!open) return;
    setErrors([]);
    if (editingItem) {
      setFormData({
        nama_ujian: editingItem.nama_ujian || '',
        hari: editingItem.hari || '',
        tanggal: editingItem.tanggal || '',
        sesi: String(getSesiNumber(editingItem)),
        ruangan: editingItem.ruangan || '',
        kelas_ids: editingItem.kelas_ids || [],
        keterangan: editingItem.keterangan || '',
        status: editingItem.status || 'Terjadwal',
      });
      setJamRows(buildJamRowsFromItem(editingItem));
    } else {
      setFormData(EMPTY_FORM);
      setJamRows(emptyJamRows());
    }
  }, [open, editingItem]);

  // Mata pelajaran yang berlaku untuk satu kelas (master Subject.kelas_ids)
  const subjectOptionsFor = (classId) =>
    subjects
      .filter((s) => !(s.kelas_ids || []).length || (s.kelas_ids || []).includes(classId))
      .reduce((acc, s) => {
        if (!acc.some((x) => x.nama_mapel === s.nama_mapel)) acc.push(s);
        return acc;
      }, [])
      .sort((a, b) => (a.nama_mapel || '').localeCompare(b.nama_mapel || ''));

  const updateJam = (index, field, value) => {
    setJamRows((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  };

  // Kelas & mapel disimpan sebagai pasangan, satu jam boleh berisi beberapa kelas/mapel
  const setPair = (jamIdx, pairIdx, field, value) => {
    setJamRows((prev) => prev.map((row, i) => {
      if (i !== jamIdx) return row;
      return {
        ...row,
        pairs: row.pairs.map((p, pi) => {
          if (pi !== pairIdx) return p;
          if (field === 'kelas_id') return { kelas_id: value, mapel: '' };
          return { ...p, [field]: value };
        }),
      };
    }));
  };

  const addPair = (jamIdx) => {
    setJamRows((prev) => prev.map((row, i) => (
      i === jamIdx ? { ...row, pairs: [...row.pairs, emptyPair()] } : row
    )));
  };

  const removePair = (jamIdx, pairIdx) => {
    setJamRows((prev) => prev.map((row, i) => (
      i === jamIdx ? { ...row, pairs: row.pairs.filter((_, pi) => pi !== pairIdx) } : row
    )));
  };

  // Ruang & pengawas per jam bisa lebih dari satu (mis. JAM I dipakai 3 ruang)
  const setRoom = (jamIdx, roomIdx, field, value) => {
    setJamRows((prev) => prev.map((row, i) => {
      if (i !== jamIdx) return row;
      return { ...row, rooms: row.rooms.map((r, ri) => (ri === roomIdx ? { ...r, [field]: value } : r)) };
    }));
  };

  const addRoom = (jamIdx) => {
    setJamRows((prev) => prev.map((row, i) => (
      i === jamIdx ? { ...row, rooms: [...row.rooms, { ruangan: '', pengawas: '' }] } : row
    )));
  };

  const removeRoom = (jamIdx, roomIdx) => {
    setJamRows((prev) => prev.map((row, i) => (
      i === jamIdx ? { ...row, rooms: row.rooms.filter((_, ri) => ri !== roomIdx) } : row
    )));
  };

  const addJam = () => {
    setJamRows((prev) => [
      ...prev,
      { label: JAM_LABELS[prev.length] || String(prev.length + 1), pairs: [emptyPair()], mulai: '', selesai: '', rooms: [{ ruangan: '', pengawas: '' }] },
    ]);
  };

  const removeJam = (index) => {
    setJamRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const kelasIds = [...new Set(jamRows.flatMap((r) => (r.pairs || []).map((p) => p.kelas_id)).filter(Boolean))];
    const ruangan = [...new Set(jamRows.flatMap((r) => (r.rooms || []).map((x) => x.ruangan)).filter(Boolean))].join(', ');
    const pengawas = [...new Set(jamRows.flatMap((r) => (r.rooms || []).map((x) => x.pengawas)).filter(Boolean))].join('\n');

    const merged = { ...formData, kelas_ids: kelasIds, ruangan, pengawas };
    const found = validateScheduleForm({
      formData: merged,
      jamRows,
      schedules,
      classes,
      editingId: editingItem?.id,
    });
    setErrors(found);
    if (found.length > 0) return;

    const payload = buildSchedulePayload({
      ...merged,
      jam_list: jamRows.map((r) => ({
        pairs: r.pairs,
        mulai: r.mulai,
        selesai: r.selesai,
        rooms: r.rooms,
      })),
    });
    onSave(payload);
  };

  const labelKelas = classWord || 'Kelas';

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="sm:max-w-[680px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent">
            {editingItem ? '✏️ Edit Jadwal Ujian' : '➕ Tambah Jadwal Ujian'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3 max-h-[75vh] overflow-y-auto pr-1">
          <div>
            <Label>Nama Ujian *</Label>
            <Select value={formData.nama_ujian} onValueChange={(v) => setFormData((p) => ({ ...p, nama_ujian: v }))}>
              <SelectTrigger><SelectValue placeholder="Pilih nama ujian" /></SelectTrigger>
              <SelectContent>
                {examNames.map((e) => <SelectItem key={e.id} value={e.nama_ujian}>{e.nama_ujian}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Hari *</Label>
              <Select value={formData.hari} onValueChange={(v) => setFormData((p) => ({ ...p, hari: v }))}>
                <SelectTrigger><SelectValue placeholder="Pilih Hari" /></SelectTrigger>
                <SelectContent>{DAYS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Tanggal *</Label>
              <Input type="date" value={formData.tanggal} onChange={(e) => setFormData((p) => ({ ...p, tanggal: e.target.value }))} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Sesi *</Label>
              <Select value={formData.sesi} onValueChange={(v) => setFormData((p) => ({ ...p, sesi: v }))}>
                <SelectTrigger><SelectValue placeholder="Sesi" /></SelectTrigger>
                <SelectContent>
                  {SESI_OPTIONS.map((n) => <SelectItem key={n} value={String(n)}>Sesi {n}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(v) => setFormData((p) => ({ ...p, status: v }))}>
                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Jam & Mata Pelajaran: banyak kelas/mapel per jam, satu ruang & pengawas per jam */}
          <div className="border rounded-lg p-3 space-y-2 bg-purple-50/50">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-purple-700">🕐 Jam &amp; Mata Pelajaran</Label>
              <button type="button" onClick={addJam} className="flex items-center gap-1 text-xs font-semibold text-purple-700 border border-purple-400 rounded px-2 py-0.5 hover:bg-purple-100">
                <Plus className="w-3 h-3" /> Tambah Jam
              </button>
            </div>

            {jamRows.length === 0 && (
              <p className="text-xs text-purple-700/70">Belum ada jam. Klik “Tambah Jam” untuk menambah.</p>
            )}

            {jamRows.map((row, idx) => (
              <div key={idx} className="border border-purple-200 rounded-lg p-2 bg-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-700">JAM {JAM_LABELS[idx] || idx + 1}</span>
                  <button type="button" onClick={() => removeJam(idx)} className="text-red-500 hover:bg-red-50 rounded p-0.5" title="Hapus jam">
                    <Minus className="w-3 h-3" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {row.pairs.map((pair, pIdx) => (
                    <div key={pIdx} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                      <div>
                        {pIdx === 0 && <Label className="text-xs text-gray-600">{labelKelas}</Label>}
                        <Select value={pair.kelas_id || ''} onValueChange={(v) => setPair(idx, pIdx, 'kelas_id', v)}>
                          <SelectTrigger className="h-8 text-sm"><SelectValue placeholder={`Pilih ${labelKelas.toLowerCase()}`} /></SelectTrigger>
                          <SelectContent position="popper" side="bottom" align="start" className="max-h-52">
                            {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.nama_kelas}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        {pIdx === 0 && <Label className="text-xs text-gray-600">Mata Pelajaran</Label>}
                        <Select value={pair.mapel || ''} onValueChange={(v) => setPair(idx, pIdx, 'mapel', v)} disabled={!pair.kelas_id}>
                          <SelectTrigger className="h-8 text-sm">
                            <SelectValue placeholder={pair.kelas_id ? 'Pilih mapel' : `Pilih ${labelKelas.toLowerCase()} dulu`} />
                          </SelectTrigger>
                          <SelectContent position="popper" side="bottom" align="start" className="max-h-52">
                            {subjectOptionsFor(pair.kelas_id).map((s) => (
                              <SelectItem key={s.id} value={s.nama_mapel}>{formatSubjectLabel(s, teachers, isAdmin)}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {row.pairs.length > 1 ? (
                        <button type="button" onClick={() => removePair(idx, pIdx)} className="h-8 w-6 flex items-center justify-center rounded text-red-500 hover:bg-red-50" title="Hapus kelas & mapel">
                          <X className="w-3 h-3" />
                        </button>
                      ) : <span className="w-6" />}
                    </div>
                  ))}
                  <button type="button" onClick={() => addPair(idx)} className="flex items-center gap-1 text-[11px] font-semibold text-purple-700 hover:text-purple-900">
                    <Plus className="w-3 h-3" /> Tambah Kelas &amp; Mapel
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs text-gray-600">Mulai</Label>
                    <Input type="time" value={row.mulai} onChange={(e) => updateJam(idx, 'mulai', e.target.value)} className="h-8 text-sm" />
                  </div>
                  <div>
                    <Label className="text-xs text-gray-600">Selesai</Label>
                    <Input type="time" value={row.selesai} onChange={(e) => updateJam(idx, 'selesai', e.target.value)} className="h-8 text-sm" />
                  </div>
                </div>

                <div className="rounded-md bg-purple-50/60 p-2 space-y-1.5">
                  <Label className="text-xs font-semibold text-purple-700">Ruang &amp; Pengawas</Label>
                  {row.rooms.map((room, rIdx) => (
                    <div key={rIdx} className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
                      <Select value={room.ruangan || ''} onValueChange={(v) => setRoom(idx, rIdx, 'ruangan', v)}>
                        <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Pilih ruang" /></SelectTrigger>
                        <SelectContent position="popper" side="bottom" align="start" className="max-h-52">
                          {RUANG_OPTIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Select value={room.pengawas || ''} onValueChange={(v) => setRoom(idx, rIdx, 'pengawas', v)}>
                        <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Pilih pengawas" /></SelectTrigger>
                        <SelectContent position="popper" side="bottom" align="start" className="max-h-52">
                          {teachers.filter((t) => t.status_aktif !== false).map((t) => (
                            <SelectItem key={t.id} value={t.nama}>{t.nama}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {row.rooms.length > 1 ? (
                        <button type="button" onClick={() => removeRoom(idx, rIdx)} className="h-8 w-6 flex items-center justify-center rounded text-red-500 hover:bg-red-50" title="Hapus ruang">
                          <X className="w-3 h-3" />
                        </button>
                      ) : <span className="w-6" />}
                    </div>
                  ))}
                  <button type="button" onClick={() => addRoom(idx)} className="flex items-center gap-1 text-[11px] font-semibold text-purple-700 hover:text-purple-900">
                    <Plus className="w-3 h-3" /> Tambah Ruang
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div>
            <Label>Keterangan</Label>
            <Input value={formData.keterangan} onChange={(e) => setFormData((p) => ({ ...p, keterangan: e.target.value }))} placeholder="Keterangan tambahan (opsional)" />
          </div>

          {errors.length > 0 && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3">
              <p className="flex items-center gap-1.5 text-sm font-bold text-red-700">
                <AlertCircle className="w-4 h-4" /> Periksa kembali jadwal:
              </p>
              <ul className="mt-1 list-disc pl-5 text-sm text-red-700 space-y-0.5">
                {errors.map((err) => <li key={err}>{err}</li>)}
              </ul>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isProcessing}>Batal</Button>
            <Button type="submit" className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800" disabled={isProcessing}>
              {editingItem ? '💾 Simpan Perubahan' : '➕ Tambah Jadwal'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}