import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import ProtectedPage from '@/components/ProtectedPage';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Image, Upload, Trash2, Loader2, Link2, Check } from 'lucide-react';
import { toast } from 'sonner';
import { getDirectImageUrl } from '@/lib/utils';
import UploadSizeHint from '@/components/ui/UploadSizeHint';

export default function HalamanMasukBg() {
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [savingUrl, setSavingUrl] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const s = await base44.entities.AppSettings.list();
      return s[0] || null;
    },
  });

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Hanya file gambar yang diizinkan'); return; }

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });

    if (settings?.id) {
      await base44.entities.AppSettings.update(settings.id, { login_background_url: file_url });
    } else {
      await base44.entities.AppSettings.create({ login_background_url: file_url });
    }

    queryClient.invalidateQueries({ queryKey: ['appSettings'] });
    toast.success('Background halaman masuk berhasil diperbarui');
    setUploading(false);
  };

  const handleSaveUrl = async () => {
    const url = urlInput.trim();
    if (!url) { toast.error('Masukkan URL gambar terlebih dahulu'); return; }
    setSavingUrl(true);
    try {
      if (settings?.id) {
        await base44.entities.AppSettings.update(settings.id, { login_background_url: url });
      } else {
        await base44.entities.AppSettings.create({ login_background_url: url });
      }
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success('Background dari URL berhasil disimpan');
      setUrlInput('');
    } catch (e) {
      toast.error('Gagal menyimpan URL');
    } finally {
      setSavingUrl(false);
    }
  };

  const handleRemove = async () => {
    if (!settings?.id) return;
    await base44.entities.AppSettings.update(settings.id, { login_background_url: '' });
    queryClient.invalidateQueries({ queryKey: ['appSettings'] });
    toast.success('Background dihapus');
  };

  const bgUrl = settings?.login_background_url;
  const previewUrl = bgUrl ? getDirectImageUrl(bgUrl) : '';

  return (
    <ProtectedPage title="Background Halaman Masuk">
      <PageHeader title="🖼️ Background Halaman Masuk" description="Atur gambar latar belakang halaman masuk (login)" />

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Image className="w-5 h-5 text-blue-500" />
            Gambar Background
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {previewUrl ? (
            <div className="relative rounded-xl overflow-hidden border">
              <img src={previewUrl} alt="Preview Background" className="w-full h-48 object-cover" onError={(e) => { e.target.style.opacity = '0.3'; }} />
              <button
                onClick={handleRemove}
                className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-lg p-1.5 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="w-full h-48 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center text-gray-400">
              <div className="text-center">
                <Image className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p className="text-sm">Belum ada gambar background</p>
              </div>
            </div>
          )}

          <label className="block">
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" disabled={uploading} />
            <div className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer transition-colors ${uploading ? 'bg-gray-100 text-gray-400' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}>
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {uploading ? 'Mengunggah...' : bgUrl ? 'Ganti Gambar (Upload)' : 'Unggah Gambar'}
            </div>
          </label>
          <UploadSizeHint guide="login_bg" />

          <div className="border-t pt-4">
            <Label className="text-sm font-medium flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-blue-500" />
              Atau, tempel URL gambar
              <span className="text-gray-400 font-normal">(Google Drive, dsb.)</span>
            </Label>
            <div className="flex gap-2 mt-1">
              <Input
                type="url"
                placeholder="https://drive.google.com/file/d/..."
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                disabled={savingUrl}
              />
              <Button onClick={handleSaveUrl} disabled={savingUrl || !urlInput.trim()} className="bg-blue-600 hover:bg-blue-700 whitespace-nowrap">
                {savingUrl ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Simpan URL
              </Button>
            </div>
            {urlInput && (
              <div className="mt-2 w-32 h-20 rounded-lg overflow-hidden bg-gray-100 border">
                <img src={getDirectImageUrl(urlInput)} alt="Preview URL" className="w-full h-full object-cover" onError={(e) => { e.target.style.opacity = '0.3'; }} />
              </div>
            )}
            <p className="text-xs text-gray-500 mt-2">Untuk Google Drive: pastikan file di-share "Siapa saja yang memiliki link".</p>
          </div>
        </CardContent>
      </Card>
    </ProtectedPage>
  );
}