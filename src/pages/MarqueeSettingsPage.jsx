import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save, Megaphone, Info, AlertTriangle, Star, Bell, Zap, CheckCircle, XCircle, Heart, Flame, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const BG_COLORS = [
  { label: 'Biru', value: 'bg-blue-600' },
  { label: 'Biru Tua', value: 'bg-blue-900' },
  { label: 'Hijau', value: 'bg-green-600' },
  { label: 'Merah', value: 'bg-red-600' },
  { label: 'Kuning', value: 'bg-yellow-400' },
  { label: 'Oranye', value: 'bg-orange-500' },
  { label: 'Ungu', value: 'bg-purple-600' },
  { label: 'Abu-abu', value: 'bg-gray-700' },
  { label: 'Hitam', value: 'bg-black' },
  { label: 'Putih', value: 'bg-white' },
  { label: 'Teal', value: 'bg-teal-600' },
  { label: 'Pink', value: 'bg-pink-500' },
];

const TEXT_COLORS = [
  { label: 'Putih', value: 'text-white' },
  { label: 'Hitam', value: 'text-black' },
  { label: 'Kuning', value: 'text-yellow-300' },
  { label: 'Biru', value: 'text-blue-200' },
  { label: 'Hijau', value: 'text-green-200' },
  { label: 'Merah', value: 'text-red-200' },
  { label: 'Abu-abu', value: 'text-gray-800' },
];

const FONT_STYLES = [
  { label: 'Normal', value: 'font-normal' },
  { label: 'Tebal (Bold)', value: 'font-bold' },
  { label: 'Miring (Italic)', value: 'italic' },
  { label: 'Tebal & Miring', value: 'font-bold italic' },
];

const FONT_SIZES = [
  { label: 'Kecil', value: 'text-xs' },
  { label: 'Normal', value: 'text-sm' },
  { label: 'Sedang', value: 'text-base' },
  { label: 'Besar', value: 'text-lg' },
];

const ICONS = [
  { label: 'Tidak Ada', value: 'none' },
  { label: 'Megaphone', value: 'Megaphone' },
  { label: 'Info', value: 'Info' },
  { label: 'Peringatan', value: 'AlertTriangle' },
  { label: 'Bintang', value: 'Star' },
  { label: 'Lonceng', value: 'Bell' },
  { label: 'Petir', value: 'Zap' },
  { label: 'Centang', value: 'CheckCircle' },
  { label: 'Silang', value: 'XCircle' },
  { label: 'Hati', value: 'Heart' },
  { label: 'Api', value: 'Flame' },
];

const ICON_MAP = { Megaphone, Info, AlertTriangle, Star, Bell, Zap, CheckCircle, XCircle, Heart, Flame };

export default function MarqueeSettingsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: existing, isLoading } = useQuery({
    queryKey: ['marqueeSettings'],
    queryFn: async () => {
      const data = await base44.entities.MarqueeSettings.list();
      return data[0] || null;
    }
  });

  const [form, setForm] = useState({
    text: '',
    is_active: false,
    bg_color: 'bg-blue-600',
    text_color: 'text-white',
    font_style: 'font-normal',
    font_size: 'text-sm',
    icon: 'none',
    speed: 'Sedang',
  });

  React.useEffect(() => {
    if (existing) setForm({ ...form, ...existing, icon: existing.icon || 'none' });
  }, [existing]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (existing?.id) return base44.entities.MarqueeSettings.update(existing.id, data);
      return base44.entities.MarqueeSettings.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marqueeSettings'] });
      toast.success('Pengaturan marquee berhasil disimpan');
    }
  });

  const handleSave = () => saveMutation.mutate(form);

  const IconComp = (form.icon && form.icon !== 'none') ? ICON_MAP[form.icon] : null;
  const speedClass = form.speed === 'Lambat' ? 'animate-marquee-slow' : form.speed === 'Cepat' ? 'animate-marquee-fast' : 'animate-marquee';

  if (isLoading) return <div className="p-8 text-center text-gray-500">Memuat...</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button onClick={() => navigate('/Settings')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Kembali ke Pengaturan
      </button>
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Pengaturan Marquee Teks</h1>
        <p className="text-gray-500 text-sm mt-1">Atur teks berjalan yang tampil di header aplikasi</p>
      </div>

      {/* Preview */}
      <Card>
        <CardHeader><CardTitle className="text-sm text-gray-500">Preview</CardTitle></CardHeader>
        <CardContent className="p-0 overflow-hidden">
          <div className={`${form.bg_color} px-4 py-2 overflow-hidden`}>
            <div className="flex items-center gap-2 whitespace-nowrap overflow-hidden">
              {IconComp && <IconComp className={`w-4 h-4 flex-shrink-0 ${form.text_color}`} />}
              <div className="overflow-hidden flex-1">
                <span className={`inline-block ${form.text_color} ${form.font_style} ${form.font_size} ${speedClass}`}>
                  {form.text || 'Contoh teks marquee...'}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form */}
      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <Label className="text-base font-semibold">Aktifkan Marquee</Label>
            <Switch
              checked={form.is_active}
              onCheckedChange={(v) => setForm({ ...form, is_active: v })}
            />
          </div>

          <div>
            <Label>Teks Marquee</Label>
            <Input
              className="mt-1"
              placeholder="Masukkan teks yang akan ditampilkan..."
              value={form.text}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Warna Background</Label>
              <Select value={form.bg_color} onValueChange={(v) => setForm({ ...form, bg_color: v })}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BG_COLORS.map(c => (
                    <SelectItem key={c.value} value={c.value}>
                      <div className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded ${c.value} border border-gray-200`} />
                        {c.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Warna Teks</Label>
              <Select value={form.text_color} onValueChange={(v) => setForm({ ...form, text_color: v })}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEXT_COLORS.map(c => (
                    <SelectItem key={c.value} value={c.value}>
                      <div className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded border border-gray-300 ${c.value === 'text-white' ? 'bg-white' : c.value === 'text-black' ? 'bg-black' : ''}`}
                          style={{ backgroundColor: c.value === 'text-yellow-300' ? '#fde047' : c.value === 'text-blue-200' ? '#bfdbfe' : c.value === 'text-green-200' ? '#bbf7d0' : c.value === 'text-red-200' ? '#fecaca' : c.value === 'text-gray-800' ? '#1f2937' : undefined }}
                        />
                        {c.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Gaya Tulisan</Label>
              <Select value={form.font_style} onValueChange={(v) => setForm({ ...form, font_style: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FONT_STYLES.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Ukuran Teks</Label>
              <Select value={form.font_size} onValueChange={(v) => setForm({ ...form, font_size: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FONT_SIZES.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Ikon</Label>
              <Select value={form.icon} onValueChange={(v) => setForm({ ...form, icon: v })}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Pilih ikon..." /></SelectTrigger>
                <SelectContent>
                  {ICONS.map(i => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Kecepatan</Label>
              <Select value={form.speed} onValueChange={(v) => setForm({ ...form, speed: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Lambat">Lambat</SelectItem>
                  <SelectItem value="Sedang">Sedang</SelectItem>
                  <SelectItem value="Cepat">Cepat</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={handleSave} disabled={saveMutation.isPending} className="bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4 mr-2" />
              {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}