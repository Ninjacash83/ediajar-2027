import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, CreditCard, Fingerprint, Clock } from 'lucide-react';

export default function RFIDActivityLog() {
  const [data, setData] = useState({ items: [], total: 0, siswa: 0, guru: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const res = await base44.functions.invoke('rfidProxy', { action: 'activity' });
        setData({ items: Array.isArray(res?.items) ? res.items : [], total: res?.total || 0, siswa: res?.siswa || 0, guru: res?.guru || 0 });
      } catch {
        setData({ items: [], total: 0, siswa: 0, guru: 0 });
      } finally {
        setLoading(false);
      }
    };
    fetchActivity();
    const t = setInterval(fetchActivity, 10000);
    return () => clearInterval(t);
  }, []);

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-800">Aktivitas Presensi Terbaru</h3>
          </div>
          <div className="flex gap-2 text-xs">
            <Badge className="bg-blue-100 text-blue-700">Siswa: {data.siswa}</Badge>
            <Badge className="bg-purple-100 text-purple-700">Guru: {data.guru}</Badge>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="py-2 px-2">Jam</th>
                <th className="py-2 px-2">Nama</th>
                <th className="py-2 px-2">NIS/NIP</th>
                <th className="py-2 px-2">Kelas/Jabatan</th>
                <th className="py-2 px-2">RFID</th>
                <th className="py-2 px-2">Fingerprint</th>
                <th className="py-2 px-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.items.slice(0, 30).map((it, i) => (
                <tr key={i} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-2 font-mono text-gray-700">{it.jam}</td>
                  <td className="py-2 px-2 font-medium text-gray-800">{it.nama}</td>
                  <td className="py-2 px-2 text-gray-600">{it.nis || it.nip || '-'}</td>
                  <td className="py-2 px-2 text-gray-600">{it.kelas || it.jabatan || '-'}</td>
                  <td className="py-2 px-2">{it.rfid ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-red-400" />}</td>
                  <td className="py-2 px-2">{it.fingerprint ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-red-400" />}</td>
                  <td className="py-2 px-2"><Badge className="bg-emerald-100 text-emerald-700">{it.status}</Badge></td>
                </tr>
              ))}
              {data.items.length === 0 && !loading && (
                <tr><td colSpan={7} className="py-8 text-center text-gray-400">Belum ada aktivitas presensi RFID hari ini</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}