import React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';

// Langkah isian teks bebas (catatan / refleksi / umpan balik). Opsional: pilihan Tindak Lanjut (supervisi).
export default function TextFieldsStep({ title, fields, values = {}, onChange, disabled, opsi, opsiLabel }) {
  const picked = values.tindak_lanjut || [];
  const toggle = (o) => onChange('tindak_lanjut', picked.includes(o) ? picked.filter((x) => x !== o) : [...picked, o]);
  return (
    <div className="space-y-4">
      <h3 className="font-bold text-gray-800">{title}</h3>
      {fields.map((f) => (
        <div key={f.key} className="space-y-1">
          <label className="text-sm font-semibold text-gray-700">{f.label}</label>
          <Textarea rows={3} disabled={disabled} value={values[f.key] || ''} onChange={(e) => onChange(f.key, e.target.value)} />
        </div>
      ))}
      {opsi && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-gray-700">{opsiLabel}</p>
          {opsi.map((o) => (
            <label key={o} className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" disabled={disabled} checked={picked.includes(o)} onChange={() => toggle(o)} className="w-4 h-4" />
              {o}
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" disabled={disabled} checked={picked.includes('Lainnya')} onChange={() => toggle('Lainnya')} className="w-4 h-4" />
            Lainnya:
            <Input className="h-8 max-w-xs" disabled={disabled || !picked.includes('Lainnya')} value={values.tindak_lanjut_lainnya || ''} onChange={(e) => onChange('tindak_lanjut_lainnya', e.target.value)} />
          </label>
        </div>
      )}
    </div>
  );
}