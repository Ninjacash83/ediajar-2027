import React, { useState } from 'react';
import { toast } from 'sonner';
import moment from 'moment';
import { BookHeart, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { isoDate } from '@/lib/anaksholeh/progress';

const PERASAAN = ['Sangat Baik', 'Baik', 'Biasa', 'Kurang Baik'];

export default function ReflectionPanel({ student, programId, reflections = [], onSaved, canRespond = false, respondentName = '' }) {
  const [form, setForm] = useState({ tanggal: isoDate(), isi: '', syukur: '', target_besok: '', perasaan: 'Baik' });
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!student?.id || !form.isi.trim()) { toast.error('Tuliskan refleksi terlebih dahulu'); return; }
    setSaving(true);
    try {
      await base44.entities.KAIHReflection.create({
        siswa_id: student.id,
        siswa_nama: student.nama,
        kelas_id: student.kelas_id || '',
        tanggal: form.tanggal,
        program_id: programId || '',
        perasaan: form.perasaan,
        isi: form.isi.trim(),
        syukur: form.syukur,
        target_besok: form.target_besok,
        status: 'Menunggu Tanggapan',
      });
      toast.success('Jurnal refleksi tersimpan');
      setForm({ tanggal: isoDate(), isi: '', syukur: '', target_besok: '', perasaan: 'Baik' });
      onSaved?.();
    } catch {
      toast.error('Gagal menyimpan refleksi');
    } finally {
      setSaving(false);
    }
  };

  const respond = async (row, text) => {
    if (!text?.trim()) return;
    await base44.entities.KAIHReflection.update(row.id, {
      tanggapan_guru: text,
      penanggung_guru: respondentName,
      status: 'Ditanggapi',
    });
    toast.success('Tanggapan tersimpan');
    onSaved?.();
  };

  return (
    <div className="space-y-3">
      {student?.id && (
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-slate-800">
            <BookHeart className="h-4 w-4 text-violet-500" /> Jurnal Refleksi Hari Ini
          </p>
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={form.tanggal}
                onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                className="h-9 rounded-md border border-slate-200 px-2 text-xs"
              />
              <Select value={form.perasaan} onValueChange={(v) => setForm({ ...form, perasaan: v })}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PERASAAN.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Textarea rows={3} placeholder="Apa yang aku pelajari dan rasakan hari ini?" value={form.isi} onChange={(e) => setForm({ ...form, isi: e.target.value })} />
            <Textarea rows={2} placeholder="Hal yang aku syukuri" value={form.syukur} onChange={(e) => setForm({ ...form, syukur: e.target.value })} />
            <Textarea rows={2} placeholder="Target baikku besok" value={form.target_besok} onChange={(e) => setForm({ ...form, target_besok: e.target.value })} />
            <button
              onClick={submit}
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-2.5 text-xs font-extrabold text-white disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" /> {saving ? 'Menyimpan...' : 'Simpan Refleksi'}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {reflections.length === 0 && (
          <p className="rounded-xl border border-gray-100 bg-white p-4 text-center text-sm text-gray-500 shadow-sm">Belum ada jurnal refleksi.</p>
        )}
        {reflections.map((row) => (
          <ReflectionRow key={row.id} row={row} canRespond={canRespond} onRespond={respond} />
        ))}
      </div>
    </div>
  );
}

function ReflectionRow({ row, canRespond, onRespond }) {
  const [text, setText] = useState('');
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold text-slate-500">
          {row.siswa_nama ? `${row.siswa_nama} · ` : ''}{moment(row.tanggal).format('DD MMM YYYY')}
        </p>
        <span className="rounded-full bg-violet-50 px-2 py-0.5 text-xs font-bold text-violet-600">{row.perasaan}</span>
      </div>
      <p className="mt-1 whitespace-pre-wrap text-xs text-slate-700">{row.isi}</p>
      {row.syukur && <p className="mt-1 text-[11px] text-slate-500"><span className="font-bold">Syukur:</span> {row.syukur}</p>}
      {row.target_besok && <p className="mt-0.5 text-[11px] text-slate-500"><span className="font-bold">Target besok:</span> {row.target_besok}</p>}
      {row.tanggapan_guru && (
        <p className="mt-1.5 rounded-xl bg-emerald-50 p-2 text-[11px] text-emerald-700">
          <span className="font-bold">Tanggapan {row.penanggung_guru || 'Guru'}:</span> {row.tanggapan_guru}
        </p>
      )}
      {canRespond && (
        <div className="mt-2 flex gap-1.5">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Tanggapan guru / wali kelas"
            className="h-8 flex-1 rounded-lg border border-slate-200 px-2 text-[11px]"
          />
          <button onClick={() => onRespond(row, text)} className="rounded-lg bg-slate-900 px-2 py-1 text-xs font-bold text-white">Kirim</button>
        </div>
      )}
    </div>
  );
}