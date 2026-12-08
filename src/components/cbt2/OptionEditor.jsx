import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import MathToolbar from '@/components/cbt2/MathToolbar';
import MathHtml from '@/components/cbt2/MathHtml';
import { Plus, Trash2, CheckCircle2, Sigma } from 'lucide-react';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export default function OptionEditor({ draft, onChange }) {
  const tipe = draft.tipe_soal;
  const opsi = draft.opsi || [];
  const kunci = draft.kunci || [];
  const isPG = tipe === 'Pilihan Ganda' || tipe === 'Pilihan Ganda Kompleks';
  const isBS = tipe === 'Benar/Salah';
  const multi = tipe === 'Pilihan Ganda Kompleks';
  const [mathTarget, setMathTarget] = useState(null);

  const setOpsi = (next) => onChange('opsi', next);

  const updateOpsi = (idx, teks) => {
    const next = opsi.map((o, i) => (i === idx ? { ...o, teks } : o));
    setOpsi(next);
  };

  const addOpsi = () => {
    const kode = LETTERS[opsi.length] || String(opsi.length + 1);
    setOpsi([...opsi, { kode, teks: '' }]);
  };

  const removeOpsi = (idx) => {
    const removed = opsi[idx]?.kode;
    setOpsi(opsi.filter((_, i) => i !== idx));
    onChange('kunci', kunci.filter((k) => k !== removed));
    if (mathTarget === idx) setMathTarget(null);
  };

  const toggleKunci = (kode) => {
    if (multi) {
      onChange('kunci', kunci.includes(kode) ? kunci.filter((k) => k !== kode) : [...kunci, kode]);
    } else {
      onChange('kunci', [kode]);
    }
  };

  // Sisipkan rumus ke pilihan jawaban / pembahasan sebagai $...$
  const insertMath = (latex, displayMode) => {
    const markup = displayMode ? `$$${latex}$$` : `$${latex}$`;
    if (mathTarget === 'pembahasan') {
      const prev = draft.pembahasan || '';
      onChange('pembahasan', `${prev}${prev && !/\s$/.test(prev) ? ' ' : ''}${markup}`);
      return;
    }
    const o = opsi[mathTarget];
    if (!o) return;
    const prev = o.teks || '';
    updateOpsi(mathTarget, `${prev}${prev && !/\s$/.test(prev) ? ' ' : ''}${markup}`);
  };

  const jawaban = draft.jawaban_alternatif || [];
  const setJawaban = (idx, val) => onChange('jawaban_alternatif', jawaban.map((j, i) => (i === idx ? val : j)));

  return (
    <div className="space-y-4">
      {isPG && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-gray-600">
              Pilihan Jawaban {multi ? '(kunci boleh lebih dari satu)' : '(pilih satu kunci)'}
            </Label>
            <Button type="button" size="sm" variant="outline" className="h-7 text-xs" onClick={addOpsi} disabled={opsi.length >= 5}>
              <Plus className="w-3 h-3 mr-1" /> Opsi
            </Button>
          </div>
          {opsi.map((o, idx) => {
            const benar = kunci.includes(o.kode);
            const hasMath = /\$|katex/.test(o.teks || '');
            return (
              <div key={o.kode} className="space-y-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleKunci(o.kode)}
                    title="Tandai kunci jawaban"
                    className={`w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                      benar ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-gray-300 text-gray-600 hover:border-emerald-500'
                    }`}
                  >
                    {benar ? <CheckCircle2 className="w-4 h-4" /> : o.kode}
                  </button>
                  <Input value={o.teks || ''} onChange={(e) => updateOpsi(idx, e.target.value)} placeholder={`Isi pilihan ${o.kode}`} />
                  <Button
                    type="button"
                    size="icon"
                    variant={mathTarget === idx ? 'default' : 'outline'}
                    className="h-8 w-8 flex-shrink-0"
                    title="Sisipkan rumus"
                    onClick={() => setMathTarget(mathTarget === idx ? null : idx)}
                  >
                    <Sigma className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-red-500 flex-shrink-0"
                    onClick={() => removeOpsi(idx)}
                    disabled={opsi.length <= 2}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
                {hasMath && (
                  <div className="ml-10 rounded border border-gray-200 bg-gray-50 px-2 py-1 text-sm text-gray-800 overflow-x-auto">
                    <MathHtml html={o.teks} />
                  </div>
                )}
                {mathTarget === idx && <div className="ml-10"><MathToolbar compact onInsert={insertMath} /></div>}
              </div>
            );
          })}
        </div>
      )}

      {isBS && (
        <div className="space-y-2">
          <Label className="text-xs text-gray-600">Kunci Jawaban</Label>
          <div className="flex gap-2">
            {['Benar', 'Salah'].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => onChange('kunci', [v])}
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                  kunci.includes(v) ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-gray-300 text-gray-700'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      )}

      {(tipe === 'Isian Singkat' || tipe === 'Esai') && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-gray-600">
              {tipe === 'Isian Singkat' ? 'Jawaban yang diterima (tidak peka huruf besar/kecil)' : 'Kunci uraian (opsional, untuk pembanding koreksi)'}
            </Label>
            <Button type="button" size="sm" variant="outline" className="h-7 text-xs" onClick={() => onChange('jawaban_alternatif', [...jawaban, ''])}>
              <Plus className="w-3 h-3 mr-1" /> Jawaban
            </Button>
          </div>
          {jawaban.map((j, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <Input value={j} onChange={(e) => setJawaban(idx, e.target.value)} placeholder={`Alternatif ${idx + 1}`} />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-red-500"
                onClick={() => onChange('jawaban_alternatif', jawaban.filter((_, i) => i !== idx))}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <div>
        <div className="flex items-center justify-between">
          <Label className="text-xs text-gray-600">Pembahasan</Label>
          <Button
            type="button"
            size="sm"
            variant={mathTarget === 'pembahasan' ? 'default' : 'outline'}
            className="h-7 text-xs"
            onClick={() => setMathTarget(mathTarget === 'pembahasan' ? null : 'pembahasan')}
          >
            <Sigma className="w-3 h-3 mr-1" /> Rumus
          </Button>
        </div>
        <Textarea
          className="mt-1 text-sm"
          rows={3}
          value={draft.pembahasan || ''}
          onChange={(e) => onChange('pembahasan', e.target.value)}
          placeholder="Penjelasan jawaban untuk ditampilkan setelah ujian. Rumus bisa ditulis di antara $...$"
        />
        {mathTarget === 'pembahasan' && <div className="mt-2"><MathToolbar compact onInsert={insertMath} /></div>}
        {/\$/.test(draft.pembahasan || '') && (
          <div className="mt-2 rounded border border-blue-200 bg-blue-50 px-2 py-1 text-sm text-blue-900 overflow-x-auto">
            <MathHtml html={draft.pembahasan} />
          </div>
        )}
      </div>

      {tipe === 'Esai' && (
        <div>
          <Label className="text-xs text-gray-600">Rubrik Penilaian</Label>
          <Textarea
            className="mt-1 text-sm"
            rows={3}
            value={draft.rubrik || ''}
            onChange={(e) => onChange('rubrik', e.target.value)}
            placeholder="mis. Skor 4 = jawaban lengkap; 3 = sebagian besar benar; …"
          />
        </div>
      )}
    </div>
  );
}