import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MATH_GROUPS, renderLatex } from '@/lib/cbt2/math';
import { Sigma, Eye } from 'lucide-react';

export default function MathToolbar({ onInsert, compact = false }) {
  const [groupIdx, setGroupIdx] = useState(0);
  const [latex, setLatex] = useState('');
  const [display, setDisplay] = useState(false);

  const templates = useMemo(
    () => MATH_GROUPS[groupIdx].items.map((it) => ({ ...it, html: renderLatex(it.latex) })),
    [groupIdx]
  );
  const livePreview = useMemo(() => renderLatex(latex, display), [latex, display]);

  const insert = () => {
    if (!latex.trim()) return;
    onInsert?.(latex.trim(), display);
    setLatex('');
  };

  return (
    <div className="border border-indigo-200 rounded-lg bg-indigo-50/60 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-indigo-800 flex items-center gap-1">
          <Sigma className="w-3.5 h-3.5" /> Palet Rumus Matematika
        </p>
        <label className="flex items-center gap-1.5 text-xs text-indigo-800 cursor-pointer">
          <input type="checkbox" checked={display} onChange={(e) => setDisplay(e.target.checked)} className="rounded border-indigo-300" />
          Tampilkan sebagai baris tersendiri
        </label>
      </div>

      <div className="flex flex-wrap gap-1">
        {MATH_GROUPS.map((g, i) => (
          <button
            key={g.label}
            type="button"
            onClick={() => setGroupIdx(i)}
            className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
              i === groupIdx ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 border border-indigo-200 hover:bg-indigo-100'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className={`grid ${compact ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3'} gap-1.5`}>
        {templates.map((t) => (
          <button
            key={t.label}
            type="button"
            title={t.label}
            onClick={() => setLatex(t.latex)}
            className="bg-white border border-indigo-100 rounded px-2 py-1.5 text-left hover:border-indigo-400 hover:bg-white/80 transition-colors overflow-hidden"
          >
            <span className="block text-[10px] text-gray-500 truncate">{t.label}</span>
            <span
              className="block text-gray-800 overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: t.html }}
            />
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          value={latex}
          onChange={(e) => setLatex(e.target.value)}
          placeholder="\frac{a}{b}  atau  x^{2}+y^{2}"
          className="font-mono text-sm bg-white"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              insert();
            }
          }}
        />
        <Button type="button" size="sm" onClick={insert} disabled={!latex.trim()}>
          Sisipkan
        </Button>
      </div>

      {latex.trim() && (
        <div className="bg-white border border-indigo-100 rounded p-2 overflow-x-auto">
          <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-1 flex items-center gap-1">
            <Eye className="w-3 h-3" /> Pratinjau
          </p>
          <div className="text-gray-900 text-center" dangerouslySetInnerHTML={{ __html: livePreview }} />
        </div>
      )}
    </div>
  );
}