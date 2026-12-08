import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Printer, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { format, startOfMonth, endOfMonth, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useSchoolType from '@/hooks/useSchoolType';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function Balance() {
  const { schoolWord } = useSchoolType();
  const [filterMode, setFilterMode] = useState('month'); // 'month' atau 'year'
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [selectedYear, setSelectedYear] = useState(format(new Date(), 'yyyy'));

  const { data: incomes = [] } = useQuery({
    queryKey: ['incomes'],
    queryFn: () => base44.entities.Income.list()
  });

  const { data: expenses = [] } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => base44.entities.Expense.list()
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['payments'],
    queryFn: () => base44.entities.Payment.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const getFilteredData = () => {
    if (filterMode === 'month') {
      const monthStart = startOfMonth(parseISO(selectedMonth + '-01'));
      const monthEnd = endOfMonth(monthStart);
      
      return {
        incomes: incomes.filter(i => 
          i.tanggal >= format(monthStart, 'yyyy-MM-dd') && 
          i.tanggal <= format(monthEnd, 'yyyy-MM-dd')
        ),
        expenses: expenses.filter(e => 
          e.tanggal >= format(monthStart, 'yyyy-MM-dd') && 
          e.tanggal <= format(monthEnd, 'yyyy-MM-dd')
        ),
        startDate: monthStart,
        endDate: monthEnd
      };
    } else {
      const yearStart = parseISO(selectedYear + '-01-01');
      const yearEnd = parseISO(selectedYear + '-12-31');
      
      return {
        incomes: incomes.filter(i => 
          i.tanggal >= format(yearStart, 'yyyy-MM-dd') && 
          i.tanggal <= format(yearEnd, 'yyyy-MM-dd')
        ),
        expenses: expenses.filter(e => 
          e.tanggal >= format(yearStart, 'yyyy-MM-dd') && 
          e.tanggal <= format(yearEnd, 'yyyy-MM-dd')
        ),
        startDate: yearStart,
        endDate: yearEnd
      };
    }
  };

  const { incomes: filteredIncomes, expenses: filteredExpenses, startDate, endDate } = getFilteredData();

  // Juga filter payments berdasarkan periode (field: tanggal_pembayaran)
  const filteredPayments = (() => {
    if (filterMode === 'month') {
      const monthStart = startOfMonth(parseISO(selectedMonth + '-01'));
      const monthEnd = endOfMonth(monthStart);
      const s = format(monthStart, 'yyyy-MM-dd');
      const e = format(monthEnd, 'yyyy-MM-dd');
      return payments.filter(p => p.tanggal_pembayaran >= s && p.tanggal_pembayaran <= e);
    } else {
      return payments.filter(p => p.tanggal_pembayaran >= selectedYear + '-01-01' && p.tanggal_pembayaran <= selectedYear + '-12-31');
    }
  })();

  const getTotalDibayarPayment = (p) => {
    const cicilan = p.cicilan || [];
    return (p.nominal || 0) + cicilan.reduce((sum, c) => sum + (c.nominal || 0), 0);
  };

  // Kelompokkan income berdasarkan sumber (entitas Income)
  const incomeBySourceManual = (() => {
    const grouped = {};
    filteredIncomes.forEach(item => {
      const cat = item.sumber || 'Lainnya';
      if (!grouped[cat]) grouped[cat] = 0;
      grouped[cat] += item.jumlah || 0;
    });
    return grouped;
  })();

  // Kelompokkan payments berdasarkan jenis_pembayaran
  const incomeBySourcePayment = (() => {
    const grouped = {};
    filteredPayments.forEach(p => {
      const cat = `${p.jenis_pembayaran || 'Lainnya'} (Pembayaran Siswa)`;
      if (!grouped[cat]) grouped[cat] = 0;
      grouped[cat] += getTotalDibayarPayment(p);
    });
    return grouped;
  })();

  // Gabungkan keduanya
  const allIncomeBySource = { ...incomeBySourceManual };
  Object.entries(incomeBySourcePayment).forEach(([k, v]) => {
    allIncomeBySource[k] = (allIncomeBySource[k] || 0) + v;
  });
  const incomeBySource = Object.entries(allIncomeBySource).map(([name, amount]) => ({ name, amount }));

  const totalDariIncome = filteredIncomes.reduce((sum, i) => sum + (i.jumlah || 0), 0);
  const totalDariPayment = filteredPayments.reduce((sum, p) => sum + getTotalDibayarPayment(p), 0);
  const totalPendapatan = totalDariIncome + totalDariPayment;
  const totalPengeluaran = filteredExpenses.reduce((sum, e) => sum + (e.jumlah || 0), 0);
  const saldo = totalPendapatan - totalPengeluaran;

  const printToPDF = () => {
    const headers = ['Keterangan', 'Jumlah'];
    const rows = [
      ['PEMASUKAN', ''],
      ['Total Pendapatan', `Rp ${totalPendapatan.toLocaleString('id-ID')}`],
      ['', ''],
      ['PENGELUARAN', ''],
      ['Total Pengeluaran', `Rp ${totalPengeluaran.toLocaleString('id-ID')}`],
      ['', ''],
      ['SALDO', `Rp ${saldo.toLocaleString('id-ID')}`]
    ];
    
    const title = filterMode === 'month' 
      ? `Neraca Keuangan - ${format(startDate, 'MMMM yyyy', { locale: id })}`
      : `Neraca Keuangan - Tahun ${selectedYear}`;
    const filename = filterMode === 'month' 
      ? `neraca_${selectedMonth}.pdf`
      : `neraca_${selectedYear}.pdf`;
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  const groupByCategory = (items, categoryField) => {
    const grouped = {};
    items.forEach(item => {
      const cat = item[categoryField] || 'Lainnya';
      if (!grouped[cat]) grouped[cat] = 0;
      grouped[cat] += item.jumlah || item.nominal || 0;
    });
    return Object.entries(grouped).map(([name, amount]) => ({ name, amount }));
  };

  const expenseByCategory = groupByCategory(filteredExpenses, 'kategori');

  // Data grafik tren bulanan (selalu 12 bulan dari tahun yang dipilih/relevan)
  const chartYear = filterMode === 'month' ? selectedMonth.split('-')[0] : selectedYear;
  const BULAN_LABEL = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

  const monthlyChartData = BULAN_LABEL.map((label, idx) => {
    const mm = String(idx + 1).padStart(2, '0');
    const start = `${chartYear}-${mm}-01`;
    const endDate = format(endOfMonth(parseISO(start)), 'yyyy-MM-dd');

    const pemasukan =
      incomes.filter(i => i.tanggal >= start && i.tanggal <= endDate)
        .reduce((s, i) => s + (i.jumlah || 0), 0) +
      payments.filter(p => p.tanggal_pembayaran >= start && p.tanggal_pembayaran <= endDate)
        .reduce((s, p) => s + getTotalDibayarPayment(p), 0);

    const pengeluaran = expenses.filter(e => e.tanggal >= start && e.tanggal <= endDate)
      .reduce((s, e) => s + (e.jumlah || 0), 0);

    return { bulan: label, Pemasukan: pemasukan, Pengeluaran: pengeluaran, Saldo: pemasukan - pengeluaran };
  });

  const formatRupiah = (value) => {
    if (value >= 1_000_000) return `Rp ${(value / 1_000_000).toFixed(1)}jt`;
    if (value >= 1_000) return `Rp ${(value / 1_000).toFixed(0)}rb`;
    return `Rp ${value}`;
  };

  return (
    <div>
      <PageHeader 
        title="Neraca Keuangan" 
        description={`Laporan keuangan ${schoolWord.toLowerCase()}`}
        actions={
          <Button variant="outline" onClick={printToPDF}>
            <Printer className="w-4 h-4 mr-2" />
            Cetak Laporan
          </Button>
        }
      />

      <div className="mb-6 space-y-4">
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              value="month"
              checked={filterMode === 'month'}
              onChange={(e) => setFilterMode(e.target.value)}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">Per Bulan</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              value="year"
              checked={filterMode === 'year'}
              onChange={(e) => setFilterMode(e.target.value)}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">Per Tahun</span>
          </label>
        </div>

        {filterMode === 'month' ? (
          <div>
            <Label>Pilih Bulan</Label>
            <Input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-48"
            />
          </div>
        ) : (
          <div>
            <Label>Pilih Tahun</Label>
            <Input
              type="number"
              min="2020"
              max="2099"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-48"
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Pemasukan</CardTitle>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              Rp {totalPendapatan.toLocaleString('id-ID')}
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Pengeluaran</CardTitle>
            <TrendingDown className="w-5 h-5 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              Rp {totalPengeluaran.toLocaleString('id-ID')}
            </div>
          </CardContent>
        </Card>

        <Card className={`border-l-4 ${saldo >= 0 ? 'border-l-blue-500' : 'border-l-orange-500'}`}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Saldo</CardTitle>
            <Wallet className={`w-5 h-5 ${saldo >= 0 ? 'text-blue-500' : 'text-orange-500'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${saldo >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
              Rp {saldo.toLocaleString('id-ID')}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grafik Tren Bulanan */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Tren Pemasukan & Pengeluaran Bulanan — {chartYear}</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyChartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="bulan" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={formatRupiah} tick={{ fontSize: 11 }} width={70} />
              <Tooltip
                formatter={(value) => [`Rp ${value.toLocaleString('id-ID')}`, undefined]}
                labelStyle={{ fontWeight: 'bold' }}
              />
              <Legend />
              <Bar dataKey="Pemasukan" fill="#22c55e" radius={[4,4,0,0]} />
              <Bar dataKey="Pengeluaran" fill="#ef4444" radius={[4,4,0,0]} />
              <Bar dataKey="Saldo" fill="#3b82f6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Rincian Pemasukan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {incomeBySource.map(item => (
                <div key={item.name} className="flex justify-between py-2 border-b">
                  <span>{item.name}</span>
                  <span className="text-green-600 font-semibold">
                    Rp {item.amount.toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
              <div className="flex justify-between py-2 font-bold text-lg">
                <span>Total</span>
                <span className="text-green-600">Rp {totalPendapatan.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rincian Pengeluaran</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {expenseByCategory.map(item => (
                <div key={item.name} className="flex justify-between py-2 border-b">
                  <span>{item.name}</span>
                  <span className="text-red-600 font-semibold">
                    Rp {item.amount.toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
              <div className="flex justify-between py-2 font-bold text-lg">
                <span>Total</span>
                <span className="text-red-600">Rp {totalPengeluaran.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}