import React, { useEffect, useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Cpu, Wifi, WifiOff, Fingerprint, Server, Clock, CreditCard, ScanLine } from 'lucide-react';

export default function RFIDDeviceStatus() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef(null);

  const fetchStatus = async () => {
    try {
      const res = await base44.functions.invoke('rfidProxy', { action: 'status' });
      setStatus(res);
    } catch {
      setStatus({ device_online: false, status: 'offline', configured: false });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    timerRef.current = setInterval(fetchStatus, 5000);
    return () => clearInterval(timerRef.current);
  }, []);

  const online = status?.device_online;
  const dotColor = online ? 'bg-emerald-500' : 'bg-red-500';
  const statusLabel = online ? 'ONLINE' : 'OFFLINE';
  const statusText = online ? 'text-emerald-600' : 'text-red-600';

  const InfoRow = ({ icon: Icon, label, value, valueClass = '' }) => (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Icon className="w-4 h-4" />
        <span>{label}</span>
      </div>
      <span className={`text-sm font-semibold ${valueClass || 'text-gray-800'}`}>{value || '-'}</span>
    </div>
  );

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-600" />
            <h3 className="font-semibold text-gray-800">Status Perangkat</h3>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-50 border">
            <span className={`w-2.5 h-2.5 rounded-full ${dotColor} ${online ? 'animate-pulse' : ''}`} />
            <span className={`text-xs font-bold ${statusText}`}>{statusLabel}</span>
          </div>
        </div>

        <div className="mb-3 p-3 rounded-lg bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Firmware</p>
              <p className="font-bold text-gray-800">E-DIAJAR V6.3</p>
            </div>
            {online ? <Wifi className="w-6 h-6 text-emerald-500" /> : <WifiOff className="w-6 h-6 text-red-400" />}
          </div>
        </div>

        <InfoRow icon={Cpu} label="Status Mesin" value={online ? 'Aktif' : 'Nonaktif'} valueClass={statusText} />
        <InfoRow icon={ScanLine} label="Status RFID" value={online ? 'Siap' : 'Offline'} valueClass={statusText} />
        <InfoRow icon={Fingerprint} label="Status Fingerprint" value={online ? 'Siap' : 'Offline'} valueClass={statusText} />
        <InfoRow icon={Server} label="Status Server" value={status?.configured ? 'Terhubung' : 'Belum dikonfigurasi'} valueClass={status?.configured ? 'text-emerald-600' : 'text-amber-600'} />
        <InfoRow icon={Clock} label="Waktu Server" value={status?.server_time || (loading ? '...' : '-')} />
        <InfoRow icon={CreditCard} label="Last RFID" value="-" />
        <InfoRow icon={Fingerprint} label="Last Fingerprint" value="-" />

        {!status?.configured && !loading && (
          <p className="mt-3 text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-lg p-2">
            Server API perangkat belum dikonfigurasi. Hubungkan mesin E-DIAJAR V6.3 untuk presensi realtime.
          </p>
        )}
      </CardContent>
    </Card>
  );
}