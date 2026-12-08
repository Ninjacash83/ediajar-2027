import React from 'react';
import { Badge } from '@/components/ui/badge';
import MathHtml from '@/components/cbt2/MathHtml';
import { CheckCircle2 } from 'lucide-react';

const TIPE_LABEL = {
  'Pilihan Ganda': 'Pilihan Ganda',
  'Pilihan Ganda Kompleks': 'PG Kompleks',
  'Benar/Salah': 'Benar / Salah',
  'Isian Singkat': 'Isian Singkat',
  Esai: 'Esai',
};

export default function QuestionPreview({ draft }) {
  const opsi = draft?.opsi || [];
  const kunci = draft?.kunci || [];
  const isPG = draft?.tipe_soal === 'Pilihan Ganda' || draft?.tipe_soal === 'Pilihan Ganda Kompleks';
  const dir = draft?.rtl ? 'rtl' : 'ltr';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">{TIPE_LABEL[draft?.tipe_soal] || 'Soal'}</Badge>
        <Badge variant="outline">{draft?.level_kognitif || 'C2'}</Badge>
        <Badge variant="outline">{draft?.tingkat_kesukaran || 'Sedang'}</Badge>
        <Badge variant="outline">Bobot {draft?.bobot ?? 1}</Badge>
        {draft?.kategori ? <Badge variant="outline">{draft.kategori}</Badge> : null}
      </div>

      {draft?.pertanyaan ? (
        <MathHtml html={draft.pertanyaan} dir={dir} className="text-gray-800 leading-relaxed text-[15px]" />
      ) : (
        <p className="text-gray-400">Naskah soal belum diisi…</p>
      )}

      {draft?.gambar_url ? (
        <img src={draft.gambar_url} alt="Gambar soal" className="max-h-56 rounded-lg border border-gray-200" />
      ) : null}

      {isPG && opsi.length > 0 && (
        <div className="space-y-2">
          {opsi.map((o) => {
            const benar = kunci.includes(o.kode);
            return (
              <div
                key={o.kode}
                className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${
                  benar ? 'border-emerald-300 bg-emerald-50' : 'border-gray-200 bg-white'
                }`}
              >
                <span className={`w-6 h-6 flex-shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${benar ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                  {o.kode}
                </span>
                {o.teks ? (
                  <MathHtml as="span" html={o.teks} dir={dir} className="flex-1" />
                ) : (
                  <span className="flex-1 text-gray-400">—</span>
                )}
                {benar && <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5" />}
              </div>
            );
          })}
        </div>
      )}

      {(draft?.tipe_soal === 'Isian Singkat' || draft?.tipe_soal === 'Esai') && (
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-600">
          <p className="font-semibold mb-1">Kunci / jawaban diterima:</p>
          {(draft?.jawaban_alternatif || []).length > 0 ? (
            <ul className="list-disc list-inside">
              {draft.jawaban_alternatif.map((j, i) => <li key={i}><MathHtml as="span" html={j} /></li>)}
            </ul>
          ) : (
            <p className="italic text-gray-400">Belum diisi</p>
          )}
        </div>
      )}

      {draft?.pembahasan ? (
        <div className="rounded-lg bg-blue-50 border border-blue-200 px-3 py-2 text-sm text-blue-900">
          <p className="font-semibold mb-1">Pembahasan</p>
          <MathHtml html={draft.pembahasan} className="whitespace-pre-wrap" />
        </div>
      ) : null}

      {draft?.rubrik ? (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-900">
          <p className="font-semibold mb-1">Rubrik penilaian</p>
          <MathHtml html={draft.rubrik} className="whitespace-pre-wrap" />
        </div>
      ) : null}
    </div>
  );
}