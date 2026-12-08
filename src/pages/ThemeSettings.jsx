import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import ProtectedPage from '@/components/ProtectedPage';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Palette } from 'lucide-react';
import { toast } from 'sonner';

const THEMES = [
  {
    id: 'blue',
    name: 'Biru Klasik',
    description: 'Tema bawaan elegan biru navy',
    sidebar: 'from-blue-900 via-blue-800 to-slate-900',
    page: 'from-slate-50 via-blue-50 to-gray-100',
    preview: ['#1e3a5f', '#1d4ed8', '#3b82f6'],
  },
  {
    id: 'emerald',
    name: 'Hijau Zamrud',
    description: 'Segar dan alami',
    sidebar: 'from-emerald-900 via-emerald-800 to-teal-900',
    page: 'from-emerald-50 via-teal-50 to-green-100',
    preview: ['#064e3b', '#059669', '#34d399'],
  },
  {
    id: 'purple',
    name: 'Ungu Elegan',
    description: 'Mewah dan profesional',
    sidebar: 'from-purple-900 via-purple-800 to-indigo-900',
    page: 'from-purple-50 via-indigo-50 to-violet-100',
    preview: ['#3b0764', '#7c3aed', '#a78bfa'],
  },
  {
    id: 'rose',
    name: 'Merah Mawar',
    description: 'Dinamis dan bersemangat',
    sidebar: 'from-rose-900 via-rose-800 to-pink-900',
    page: 'from-rose-50 via-pink-50 to-red-100',
    preview: ['#4c0519', '#e11d48', '#fb7185'],
  },
  {
    id: 'amber',
    name: 'Kuning Emas',
    description: 'Hangat dan cerah',
    sidebar: 'from-amber-900 via-amber-800 to-orange-900',
    page: 'from-amber-50 via-orange-50 to-yellow-100',
    preview: ['#451a03', '#d97706', '#fcd34d'],
  },
  {
    id: 'cyan',
    name: 'Biru Langit',
    description: 'Cerah dan modern',
    sidebar: 'from-cyan-900 via-cyan-800 to-sky-900',
    page: 'from-cyan-50 via-sky-50 to-blue-100',
    preview: ['#083344', '#0891b2', '#67e8f9'],
  },
  {
    id: 'slate',
    name: 'Abu-abu Modern',
    description: 'Minimalis dan profesional',
    sidebar: 'from-slate-900 via-slate-800 to-gray-900',
    page: 'from-slate-50 via-gray-50 to-zinc-100',
    preview: ['#0f172a', '#475569', '#94a3b8'],
  },
  {
    id: 'red',
    name: 'Merah Berani',
    description: 'Tegas dan kuat',
    sidebar: 'from-red-900 via-red-800 to-rose-900',
    page: 'from-red-50 via-rose-50 to-orange-100',
    preview: ['#450a0a', '#dc2626', '#f87171'],
  },
  {
    id: 'teal',
    name: 'Teal Sejuk',
    description: 'Tenang dan menyegarkan',
    sidebar: 'from-teal-900 via-teal-800 to-cyan-900',
    page: 'from-teal-50 via-cyan-50 to-emerald-100',
    preview: ['#042f2e', '#0f766e', '#5eead4'],
  },
  {
    id: 'indigo',
    name: 'Indigo Malam',
    description: 'Dalam dan misterius',
    sidebar: 'from-indigo-900 via-indigo-800 to-violet-900',
    page: 'from-indigo-50 via-violet-50 to-purple-100',
    preview: ['#1e1b4b', '#4338ca', '#818cf8'],
  },
  {
    id: 'orange',
    name: 'Oranye Energi',
    description: 'Penuh semangat dan aktif',
    sidebar: 'from-orange-900 via-orange-800 to-amber-900',
    page: 'from-orange-50 via-amber-50 to-yellow-100',
    preview: ['#431407', '#ea580c', '#fdba74'],
  },
  {
    id: 'lime',
    name: 'Hijau Segar',
    description: 'Muda dan enerjik',
    sidebar: 'from-lime-900 via-lime-800 to-green-900',
    page: 'from-lime-50 via-green-50 to-emerald-100',
    preview: ['#1a2e05', '#65a30d', '#bef264'],
  },
];

const THEME_CSS = {
  blue: `from-blue-900 via-blue-800 to-slate-900`,
  emerald: `from-emerald-900 via-emerald-800 to-teal-900`,
  purple: `from-purple-900 via-purple-800 to-indigo-900`,
  rose: `from-rose-900 via-rose-800 to-pink-900`,
  amber: `from-amber-900 via-amber-800 to-orange-900`,
  cyan: `from-cyan-900 via-cyan-800 to-sky-900`,
  slate: `from-slate-900 via-slate-800 to-gray-900`,
  red: `from-red-900 via-red-800 to-rose-900`,
  teal: `from-teal-900 via-teal-800 to-cyan-900`,
  indigo: `from-indigo-900 via-indigo-800 to-violet-900`,
  orange: `from-orange-900 via-orange-800 to-amber-900`,
  lime: `from-lime-900 via-lime-800 to-green-900`,
};

export const THEME_STORAGE_KEY = 'app_sidebar_theme';

export default function ThemeSettings() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState(() => localStorage.getItem(THEME_STORAGE_KEY) || 'blue');

  const { data: settings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
  });

  // Sync dari database ke localStorage saat settings dimuat
  useEffect(() => {
    if (settings?.sidebar_theme) {
      localStorage.setItem(THEME_STORAGE_KEY, settings.sidebar_theme);
      setSelected(settings.sidebar_theme);
    }
  }, [settings?.sidebar_theme]);

  const saveThemeMutation = useMutation({
    mutationFn: async (themeId) => {
      if (settings?.id) {
        return base44.entities.AppSettings.update(settings.id, { sidebar_theme: themeId });
      }
      return base44.entities.AppSettings.create({ sidebar_theme: themeId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
    },
  });

  const handleApply = (themeId) => {
    setSelected(themeId);
    localStorage.setItem(THEME_STORAGE_KEY, themeId);
    window.dispatchEvent(new Event('themechange'));
    saveThemeMutation.mutate(themeId);
    toast.success('Tema berhasil diterapkan! Sidebar akan berubah sekarang.');
  };

  return (
    <ProtectedPage title="Tema Warna">
      <div>
        <PageHeader
          title="🎨 Tema Warna Aplikasi"
          description="Pilih tema warna sidebar yang sesuai dengan selera Anda"
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {THEMES.map((theme) => {
            const isActive = selected === theme.id;
            return (
              <div
                key={theme.id}
                onClick={() => handleApply(theme.id)}
                className={`cursor-pointer rounded-2xl border-2 transition-all overflow-hidden shadow-sm hover:shadow-lg ${
                  isActive ? 'border-blue-500 ring-2 ring-blue-300 scale-[1.02]' : 'border-gray-200 hover:border-gray-400'
                }`}
              >
                {/* Preview sidebar gradient */}
                <div className={`h-20 bg-gradient-to-br ${theme.sidebar} flex items-end p-2 gap-1 relative`}>
                  {theme.preview.map((color, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded"
                      style={{ backgroundColor: color, height: `${50 - i * 12}%` }}
                    />
                  ))}
                  {isActive && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow">
                      <Check className="w-3.5 h-3.5 text-blue-600" />
                    </div>
                  )}
                </div>
                <div className="p-3 bg-white">
                  <p className="font-semibold text-gray-800 text-sm">{theme.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{theme.description}</p>
                  {isActive && (
                    <span className="inline-block mt-1.5 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Aktif</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-sm text-gray-400 text-center">
          Klik tema untuk langsung menerapkannya. Perubahan tersimpan secara otomatis.
        </p>
      </div>
    </ProtectedPage>
  );
}