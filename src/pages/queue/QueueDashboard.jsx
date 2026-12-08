import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import moment from 'moment';
import { Users, Clock, UserCheck, UserX, CheckCircle, Monitor, TrendingUp, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function QueueDashboard() {
  const [tickets, setTickets] = useState([]);
  const [counters, setCounters] = useState([]);
  const [services, setServices] = useState([]);
  const today = moment().format('YYYY-MM-DD');

  useEffect(() => {
    loadData();
    const unsub = base44.entities.QueueTicket.subscribe(() => loadData());
    return () => unsub();
  }, []);

  const loadData = async () => {
    const [t, c, s] = await Promise.all([
      base44.entities.QueueTicket.filter({ tanggal: today }, '-created_date', 1000),
      base44.entities.QueueCounter.list(),
      base44.entities.QueueService.list(),
    ]);
    setTickets(t);
    setCounters(c);
    setServices(s);
  };

  const stats = useMemo(() => ({
    total: tickets.length,
    menunggu: tickets.filter(t => t.status === 'Menunggu').length,
    dipanggil: tickets.filter(t => t.status === 'Dipanggil').length,
    selesai: tickets.filter(t => t.status === 'Selesai').length,
    terlewati: tickets.filter(t => t.status === 'Terlewati').length,
  }), [tickets]);

  const avgWaitTime = useMemo(() => {
    const waited = tickets.filter(t => t.jam_panggil && t.jam_ambil);
    if (!waited.length) return '-';
    const total = waited.reduce((s, t) => {
      const start = moment(t.tanggal + ' ' + t.jam_ambil, 'YYYY-MM-DD HH:mm');
      const end = moment(t.tanggal + ' ' + t.jam_panggil, 'YYYY-MM-DD HH:mm');
      return s + end.diff(start, 'minutes');
    }, 0);
    return Math.round(total / waited.length) + ' mnt';
  }, [tickets]);

  const avgServiceTime = useMemo(() => {
    const done = tickets.filter(t => t.jam_selesai && t.jam_panggil);
    if (!done.length) return '-';
    const total = done.reduce((s, t) => {
      const start = moment(t.tanggal + ' ' + t.jam_panggil, 'YYYY-MM-DD HH:mm');
      const end = moment(t.tanggal + ' ' + t.jam_selesai, 'YYYY-MM-DD HH:mm');
      return s + end.diff(start, 'minutes');
    }, 0);
    return Math.round(total / done.length) + ' mnt';
  }, [tickets]);

  const hourlyData = useMemo(() => {
    const hours = {};
    for (let i = 7; i <= 17; i++) hours[i] = 0;
    tickets.forEach(t => {
      const h = parseInt(t.jam_ambil?.split(':')[0]);
      if (hours[h] !== undefined) hours[h]++;
    });
    return Object.entries(hours).map(([hour, count]) => ({ jam: hour + ':00', jumlah: count }));
  }, [tickets]);

  const serviceData = useMemo(() => {
    return services.filter(s => s.aktif).map(s => ({
      nama: s.nama,
      jumlah: tickets.filter(t => t.jenis_layanan_id === s.id).length,
    }));
  }, [tickets, services]);

  const activeCounters = counters.filter(c => c.status === 'Aktif').length;

  const statCards = [
    { label: 'Total Antrian', value: stats.total, icon: Users, color: 'bg-blue-500' },
    { label: 'Menunggu', value: stats.menunggu, icon: Clock, color: 'bg-amber-500' },
    { label: 'Dipanggil', value: stats.dipanggil, icon: UserCheck, color: 'bg-indigo-500' },
    { label: 'Selesai', value: stats.selesai, icon: CheckCircle, color: 'bg-green-500' },
    { label: 'Terlewati', value: stats.terlewati, icon: UserX, color: 'bg-red-500' },
    { label: 'Loket Aktif', value: activeCounters, icon: Monitor, color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard Antrian" description={`Ringkasan antrian hari ini — ${moment(today).format('DD MMMM YYYY')}`} />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {statCards.map((s, i) => (
          <Card key={i} className="shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full ${s.color} flex items-center justify-center`}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-xl font-bold">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Pengunjung Per Jam</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="jam" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="jumlah" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Per Jenis Layanan</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={serviceData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis dataKey="nama" type="category" width={100} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="jumlah" fill="#f59e0b" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Statistik Pelayanan</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between"><span className="text-muted-foreground text-sm">Rata-rata Waktu Tunggu</span><span className="font-bold">{avgWaitTime}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground text-sm">Rata-rata Waktu Pelayanan</span><span className="font-bold">{avgServiceTime}</span></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Monitor className="w-4 h-4" /> Status Loket</CardTitle></CardHeader>
          <CardContent>
            {counters.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada loket terdaftar</p>
            ) : (
              <div className="space-y-2">
                {counters.map(c => (
                  <div key={c.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                    <div>
                      <span className="font-semibold text-sm">{c.nama}</span>
                      <span className="text-xs text-muted-foreground ml-2">({c.petugas || '-'})</span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      c.status === 'Aktif' ? 'bg-green-100 text-green-700' :
                      c.status === 'Istirahat' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>{c.status}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}