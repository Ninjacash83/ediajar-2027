import React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { indicatorKey } from '@/lib/supervisi/scoring';

export default function IndicatorStep({ cfg, section, scores, onScore, disabled, subtotal }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="font-bold text-gray-800">{section.title}</h3>
        <span className="text-sm font-semibold text-blue-700">Jumlah Skor {section.id} = {subtotal.score} / {subtotal.max}</span>
      </div>
      <p className="text-xs text-gray-500">Skor: 4 Sangat Baik · 3 Baik · 2 Cukup · 1 {cfg.criteria[3].text.split(' –')[0]}</p>
      {section.indicators.map((text, i) => {
        const key = indicatorKey(section.id, i + 1);
        const cur = scores[key] || {};
        return (
          <div key={key} className={`rounded-xl border p-3 ${cur.score ? 'bg-white' : 'bg-amber-50/40 border-amber-200'}`}>
            <div className="flex gap-3">
              <span className="w-7 h-7 shrink-0 rounded-full bg-blue-100 text-blue-700 text-sm font-bold flex items-center justify-center">{i + 1}</span>
              <div className="flex-1 min-w-0 space-y-2">
                <p className="text-sm text-gray-800">{text}</p>
                <div className="flex gap-2 flex-wrap" role="radiogroup" aria-label={`Skor indikator ${i + 1}`}>
                  {[1, 2, 3, 4].map((n) => (
                    <label key={n} className={`cursor-pointer select-none w-11 h-10 rounded-lg border flex items-center justify-center text-sm font-bold transition-colors ${cur.score === n ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 hover:bg-blue-50'} ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}>
                      <input type="radio" className="sr-only" name={key} value={n} checked={cur.score === n} disabled={disabled} onChange={() => onScore(key, { score: n })} />
                      {n}
                    </label>
                  ))}
                </div>
                <Textarea rows={1} disabled={disabled} placeholder="Bukti/Catatan observasi" className="text-sm min-h-[36px]" value={cur.note || ''} onChange={(e) => onScore(key, { note: e.target.value })} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}