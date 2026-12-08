import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { TrendingUp, ShoppingCart, DollarSign, Printer } from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfYear, endOfYear } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import PageHeader from '@/components/ui/PageHeader';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function CantinFinancialReport() {
  const { schoolWord } = useSchoolTerminology();
  const [periode, setPeriode] = useState('bulanan');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const { data: sales = [], isLoading } = useQuery({
    queryKey: ['cantinSales'],
    queryFn: () => base44.entities.CantinSale.list('-tanggal'),
  });
  const { data: products = [] } = useQuery({
    queryKey: ['cantinProducts'],
    queryFn: () => base44.entities.CantinProduct.list(),
  });

  const filteredSales = useMemo(() => {
    const now = new Date();
    let start, end;
    if (periode === 'mingguan') { start = startOfWeek(now, { weekStartsOn: 1 }); end = endOfWeek(now, { weekStartsOn: 1 }); }
    else if (periode === 'bulanan') { start = startOfMonth(now); end = endOfMonth(now); }
    else if (periode === 'tahunan') { start = startOfYear(now); end = endOfYear(now); }
    else if (periode === 'kustom' && customStart && customEnd) { start = new Date(customStart); end = new Date(customEnd); }
    else return sales;
    return sales.filter(s => { const d = new Date(s.tanggal); return d >= start && d <= end; });
  }, [sales, periode, customStart, customEnd]);

  const totalPendapatan = filteredSales.reduce((s, i) => s + (i.total || 0), 0);
  const totalTransaksi = filteredSales.length;

  // Hitung modal dari item terjual
  const productMap = Object.fromEntries(products.map(p => [p.nama_produk, p.harga_beli || 0]));
  const totalModal = filteredSales.reduce((sum, sale) => {
    try {
      const items = JSON.parse(sale.items || '[]');
      return sum + items.reduce((s, it) => s + (productMap[it.nama] || 0) * it.qty, 0);
    } catch { return sum; }
  }, 0);
  const totalLaba = totalPendapatan - totalModal;

  // Data grafik harian
  const chartData = useMemo(() => {
    const grouped = {};
    filteredSales.forEach(s => {
      const key = s.tanggal || '';
      grouped[key] = (grouped[key] || 0) + (s.total || 0);
    });
    return Object.entries(grouped).sort().map(([date, total]) => ({ date, total }));
  }, [filteredSales]);

  // Item terlaris
  const itemCount = {};
  filteredSales.forEach(sale => {
    try {
      const items = JSON.parse(sale.items || '[]');
      items.forEach(it => { itemCount[it.nama] = (itemCount[it.nama] || 0) + it.qty; });
    } catch {}
  });
  const topItems = Object.entries(itemCount).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const handlePrint = () => {
    const periodeLabel = { mingguan: 'Minggu Ini', bulanan: 'Bulan Ini', tahunan: 'Tahun Ini', kustom: `${customStart} s/d ${customEnd}` }[periode];
    const html = `<html><head><title>Laporan Keuangan Kantin</title>
    <style>body{font-family:Arial;font-size:12px}h2{text-align:center}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:6px 8px}th{background:#f0f0f0}.stat{display:inline-block;margin:8px;padding:12px;border:1px solid #ccc;border-radius:8px;min-width:120px;text-align:center}</style>
    </head><body><h2>Laporan Keuangan Kantin ${schoolWord}</h2><p style="text-align:center">${periodeLabel}</p>
    <div style="margin:16px 0">
      <div class="stat"><div style="font-size:10px;color:#666">Pendapatan</div><b>Rp ${totalPendapatan.toLocaleString('id-ID')}</b></div>
      <div class="stat"><div style="font-size:10px;color:#666">Modal</div><b>Rp ${totalModal.toLocaleString('id-ID')}</b></div>
      <div class="stat"><div style="font-size:10px;color:#666">Laba Bersih</div><b>Rp ${totalLaba.toLocaleString('id-ID')}</b></div>
      <div class="stat"><div style="font-size:10px;color:#666">Transaksi</div><b>${totalTransaksi}</b></div>
    </div>
    <h3>Riwayat Transaksi</h3>
    <table><thead><tr><th>Tanggal</th><th>Pembeli</th><th>Item</th><th>Total (Rp)</th></tr></thead><tbody>
    ${filteredSales.map(s => {
      let items = '-';
      try { items = JSON.parse(s.items || '[]').map(i => `${i.nama} x${i.qty}`).join(', '); } catch {}
      return `<tr><td>${s.tanggal||'-'}</td><td>${s.nama_pembeli||'-'}</td><td>${items}</td><td>${(s.total||0).toLocaleString('id-ID')}</td></tr>`;
    }).join('')}
    </tbody></table></body></html>`;
    const w = window.open('', '_blank'); w.document.write(html); w.document.close(); w.print();
  };

  return (
    <div>
      <PageHeader title="Laporan Keuangan Kantin" description={`Rekap pendapatan, modal, dan laba kantin ${schoolWord.toLowerCase()}`}
        actions={<Button variant="outline" onClick={handlePrint}><Printer className="w-4 h-4 mr-2" />Cetak Laporan</Button>} />

      <div className="flex flex-wrap gap-3 mb-6 items-end">
        <div>
          <Label className="mb-1 block text-xs">Periode</Label>
          <select value={periode} onChange={e => setPeriode(e.target.value)} className="border border-input rounded-md px-3 py-2 text-sm bg-background">
            <option value="mingguan">Minggu Ini</option>
            <option value="bulanan">Bulan Ini</option>
            <option value="tahunan">Tahun Ini</option>
            <option value="kustom">Kustom</option>
          </select>
        </div>
        {periode === 'kustom' && <>
          <div><Label className="mb-1 block text-xs">Dari</Label><Input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="w-auto" /></div>
          <div><Label className="mb-1 block text-xs">Sampai</Label><Input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="w-auto" /></div>
        </>}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Pendapatan', value: `Rp ${totalPendapatan.toLocaleString('id-ID')}`, color: 'bg-green-50 border-green-200 text-green-800', icon: <DollarSign className="w-6 h-6 text-green-600" /> },
          { label: 'Total Modal', value: `Rp ${totalModal.toLocaleString('id-ID')}`, color: 'bg-red-50 border-red-200 text-red-800', icon: <TrendingUp className="w-6 h-6 text-red-600" /> },
          { label: 'Laba Bersih', value: `Rp ${totalLaba.toLocaleString('id-ID')}`, color: 'bg-blue-50 border-blue-200 text-blue-800', icon: <TrendingUp className="w-6 h-6 text-blue-600" /> },
          { label: 'Jumlah Transaksi', value: totalTransaksi, color: 'bg-orange-50 border-orange-200 text-orange-800', icon: <ShoppingCart className="w-6 h-6 text-orange-600" /> },
        ].map((s, i) => (
          <Card key={i} className={`border ${s.color.split(' ')[1]}`}>
            <CardContent className="pt-4 flex items-center gap-3">
              {s.icon}
              <div><p className="text-xs font-medium opacity-70">{s.label}</p><p className="text-lg font-bold">{s.value}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-sm">Grafik Penjualan Harian</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={v => `Rp ${v.toLocaleString('id-ID')}`} />
                <Bar dataKey="total" fill="#f97316" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Menu Terlaris</CardTitle></CardHeader>
          <CardContent>
            {topItems.length === 0 ? <p className="text-sm text-gray-400">Belum ada data</p> :
              <div className="space-y-2">
                {topItems.map(([nama, qty], i) => (
                  <div key={nama} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-700 text-xs flex items-center justify-center font-bold">{i+1}</span>
                      <span className="truncate max-w-[140px]">{nama}</span>
                    </div>
                    <span className="font-semibold text-orange-700">{qty} porsi</span>
                  </div>
                ))}
              </div>
            }
          </CardContent>
        </Card>
      </div>
    </div>
  );
}