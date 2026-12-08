import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function FollowupStep({ cfg, rows, onChange, disabled }) {
  const setCell = (i, key, val) => onChange(rows.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  return (
    <div className="space-y-3">
      <h3 className="font-bold text-gray-800">{cfg.followTitle}</h3>
      {rows.map((r, i) => (
        <div key={i} className="rounded-xl border p-3 space-y-2">
          <p className="text-xs font-bold text-blue-700">No. {i + 1}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {cfg.followCols.map((c) => (
              <div key={c.key} className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">{c.label}</label>
                <Input disabled={disabled} value={r[c.key] || ''} onChange={(e) => setCell(i, c.key, e.target.value)} />
              </div>
            ))}
          </div>
        </div>
      ))}
      {!disabled && rows.length < 10 && (
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...rows, {}])}>
          <Plus className="w-4 h-4" /> Tambah baris
        </Button>
      )}
    </div>
  );
}