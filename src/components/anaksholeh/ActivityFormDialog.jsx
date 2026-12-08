import React, { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Paperclip, Loader2, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import { isoDate, activeProgramFor, monthKey } from '@/lib/anaksholeh/progress';

export default function ActivityFormDialog({ open, onClose, habits, programs, student, onSaved, initialHabit }) {
  const fileRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ tanggal: isoDate(), habit_kode: '', indikator: [], aktivitas: '', catatan_siswa: '', bukti: [] });

  React.useEffect(() => {
    if (!open) return;
    setForm({ tanggal: isoDate(), habit_kode: initialHabit || '', indikator: [], aktivitas: '', catatan_siswa: '', bukti: [] });
  }, [open, initialHabit]);

  const habit = habits.find((h) => h.kode === form.habit_kode);
  const varian = (habit?.varian_indikator || []).find((v) => v.agama === student?.agama);
  const indikatorList = varian?.indikator || habit?.indikator || [];

  const toggleIndikator = (teks) => {
    setForm((f) => ({
      ...f,
      indikator: f.indikator.includes(teks) ? f.indikator.filter((t) => t !== teks) : [...f.indikator, teks],
    }));
  };

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
        uploaded.push({ url: file_uri, name: file.name });
      }
      setForm((f) => ({ ...f, bukti: [...f.bukti, ...uploaded] }));
      toast.success('Bukti terunggah');
    } catch {
      toast.error('Gagal mengunggah bukti');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const submit = async () => {
    if (!student?.id) { toast.error('Data siswa tidak ditemukan'); return; }
    if (!form.habit_kode) { toast.error('Pilih kebiasaan terlebih dahulu'); return; }
    if (!form.aktivitas.trim()) { toast.error('Tuliskan aktivitas yang dilakukan'); return; }

    const program = activeProgramFor(programs, { agama: student?.agama, date: form.tanggal });
    setSaving(true);
    try {
      await base44.entities.KAIHActivityLog.create({
        tanggal: form.tanggal,
        siswa_id: student.id,
        siswa_nama: student.nama,
        kelas_id: student.kelas_id || '',
        kelas_nama: '',
        habit_kode: habit?.kode || form.habit_kode,
        habit_nama: habit?.nama || '',
        indikator: form.indikator,
        aktivitas: form.aktivitas.trim(),
        catatan_siswa: form.catatan_siswa,
        bukti_urls: form.bukti,
        bukti_url: form.bukti[0]?.url || '',
        status: 'Pending Ortu',
        program_id: program?.id || '',
        program_nama: program?.nama || '',
        periode: monthKey(form.tanggal),
        sumber: 'Aktivitas Harian',
        poin: 1,
        riwayat: [{ waktu: new Date().toISOString(), oleh: student.nama, peran: 'Siswa', status: 'Pending Ortu', catatan: 'Aktivitas dikirim' }],
      });
      toast.success('Aktivitas terkirim, menunggu verifikasi');
      onSaved?.();
      onClose();
    } catch {
      toast.error('Gagal menyimpan aktivitas');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-extrabold">Isi Aktivitas 7 KAIH</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label className="mb-1 block text-xs font-bold text-slate-600">Tanggal</Label>
            <Input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} />
          </div>

          <div>
            <Label className="mb-1 block text-xs font-bold text-slate-600">Kebiasaan</Label>
            <Select value={form.habit_kode} onValueChange={(v) => setForm({ ...form, habit_kode: v, indikator: [] })}>
              <SelectTrigger><SelectValue placeholder="Pilih kebiasaan" /></SelectTrigger>
              <SelectContent>
                {habits.map((h) => (
                  <SelectItem key={h.kode} value={h.kode}>{h.urutan}. {h.nama}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {indikatorList.length > 0 && (
            <div>
              <Label className="mb-1 block text-xs font-bold text-slate-600">Indikator yang dicapai</Label>
              <div className="flex flex-wrap gap-1.5">
                {indikatorList.map((teks) => (
                  <button
                    key={teks}
                    type="button"
                    onClick={() => toggleIndikator(teks)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 transition ${
                      form.indikator.includes(teks)
                        ? 'bg-emerald-600 text-white ring-emerald-600'
                        : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {teks}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <Label className="mb-1 block text-xs font-bold text-slate-600">Aktivitas yang dilakukan</Label>
            <Textarea
              rows={3}
              placeholder="Contoh: Membantu orang tua membersihkan rumah"
              value={form.aktivitas}
              onChange={(e) => setForm({ ...form, aktivitas: e.target.value })}
            />
          </div>

          <div>
            <Label className="mb-1 block text-xs font-bold text-slate-600">Catatan siswa (opsional)</Label>
            <Textarea rows={2} value={form.catatan_siswa} onChange={(e) => setForm({ ...form, catatan_siswa: e.target.value })} />
          </div>

          <div>
            <Label className="mb-1 block text-xs font-bold text-slate-600">Bukti kegiatan (opsional)</Label>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
              Tambah foto / dokumen
            </button>
            <input ref={fileRef} type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={handleUpload} />
            <div className="mt-1.5">
              <UploadSizeHint text="Foto JPG/PNG atau PDF, maks 5 MB per file. Bukti disimpan privat." />
            </div>
            {form.bukti.length > 0 && (
              <ul className="mt-2 space-y-1">
                {form.bukti.map((b, i) => (
                  <li key={i} className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1 text-[11px] text-slate-600">
                    <span className="truncate">{b.name}</span>
                    <button onClick={() => setForm({ ...form, bukti: form.bukti.filter((_, idx) => idx !== i) })}>
                      <X className="h-3.5 w-3.5 text-slate-400" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            onClick={submit}
            disabled={saving}
            className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-extrabold text-white shadow-md disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Kirim Aktivitas'}
          </button>
          <p className="text-center text-xs text-slate-400">
            Aktivitas baru dihitung pada progress setelah diverifikasi orang tua/guru.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}