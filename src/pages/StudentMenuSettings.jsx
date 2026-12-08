import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import PageHeader from '@/components/ui/PageHeader';
import ProtectedPage from '@/components/ProtectedPage';
import { GraduationCap, EyeOff, MessageSquare, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function StudentMenuSettings() {
  const queryClient = useQueryClient();
  const { studentWord } = useSchoolTerminology();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [localHide, setLocalHide] = useState(null);
  const [localMessage, setLocalMessage] = useState(null);

  const { data: settings, isLoading } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
  });

  const isHidden = localHide !== null ? localHide : (settings?.hide_student_menu_globally ?? false);
  const message = localMessage !== null ? localMessage : (settings?.student_menu_hidden_message ?? 'Halaman sedang dalam pembaruan. Silakan coba lagi nanti.');

  const handleSave = async () => {
    if (!settings?.id) return;
    setSaving(true);
    await base44.entities.AppSettings.update(settings.id, {
      ...settings,
      hide_student_menu_globally: isHidden,
      student_menu_hidden_message: message,
    });
    setLocalHide(null);
    setLocalMessage(null);
    queryClient.invalidateQueries({ queryKey: ['appSettings'] });
    toast.success('Pengaturan menu siswa berhasil disimpan');
    setSaving(false);
  };

  return (
    <ProtectedPage title={`Pengaturan Menu ${studentWord}`}>
      <div>
        <button onClick={() => navigate('/Settings')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Pengaturan
        </button>
        <PageHeader
          title={`🎓 Pengaturan Menu ${studentWord}`}
          description="Kelola visibilitas menu pada dashboard siswa"
        />

        <div className="max-w-xl space-y-6">
          {/* Toggle sembunyikan menu */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-red-100 rounded-lg flex items-center justify-center">
                  <EyeOff className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <CardTitle>Sembunyikan Menu Siswa</CardTitle>
                  <CardDescription>Aktifkan untuk menyembunyikan semua menu di dashboard siswa</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Switch
                  checked={isHidden}
                  onCheckedChange={setLocalHide}
                  disabled={isLoading}
                />
                <Label className={isHidden ? 'text-red-600 font-semibold' : 'text-gray-600'}>
                  {isHidden ? '🔴 Menu siswa disembunyikan' : '🟢 Menu siswa ditampilkan'}
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Pesan saat menu disembunyikan */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-blue-100 rounded-lg flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle>Pesan untuk Siswa</CardTitle>
                  <CardDescription>Pesan ini ditampilkan saat menu siswa disembunyikan</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea
                value={message}
                onChange={e => setLocalMessage(e.target.value)}
                placeholder="Contoh: Halaman sedang dalam pembaruan. Silakan coba lagi nanti."
                rows={3}
                className="resize-none"
              />
            </CardContent>
          </Card>

          {/* Preview */}
          {isHidden && (
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="text-sm text-orange-700">Preview tampilan siswa</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-white rounded-xl p-5 flex flex-col items-center gap-3 shadow-sm">
                  <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center">
                    <GraduationCap className="w-7 h-7 text-gray-400" />
                  </div>
                  <p className="text-gray-600 text-sm text-center font-medium">{message || '...'}</p>
                </div>
              </CardContent>
            </Card>
          )}

          <Button onClick={handleSave} disabled={saving || isLoading} className="w-full">
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </Button>
        </div>
      </div>
    </ProtectedPage>
  );
}