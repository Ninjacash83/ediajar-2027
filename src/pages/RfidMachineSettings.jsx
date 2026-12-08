import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Cpu, Save, Wifi } from 'lucide-react';
import { toast } from 'sonner';

export default function RfidMachineSettings() {
  const queryClient = useQueryClient();
  const [machineName, setMachineName] = useState('');
  const [ipAddress, setIpAddress] = useState('');

  const { data: settings, isLoading } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
  });

  useEffect(() => {
    if (settings) {
      setMachineName(settings.rfid_machine_name || '');
      setIpAddress(settings.rfid_ip_address || '');
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (settings?.id) {
        return base44.entities.AppSettings.update(settings.id, data);
      }
      return base44.entities.AppSettings.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success('Pengaturan mesin RFID berhasil disimpan');
    },
    onError: () => {
      toast.error('Gagal menyimpan pengaturan mesin RFID');
    },
  });

  const handleSave = () => {
    // Validasi format IP sederhana
    const ip = ipAddress.trim();
    if (ip && !/^(\d{1,3}\.){3}\d{1,3}$/.test(ip)) {
      toast.error('Format alamat IP tidak valid (contoh: 192.168.1.201)');
      return;
    }
    saveMutation.mutate({
      rfid_machine_name: machineName.trim(),
      rfid_ip_address: ip,
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="📟 Mesin RFID Presensi"
        description="Atur informasi alamat IP mesin RFID untuk sistem presensi"
      />

      <Card className="mt-6">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center">
              <Cpu className="w-6 h-6 text-cyan-600" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Konfigurasi Mesin RFID</h3>
              <p className="text-sm text-gray-500">Data mesin RFID yang terhubung ke jaringan sekolah</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="machine-name">Nama / Lokasi Mesin</Label>
              <Input
                id="machine-name"
                value={machineName}
                onChange={(e) => setMachineName(e.target.value)}
                placeholder="Contoh: Mesin RFID Gerbang Utama"
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500 mt-1">Label untuk mengidentifikasi mesin RFID</p>
            </div>

            <div>
              <Label htmlFor="ip-address">Alamat IP Mesin</Label>
              <Input
                id="ip-address"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
                placeholder="Contoh: 192.168.1.201"
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500 mt-1">Alamat IP jaringan mesin RFID (IPv4)</p>
            </div>

            <div className="flex items-center gap-2 p-3 bg-cyan-50 rounded-lg border border-cyan-100">
              <Wifi className="w-4 h-4 text-cyan-600 flex-shrink-0" />
              <p className="text-xs text-cyan-700">
                IP ini ditampilkan sebagai informasi status di halaman Absensi Barcode.
                Pastikan mesin RFID dan komputer ini berada di jaringan yang sama.
              </p>
            </div>

            <Button
              onClick={handleSave}
              disabled={isLoading || saveMutation.isPending}
              className="w-full"
            >
              <Save className="w-4 h-4 mr-2" />
              {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}