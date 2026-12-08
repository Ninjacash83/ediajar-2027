import React from 'react';
import { PredicateBadge } from './StatusBadge';

export default function RecapStep({ cfg, calc }) {
  return (
    <div className="space-y-4">
      <h3 className="font-bold text-gray-800">{cfg.recapTitle}</h3>
      <div className="border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-blue-50">
            <tr>
              <th className="p-2 text-left w-10">No.</th>
              <th className="p-2 text-left">{cfg.type === 'peer' ? 'Aspek Observasi' : 'Aspek'}</th>
              {cfg.type === 'peer' && <th className="p-2 text-center">Jumlah Indikator</th>}
              <th className="p-2 text-center">Skor Maksimal</th>
              <th className="p-2 text-center">Skor Perolehan</th>
            </tr>
          </thead>
          <tbody>
            {cfg.sections.map((s, i) => (
              <tr key={s.id} className="border-t">
                <td className="p-2">{i + 1}</td>
                <td className="p-2">{s.short}</td>
                {cfg.type === 'peer' && <td className="p-2 text-center">{s.indicators.length}</td>}
                <td className="p-2 text-center">{calc.sectionScores[s.id].max}</td>
                <td className="p-2 text-center font-semibold">{calc.sectionScores[s.id].score}</td>
              </tr>
            ))}
            <tr className="border-t bg-gray-50 font-bold">
              <td className="p-2" colSpan={2}>TOTAL</td>
              {cfg.type === 'peer' && <td className="p-2 text-center">{calc.count}</td>}
              <td className="p-2 text-center">{cfg.maxScore}</td>
              <td className="p-2 text-center">{calc.total}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="font-bold text-sm">{cfg.formulaText}</p>
      <div className="flex items-center gap-3 flex-wrap rounded-xl bg-blue-50 p-4">
        <span className="text-sm text-gray-600">{cfg.scoreLabel}</span>
        <span className="text-3xl font-bold text-blue-700">{calc.answered === calc.count ? calc.final : `${calc.final} (sementara)`}</span>
        <PredicateBadge predicate={calc.predicate} />
        <span className="text-xs text-gray-500 ml-auto">{calc.answered}/{calc.count} indikator terisi</span>
      </div>
      {cfg.predicates && (
        <div className="border rounded-lg overflow-hidden text-sm max-w-sm">
          {cfg.predicates.map((p) => (
            <div key={p.label} className="flex justify-between px-3 py-1.5 border-b last:border-b-0">
              <span>{p.range}</span><span>{p.label}</span>
            </div>
          ))}
        </div>
      )}
      {cfg.recapNote && <p className="text-sm text-gray-600">{cfg.recapNote}</p>}
    </div>
  );
}