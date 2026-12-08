import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/ui/PageHeader';
import { Type, Save, Eye } from 'lucide-react';
import { toast } from 'sonner';

const ANIMATION_LABELS = {
  static: 'Statis (Warna-warni)',
  bounce: 'Huruf Melompat',
  rainbow: 'Pelangi Berputar',
  wave: 'Gelombang',
  glitch: 'Efek Glitch',
};

const WARNA = ['text-red-400', 'text-orange-400', 'text-yellow-300', 'text-green-400', 'text-cyan-400', 'text-blue-400', 'text-purple-400', 'text-pink-400'];

function AppNamePreview({ name, animation }) {
  const letters = (name || 'E-DIAJAR').split('');

  if (animation === 'bounce') {
    return (
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 rounded-xl p-4 text-center">
        <h1 className="text-lg font-bold tracking-wider inline-flex">
          {letters.map((h, i) => (
            <span
              key={i}
              className={WARNA[i % WARNA.length]}
              style={{
                animation: `bounce 0.6s ${i * 0.08}s infinite`,
                display: 'inline-block',
              }}
            >
              {h}
            </span>
          ))}
        </h1>
        <style>{`
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }
        `}</style>
      </div>
    );
  }

  if (animation === 'rainbow') {
    return (
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 rounded-xl p-4 text-center">
        <h1 className="text-lg font-bold tracking-wider"
          style={{
            animation: 'rainbowCycle 3s linear infinite',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundSize: '200% 100%',
            backgroundImage: 'linear-gradient(90deg, #f87171, #fb923c, #facc15, #4ade80, #22d3ee, #818cf8, #c084fc, #f87171)',
          }}
        >
          {name || 'E-DIAJAR'}
        </h1>
        <style>{`
          @keyframes rainbowCycle {
            0% { background-position: 0% 50%; }
            100% { background-position: 200% 50%; }
          }
        `}</style>
      </div>
    );
  }

  if (animation === 'wave') {
    return (
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 rounded-xl p-4 text-center overflow-hidden">
        <h1 className="text-lg font-bold tracking-wider inline-flex">
          {letters.map((h, i) => (
            <span
              key={i}
              className={WARNA[i % WARNA.length]}
              style={{
                animation: `waveAnim 1.2s ${i * 0.1}s ease-in-out infinite`,
                display: 'inline-block',
              }}
            >
              {h}
            </span>
          ))}
        </h1>
        <style>{`
          @keyframes waveAnim {
            0%, 100% { transform: translateY(0) scale(1); }
            25% { transform: translateY(-12px) scale(1.1); }
            50% { transform: translateY(0) scale(0.9); }
            75% { transform: translateY(6px) scale(1.05); }
          }
        `}</style>
      </div>
    );
  }

  if (animation === 'glitch') {
    return (
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 rounded-xl p-4 text-center">
        <h1 className="text-lg font-bold tracking-wider relative inline-flex"
          style={{
            animation: 'glitchAnim 2s infinite',
          }}
        >
          {letters.map((h, i) => (
            <span key={i} className={WARNA[i % WARNA.length]}>{h}</span>
          ))}
        </h1>
        <style>{`
          @keyframes glitchAnim {
            0%, 100% { transform: translate(0); }
            20% { transform: translate(-2px, 1px); }
            40% { transform: translate(2px, -1px); }
            60% { transform: translate(-1px, 1px); }
            80% { transform: translate(1px, -1px); }
          }
        `}</style>
      </div>
    );
  }

  // static
  return (
    <div className="bg-gradient-to-r from-blue-900 to-blue-800 rounded-xl p-4 text-center">
      <h1 className="text-lg font-bold tracking-wider">
        {letters.map((h, i) => (
          <span key={i} className={WARNA[i % WARNA.length]}>{h}</span>
        ))}
      </h1>
    </div>
  );
}

export default function AppNameSettings() {
  const queryClient = useQueryClient();
  const [appName, setAppName] = useState('E-DIAJAR');
  const [animation, setAnimation] = useState('static');

  const { data: settings, isLoading } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
  });

  useEffect(() => {
    if (settings) {
      setAppName(settings.app_name || 'E-DIAJAR');
      setAnimation(settings.app_name_animation || 'static');
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (settings?.id) {
        return base44.entities.AppSettings.update(settings.id, {
          app_name: appName,
          app_name_animation: animation,
        });
      }
      return base44.entities.AppSettings.create({
        app_name: appName,
        app_name_animation: animation,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success('Nama aplikasi berhasil disimpan');
    },
  });

  if (isLoading) {
    return (
      <div className="p-8">
        <PageHeader title="Nama Aplikasi" description="Ganti nama aplikasi di sidebar" />
        <div className="text-center py-12 text-gray-500">Memuat...</div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 min-h-screen">
      <PageHeader title="Nama Aplikasi" description="Ganti nama aplikasi dan gaya animasi di header sidebar" />

      <Card className="max-w-2xl mx-auto mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Type className="w-5 h-5 text-indigo-600" />
            Nama Aplikasi Sidebar
          </CardTitle>
          <CardDescription>
            Nama ini akan tampil di bagian atas sidebar menggantikan tulisan "E-DIAJAR".
            Hanya dapat diubah oleh admin backdoor.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <Label className="mb-2 block">Nama Aplikasi</Label>
            <Input
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="Masukkan nama aplikasi"
              maxLength={30}
              className="max-w-sm"
            />
            <p className="text-xs text-gray-400 mt-1">Maksimal 30 karakter</p>
          </div>

          <div>
            <Label className="mb-2 block">Gaya Animasi</Label>
            <Select value={animation} onValueChange={setAnimation}>
              <SelectTrigger className="max-w-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(ANIMATION_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="mb-2 flex items-center gap-1">
              <Eye className="w-4 h-4" />
              Preview
            </Label>
            <div className="rounded-lg overflow-hidden">
              <AppNamePreview name={appName} animation={animation} />
            </div>
          </div>

          <Button
            onClick={() => saveMutation.mutate()}
            disabled={!appName.trim() || saveMutation.isPending}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}