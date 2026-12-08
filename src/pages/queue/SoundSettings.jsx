import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/ui/PageHeader';
import { Volume2, Play, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { speakCall, primeVoices } from '@/lib/queueVoice';

const voiceOptions = [
  { value: 'id-ID', label: 'Bahasa Indonesia' },
  { value: 'en-US', label: 'English (US)' },
];

const rateOptions = [
  { value: 0.5, label: 'Sangat Lambat' },
  { value: 0.7, label: 'Lambat' },
  { value: 0.85, label: 'Normal' },
  { value: 1.0, label: 'Cepat' },
];

export default function SoundSettings() {
  const [settings, setSettings] = useState(null);
  const [voice, setVoice] = useState('id-ID');
  const [rate, setRate] = useState(0.85);
  const [volume, setVolume] = useState(80);
  const [testNumber, setTestNumber] = useState('A-001');
  const [testCounter, setTestCounter] = useState('Loket 1');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.entities.AppSettings.list().then(r => {
      if (r[0]) {
        const s = r[0];
        try {
          const qs = s.queue_sound ? JSON.parse(s.queue_sound) : {};
          setSettings(s);
          setVoice(qs.voice || 'id-ID');
          setRate(qs.rate || 0.85);
          setVolume(qs.volume || 80);
        } catch {
          setSettings(s);
        }
      }
    });
    primeVoices();
  }, []);

  const handleTest = () => {
    try {
      speakCall(testNumber, testCounter, rate);
      toast.success('Memutar suara uji coba...');
    } catch {
      toast.error('Gagal memutar suara');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const qs = { voice, rate, volume };
      if (settings?.id) {
        await base44.entities.AppSettings.update(settings.id, { queue_sound: JSON.stringify(qs) });
      } else {
        const created = await base44.entities.AppSettings.create({ queue_sound: JSON.stringify(qs) });
        setSettings(created);
      }
      toast.success('Pengaturan suara berhasil disimpan');
    } catch (err) {
      toast.error('Gagal menyimpan: ' + (err?.message || 'Coba lagi'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <PageHeader title="Pengaturan Suara Antrian" description="Atur suara panggilan otomatis untuk display antrian" />

      <Card>
        <CardContent className="p-6 space-y-5">
          <div>
            <Label>Bahasa / Aksen</Label>
            <Select value={voice} onValueChange={setVoice}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {voiceOptions.map(v => <SelectItem key={v.value} value={v.value}>{v.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Kecepatan Suara</Label>
            <Select value={String(rate)} onValueChange={v => setRate(parseFloat(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {rateOptions.map(r => <SelectItem key={r.value} value={String(r.value)}>{r.label} ({r.value}x)</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Volume: {volume}%</Label>
            <Slider value={[volume]} onValueChange={([v]) => setVolume(v)} min={10} max={100} step={5} className="mt-2" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Volume2 className="w-4 h-4" /> Uji Coba Suara</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Nomor Antrian</Label>
              <Input value={testNumber} onChange={e => setTestNumber(e.target.value)} placeholder="A-001" />
            </div>
            <div>
              <Label className="text-xs">Nama Loket</Label>
              <Input value={testCounter} onChange={e => setTestCounter(e.target.value)} placeholder="Loket 1" />
            </div>
          </div>
          <Button onClick={handleTest} variant="outline" className="w-full"><Play className="w-4 h-4 mr-1" /> Putar Suara Uji Coba</Button>
          <p className="text-xs text-muted-foreground text-center">
            "Nomor Antrian {testNumber}, silakan menuju {testCounter}"
          </p>
        </CardContent>
      </Card>

      <Button onClick={handleSave} className="w-full" disabled={saving}><Settings className="w-4 h-4 mr-1" /> {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</Button>
    </div>
  );
}