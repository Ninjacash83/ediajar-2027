import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { MessageCircle, Save, Send, Eye, EyeOff, Info } from 'lucide-react';
import { toast } from 'sonner';

export default function WhatsAppGatewaySettings() {
  const queryClient = useQueryClient();
  const [apiKey, setApiKey] = useState('');
  const [sender, setSender] = useState('');
  const [footer, setFooter] = useState('');
  const [notifPergantian, setNotifPergantian] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [hasSavedKey, setHasSavedKey] = useState(false);
  const [testNumber, setTestNumber] = useState('');
  const [testing, setTesting] = useState(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
  });

  useEffect(() => {
    if (settings) {
      // API Key disimpan tersamar, jadi tidak ditampilkan ulang
      setHasSavedKey(!!settings.kintun_api_key);
      setApiKey('');
      setSender(settings.kintun_sender || '');
      setFooter(settings.kintun_footer || '');
      setNotifPergantian(settings.kintun_notif_pergantian === true);
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (settings?.id) return base44.entities.AppSettings.update(settings.id, data);
      return base44.entities.AppSettings.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success('Pengaturan WhatsApp Gateway KINTUN disimpan');
    },
    onError: () => toast.error('Gagal menyimpan pengaturan'),
  });

  const handleSave = () => {
    if (!apiKey.trim() && !hasSavedKey) return toast.error('API Key KINTUN wajib diisi');
    if (!sender.trim()) return toast.error('Device Number wajib diisi');

    const payload = {
      kintun_sender: sender.trim(),
      kintun_footer: footer.trim(),
      kintun_notif_pergantian: notifPergantian,
    };
    // Hanya kirim API Key bila diisi (mengganti key yang tersimpan)
    if (apiKey.trim()) payload.kintun_api_key = apiKey.trim();

    saveMutation.mutate(payload, {
      onSuccess: () => {
        if (apiKey.trim()) setHasSavedKey(true);
        setApiKey('');
      },
    });
  };

  const handleTest = async () => {
    if (!testNumber.trim()) return toast.error('Masukkan nomor WhatsApp tujuan tes');
    setTesting(true);
    try {
      const res = await base44.functions.invoke('kintunNotify', { action: 'test', number: testNumber.trim() });
      if (res.data?.error) toast.error(res.data.error);
      else toast.success('Pesan tes berhasil dikirim');
    } catch (e) {
      toast.error(e?.response?.data?.error || 'Gagal mengirim pesan tes');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="💬 WhatsApp Gateway KINTUN"
        description="Konfigurasi API Key, Device Number, dan notifikasi jadwal mengajar guru"
      />

      <Card className="mt-6">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Konfigurasi Gateway</h3>
              <p className="text-sm text-gray-500">Endpoint: kintun.my.id/send-message (POST)</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="kintun-key">API Key</Label>
              <div className="flex gap-2">
                <Input
                  id="kintun-key"
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={hasSavedKey ? 'API Key tersimpan — isi hanya jika ingin mengganti' : 'Masukkan API Key KINTUN'}
                  disabled={isLoading}
                />
                <Button type="button" variant="outline" size="icon" onClick={() => setShowKey(!showKey)}>
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            <div>
              <Label htmlFor="kintun-sender">Device Number</Label>
              <Input
                id="kintun-sender"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="Contoh: 62888xxxx"
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500 mt-1">Nomor perangkat WhatsApp pengirim yang terdaftar di KINTUN</p>
            </div>

            <div>
              <Label htmlFor="kintun-footer">Footer Pesan (opsional)</Label>
              <Input
                id="kintun-footer"
                value={footer}
                onChange={(e) => setFooter(e.target.value)}
                placeholder="Contoh: E-DIAJAR 2026"
                disabled={isLoading}
              />
            </div>

            <div className="flex items-start justify-between gap-4 p-4 bg-green-50 rounded-lg border border-green-100">
              <div>
                <Label className="text-sm font-semibold text-green-900">Aktifkan Notifikasi Pergantian Mata Pelajaran</Label>
                <p className="text-xs text-green-700 mt-1">
                  Setiap kali jadwal mata pelajaran/guru pengampu dibuat atau diubah, guru pengampu menerima
                  pesan WhatsApp berisi mata pelajaran, kelas, hari, dan jam mengajar.
                </p>
              </div>
              <Switch checked={notifPergantian} onCheckedChange={setNotifPergantian} />
            </div>

            <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
              <Info className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <p className="text-xs text-blue-700">
                Nomor guru diambil dari data guru (kolom No. HP). Pastikan nomor sudah terisi agar notifikasi terkirim.
              </p>
            </div>

            <Button onClick={handleSave} disabled={isLoading || saveMutation.isPending} className="w-full">
              <Save className="w-4 h-4 mr-2" />
              {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-1">Tes Kirim Pesan</h3>
          <p className="text-sm text-gray-500 mb-4">Kirim pesan percobaan untuk memastikan gateway terhubung.</p>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              value={testNumber}
              onChange={(e) => setTestNumber(e.target.value)}
              placeholder="Nomor WhatsApp tujuan, contoh 0812xxxxxxx"
            />
            <Button onClick={handleTest} disabled={testing} variant="outline" className="sm:w-auto">
              <Send className="w-4 h-4 mr-2" />
              {testing ? 'Mengirim...' : 'Kirim Tes'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}