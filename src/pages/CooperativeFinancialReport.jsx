import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { TrendingUp, TrendingDown, DollarSign, Package, ShoppingCart, Printer } from 'lucide-react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import usePageLock from '@/components/utils/usePageLock';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function CooperativeFinancialReport() {
  const { isViewOnly } = usePageLock('cooperative_financial_report');
  const { schoolWord } = useSchoolTerminology();
  const [periodFilter, setPeriodFilter] = useState('monthly');
  const [productFilter, setProductFilter] = useState('all');
  const [selectedDate, setSelectedDate] = useState(new Date());

  const { data: sales = [], isLoading: loadingSales } = useQuery({
    queryKey: ['cooperativeSales'],
    queryFn: () => base44.entities.CooperativeSale.list('-tanggal', 1000),
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ['cooperativeProducts'],
    queryFn: () => base44.entities.CooperativeProduct.list(),
  });

  const filteredSales = useMemo(() => {
    let filtered = sales.filter(sale => sale.status === 'Selesai');

    // Filter by period
    const today = new Date();
    let startDate, endDate;

    if (periodFilter === 'daily') {
      startDate = new Date(today.setHours(0, 0, 0, 0));
      endDate = new Date(today.setHours(23, 59, 59, 999));
    } else if (periodFilter === 'weekly') {
      startDate = startOfWeek(today, { weekStartsOn: 1 });
      endDate = endOfWeek(today, { weekStartsOn: 1 });
    } else if (periodFilter === 'monthly') {
      startDate = startOfMonth(today);
      endDate = endOfMonth(today);
    }

    filtered = filtered.filter(sale => {
      const saleDate = parseISO(sale.tanggal);
      return isWithinInterval(saleDate, { start: startDate, end: endDate });
    });

    return filtered;
  }, [sales, periodFilter]);

  const reportData = useMemo(() => {
    const productMap = new Map();

    filteredSales.forEach(sale => {
      try {
        const items = JSON.parse(sale.items);
        items.forEach(item => {
          const product = products.find(p => p.id === item.produk_id);
          if (!product) return;

          // Filter by product if selected
          if (productFilter !== 'all' && item.produk_id !== productFilter) return;

          if (!productMap.has(item.produk_id)) {
            productMap.set(item.produk_id, {
              produk_id: item.produk_id,
              nama_produk: item.nama || product.nama_produk,
              qty: 0,
              total_penjualan: 0,
              total_modal: 0,
              laba_rugi: 0,
            });
          }

          const data = productMap.get(item.produk_id);
          data.qty += item.qty;
          data.total_penjualan += item.subtotal;
          data.total_modal += (product.harga_beli || 0) * item.qty;
          data.laba_rugi = data.total_penjualan - data.total_modal;
        });
      } catch (e) {
        console.error('Error parsing items:', e);
      }
    });

    return Array.from(productMap.values()).sort((a, b) => b.total_penjualan - a.total_penjualan);
  }, [filteredSales, products, productFilter]);

  const summary = useMemo(() => {
    return reportData.reduce(
      (acc, item) => ({
        total_qty: acc.total_qty + item.qty,
        total_penjualan: acc.total_penjualan + item.total_penjualan,
        total_modal: acc.total_modal + item.total_modal,
        total_laba: acc.total_laba + item.laba_rugi,
      }),
      { total_qty: 0, total_penjualan: 0, total_modal: 0, total_laba: 0 }
    );
  }, [reportData]);

  const profitMargin = summary.total_penjualan > 0 
    ? ((summary.total_laba / summary.total_penjualan) * 100).toFixed(1) 
    : 0;

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const getPeriodLabel = () => {
    if (periodFilter === 'daily') return 'Harian';
    if (periodFilter === 'weekly') return 'Mingguan';
    return 'Bulanan';
  };

  const printToPDF = () => {
    const headers = ['No', 'Nama Produk', 'Qty', 'Total Penjualan', 'Total Modal', 'Laba/Rugi', 'Margin'];
    const rows = reportData.map((item, index) => {
      const margin = item.total_penjualan > 0 
        ? ((item.laba_rugi / item.total_penjualan) * 100).toFixed(1) 
        : 0;
      
      return [
        index + 1,
        item.nama_produk,
        item.qty,
        `Rp ${item.total_penjualan.toLocaleString('id-ID')}`,
        `Rp ${item.total_modal.toLocaleString('id-ID')}`,
        `Rp ${item.laba_rugi.toLocaleString('id-ID')}`,
        `${margin}%`
      ];
    });

    const subtitle = `Periode: ${getPeriodLabel()} | Produk: ${productFilter === 'all' ? 'Semua Produk' : products.find(p => p.id === productFilter)?.nama_produk || '-'}`;
    const additionalInfo = `Total Penjualan: Rp ${summary.total_penjualan.toLocaleString('id-ID')} | Total Modal: Rp ${summary.total_modal.toLocaleString('id-ID')} | Laba/Rugi: Rp ${summary.total_laba.toLocaleString('id-ID')} | Margin: ${profitMargin}%`;
    
    exportTableToPDF('Laporan Keuangan Koperasi', headers, rows, subtitle, additionalInfo, schoolProfile);
  };

  if (loadingSales || loadingProducts) {
    return <div className="flex items-center justify-center h-96">Memuat data...</div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Laporan Keuangan Koperasi"
        description={`Analisis laba/rugi dan performa penjualan produk koperasi ${schoolWord.toLowerCase()}`}
        actions={
          <Button variant="outline" onClick={printToPDF}>
            <Printer className="w-4 h-4 mr-2" />
            Cetak PDF
          </Button>
        }
      />

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Laporan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Periode</label>
              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Harian</SelectItem>
                  <SelectItem value="weekly">Mingguan</SelectItem>
                  <SelectItem value="monthly">Bulanan</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Produk</label>
              <Select value={productFilter} onValueChange={setProductFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Produk</SelectItem>
                  {products.map(product => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.nama_produk}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Penjualan</p>
                <p className="text-2xl font-bold text-blue-600">
                  Rp {summary.total_penjualan.toLocaleString('id-ID')}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Modal</p>
                <p className="text-2xl font-bold text-orange-600">
                  Rp {summary.total_modal.toLocaleString('id-ID')}
                </p>
              </div>
              <ShoppingCart className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Laba/Rugi</p>
                <p className={`text-2xl font-bold ${summary.total_laba >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  Rp {summary.total_laba.toLocaleString('id-ID')}
                </p>
              </div>
              {summary.total_laba >= 0 ? (
                <TrendingUp className="w-8 h-8 text-green-600" />
              ) : (
                <TrendingDown className="w-8 h-8 text-red-600" />
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Margin Keuntungan</p>
                <p className={`text-2xl font-bold ${profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {profitMargin}%
                </p>
              </div>
              <Package className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Report Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detail Laporan Per Produk</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">No</th>
                  <th className="text-left py-3 px-4">Nama Produk</th>
                  <th className="text-right py-3 px-4">Qty Terjual</th>
                  <th className="text-right py-3 px-4">Total Penjualan</th>
                  <th className="text-right py-3 px-4">Total Modal</th>
                  <th className="text-right py-3 px-4">Laba/Rugi</th>
                  <th className="text-right py-3 px-4">Margin</th>
                </tr>
              </thead>
              <tbody>
                {reportData.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-8 text-gray-500">
                      Tidak ada data penjualan untuk periode dan filter yang dipilih
                    </td>
                  </tr>
                ) : (
                  reportData.map((item, index) => {
                    const margin = item.total_penjualan > 0 
                      ? ((item.laba_rugi / item.total_penjualan) * 100).toFixed(1) 
                      : 0;
                    
                    return (
                      <tr key={item.produk_id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">{index + 1}</td>
                        <td className="py-3 px-4 font-medium">{item.nama_produk}</td>
                        <td className="py-3 px-4 text-right">{item.qty}</td>
                        <td className="py-3 px-4 text-right font-semibold text-blue-600">
                          Rp {item.total_penjualan.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-4 text-right text-orange-600">
                          Rp {item.total_modal.toLocaleString('id-ID')}
                        </td>
                        <td className={`py-3 px-4 text-right font-bold ${item.laba_rugi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          Rp {item.laba_rugi.toLocaleString('id-ID')}
                        </td>
                        <td className={`py-3 px-4 text-right ${margin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {margin}%
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              {reportData.length > 0 && (
                <tfoot className="bg-gray-50 font-bold">
                  <tr>
                    <td colSpan="2" className="py-3 px-4">TOTAL</td>
                    <td className="py-3 px-4 text-right">{summary.total_qty}</td>
                    <td className="py-3 px-4 text-right text-blue-600">
                      Rp {summary.total_penjualan.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-4 text-right text-orange-600">
                      Rp {summary.total_modal.toLocaleString('id-ID')}
                    </td>
                    <td className={`py-3 px-4 text-right ${summary.total_laba >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      Rp {summary.total_laba.toLocaleString('id-ID')}
                    </td>
                    <td className={`py-3 px-4 text-right ${profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {profitMargin}%
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}