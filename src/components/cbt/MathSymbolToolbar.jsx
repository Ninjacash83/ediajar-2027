import React, { useState } from 'react';

const SYMBOL_GROUPS = [
  {
    label: 'Operasi',
    symbols: ['+', '−', '×', '÷', '=', '≠', '±', '∓', '%', '‰'],
  },
  {
    label: 'Variabel & Kurung',
    symbols: ['𝑥', '𝑦', '(', ')', '[', ']', '{', '}', '|', '‖'],
  },
  {
    label: 'Perbandingan',
    symbols: ['<', '>', '≤', '≥', '≈', '∝', '~', '≡'],
  },
  {
    label: 'Pangkat & Akar',
    symbols: ['²', '³', '⁴', '⁰', '¹', '⁵', '⁶', '⁷', '⁸', '⁹', '√', '∛', '∜'],
  },
  {
    label: 'Pecahan',
    symbols: ['½', '⅓', '¼', '¾', '⅔', '⅛', '⅜', '⅝', '⅞'],
  },
  {
    label: 'Huruf Yunani',
    symbols: ['π', 'α', 'β', 'γ', 'δ', 'θ', 'λ', 'μ', 'σ', 'φ', 'ω', 'Σ', 'Δ', 'Ω', 'Π'],
  },
  {
    label: 'Geometri',
    symbols: ['°', '∠', '⊥', '∥', '△', '□', '○', '⌀', '∡'],
  },
  {
    label: 'Kalkulus & Himpunan',
    symbols: ['∫', '∂', '∞', '∈', '∉', '⊂', '⊃', '∪', '∩', '∑', '∏'],
  },
  {
    label: 'Logika & Lain-lain',
    symbols: ['∴', '∵', '⇒', '⇔', '→', '←', '↑', '↓', '∀', '∃', '¬'],
  },
];

export default function MathSymbolToolbar({ onInsert }) {
  const [activeGroup, setActiveGroup] = useState(0);

  return (
    <div className="border border-gray-200 rounded-lg bg-gray-50 p-3 mb-1">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs font-semibold text-gray-500">Simbol Matematika:</span>
      </div>

      {/* Group tabs */}
      <div className="flex flex-wrap gap-1 mb-2">
        {SYMBOL_GROUPS.map((group, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveGroup(idx)}
            className={`px-2 py-1 rounded text-xs font-medium transition-all ${
              activeGroup === idx
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-blue-50'
            }`}
          >
            {group.label}
          </button>
        ))}
      </div>

      {/* Symbols */}
      <div className="flex flex-wrap gap-1">
        {SYMBOL_GROUPS[activeGroup].symbols.map((sym) => (
          <button
            key={sym}
            type="button"
            onClick={() => onInsert(sym)}
            title={sym}
            className="w-9 h-9 flex items-center justify-center bg-white border border-gray-200 rounded text-base font-medium hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all shadow-sm"
          >
            {sym}
          </button>
        ))}
      </div>
    </div>
  );
}