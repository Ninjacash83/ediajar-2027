import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { X, Save } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PROFILE_SECTIONS } from './profileFields';

const NUMBER_KEYS = new Set(
  PROFILE_SECTIONS.flatMap((s) => s.fields.filter((f) => f.type === 'number').map((f) => f.key))
);

export default function ProfileEditSheet({ open, onClose, studentData, onSaved }) {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !studentData) return;
    const init = {};
    PROFILE_SECTIONS.forEach((section) => {
      section.fields.forEach((f) => {
        init[f.key] = studentData[f.key] === undefined || studentData[f.key] === null ? '' : studentData[f.key];
      });
    });
    setForm(init);
  }, [open, studentData?.id]);

  if (!open) return null;

  const handleSave = async () => {
    if (!studentData?.id) return;
    setSaving(true);
    try {
      const payload = { ...form };
      NUMBER_KEYS.forEach((key) => {
        payload[key] = payload[key] === '' ? null : Number(payload[key]);
      });
      await base44.entities.Student.update(studentData.id, payload);
      toast.success('Data profil berhasil disimpan');
      onSaved?.();
      onClose();
    } catch (error) {
      toast.error('Gagal menyimpan data profil');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-slate-50">
      <div className="flex flex-shrink-0 items-center gap-3 border-b border-slate-200 bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-3">
        <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white" aria-label="Tutup">
          <X className="h-4 w-4" />
        </button>
        <p className="text-base font-bold text-white">Edit Data Profil</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto max-w-3xl space-y-4 pb-32">
          {PROFILE_SECTIONS.map((section) => (
            <div key={section.key} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/[0.04]">
              <p className="mb-3 flex items-center gap-2 text-sm font-extrabold text-slate-800">
                <span className="text-base">{section.emoji}</span>
                {section.title}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {section.fields.map((field) => (
                  <div key={field.key} className={field.full ? 'sm:col-span-2' : ''}>
                    <Label className="mb-1 block text-[11px] font-semibold text-slate-500">{field.label}</Label>
                    {field.type === 'select' ? (
                      <Select
                        value={form[field.key] ? String(form[field.key]) : '__empty__'}
                        onValueChange={(v) => setForm({ ...form, [field.key]: v === '__empty__' ? '' : v })}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue placeholder="Pilih..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__empty__">— Belum diisi —</SelectItem>
                          {field.options.map((opt) => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                        value={form[field.key] ?? ''}
                        onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                        className="h-9"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-shrink-0 border-t border-slate-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-3xl gap-2">
          <button onClick={onClose} className="flex-1 rounded-xl bg-slate-100 py-3 text-sm font-bold text-slate-600">
            Batal
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/20 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Menyimpan...' : 'Simpan Data'}
          </button>
        </div>
      </div>
    </div>
  );
}