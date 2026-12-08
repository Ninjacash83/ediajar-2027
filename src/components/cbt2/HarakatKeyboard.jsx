import React, { useState } from 'react';

const GROUPS = [
  {
    label: 'Huruf Hijaiyah',
    items: ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', 'ء', 'أ', 'إ', 'آ', 'ة', 'ى', 'ئ', 'ؤ'],
  },
  {
    label: 'Harakat',
    items: ['َ', 'ِ', 'ُ', 'ً', 'ٍ', 'ٌ', 'ْ', 'ّ', 'ٰ', 'ٱ'],
  },
  {
    label: 'Angka & Tanda',
    items: ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '،', '؛', '؟', 'ﷺ', '﷽'],
  },
];

export default function HarakatKeyboard({ onInsert }) {
  const [active, setActive] = useState(0);

  return (
    <div className="border border-emerald-200 rounded-lg bg-emerald-50/60 p-2">
      <div className="flex flex-wrap gap-1 mb-2">
        {GROUPS.map((g, i) => (
          <button
            key={g.label}
            type="button"
            onClick={() => setActive(i)}
            className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
              active === i ? 'bg-emerald-600 text-white' : 'bg-white text-emerald-700 border border-emerald-200'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1" dir="rtl">
        {GROUPS[active].items.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => onInsert(ch)}
            className="w-8 h-8 flex items-center justify-center bg-white border border-emerald-200 rounded text-lg hover:bg-emerald-500 hover:text-white transition-colors"
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  );
}