import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Cpu, CreditCard, Fingerprint, XCircle, Wifi, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function RfidFingerprintWidget() {
  const [stats, setStats] = useState({ total: 0, siswa: 0, guru: 0, ditolak: 0, online: false });

  useEffect(() => {
    const fetch = async () => {
      try {
        const [act, st] = await Promise.all([
          base44.functions.invoke('rfidProxy', { action: 'activity' }),
          base44.functions.invoke('rfidProxy', { action: 'status' }),
        ]);
        setStats({
          total: act.total || 0,
          siswa: act.siswa || 0,
          guru: act.guru || 0,
          ditolak: 0,
          online: !!st.device_online,
        });
      } catch {}
    };
    fetch();
    const t = setInterval(fetch, 15000);
    return () => clearInterval(t);
  }, []);

  const Stat = ({ icon: Icon, label, value, color }) => (
    <div className="flex items-center gap-2">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-lg font-bold text-gray-800 leading-tight">{value}</p>
      </div>
    </div>
  );

  return (
    <Link to={createPageUrl('RfidFingerprintAttendance')} className="block mb-8">
      <Card className="hover:shadow-md transition-shadow cursor-pointer rounded-2xl">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-600" />
              <h3 className="font-semibold text-sm text-gray-800">Presensi RFID + Fingerprint</h3>
            </div>
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-gray-50">
              {stats.online ? <Wifi className="w-3 h-3 text-emerald-500" /> : <WifiOff className="w-3 h-3 text-red-400" />}
              <span className={`text-xs font-semibold ${stats.online ? 'text-emerald-600' : 'text-red-500'}`}>{stats.online ? 'ONLINE' : 'OFFLINE'}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            <Stat icon={Cpu} label="Total Hadir" value={stats.total} color="bg-cyan-500" />
            <Stat icon={CreditCard} label="Siswa Hadir" value={stats.siswa} color="bg-blue-500" />
            <Stat icon={Fingerprint} label="Guru Hadir" value={stats.guru} color="bg-purple-500" />
            <Stat icon={XCircle} label="Ditolak" value={stats.ditolak} color="bg-red-500" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}