import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Lock, Unlock, Building2 } from 'lucide-react';
import { toast } from 'sonner';

const isAdminBackdoor = () => {
  try {
    const saved = localStorage.getItem('app_identity');
    const identity = saved ? JSON.parse(saved) : null;
    return identity?.isAdmin === true;
  } catch { return false; }
};

export default function LockSchoolType() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState('');

  const { data: settings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
  });

  const lockedValue = settings?.lock_jenis_sekolah || '';
  const isLocked = !!lockedValue;

  useEffect(() => {
    setSelected(lockedValue);
  }, [lockedValue]);

  const handleSave = async () => {
    if (!settings) return;
    try {
      await base44.entities.AppSettings.update(settings.id, { lock_jenis_sekolah: selected });
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success(selected ? `Jenis sekolah dikunci ke: ${selected}` : 'Kunci jenis sekolah dilepas');
    } catch (error) {
      toast.error('Gagal menyimpan pengaturan');
    }
  };

  if (!isAdminBackdoor()) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-12 text-center">
            <Lock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Halaman ini hanya dapat diakses oleh Admin Backdoor</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Kunci Jenis Sekolah"
        description="Kunci pilihan jenis sekolah agar tidak bisa diubah dari halaman Profil Sekolah"
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
              {isLocked ? <Lock className="w-6 h-6 text-amber-600" /> : <Unlock className="w-6 h-6 text-gray-500" />}
            </div>
            <div>
              <CardTitle>Status: {isLocked ? `Dikunci ke "${lockedValue}"` : 'Tidak dikunci'}</CardTitle>
              <CardDescription>
                {isLocked
                  ? 'Jenis sekolah sedang dikunci. Dropdown di Profil Sekolah akan dinonaktifkan.'
                  : 'Jenis sekolah belum dikunci. Admin bisa bebas memilih di Profil Sekolah.'}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Pilih Jenis Sekolah untuk Dikunci</Label>
            <Select value={selected} onValueChange={setSelected}>
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Pilih jenis sekolah..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Umum">Umum</SelectItem>
                <SelectItem value="Madrasah">Madrasah</SelectItem>
                <SelectItem value="PKBM">PKBM</SelectItem>
                <SelectItem value={null}>Tidak Dikunci (Lepas)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
            <Building2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold">Cara kerja:</p>
              <ul className="mt-1 space-y-1 list-disc list-inside">
                <li>Pilih jenis sekolah lalu klik Simpan untuk mengunci</li>
                <li>Saat dikunci, dropdown "Jenis Sekolah" di Profil Sekolah menjadi nonaktif</li>
                <li>Pilih "Tidak Dikunci" untuk melepaskan kunci</li>
              </ul>
            </div>
          </div>

          <Button onClick={handleSave} className="w-full bg-amber-600 hover:bg-amber-700">
            {selected ? <Lock className="w-4 h-4 mr-2" /> : <Unlock className="w-4 h-4 mr-2" />}
            Simpan Pengaturan
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}