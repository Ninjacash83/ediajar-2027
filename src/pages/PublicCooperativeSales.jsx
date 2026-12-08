import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import DataTable from '@/components/ui/DataTable';
import { Plus, Minus, ShoppingCart, Scan, Trash2, XCircle, Store, Banknote, Wallet, TrendingUp, Printer, RefreshCw, Camera } from 'lucide-react';
import { toast } from 'sonner';
import { Html5Qrcode } from 'html5-qrcode';

// Skip layout for this public page
PublicCooperativeSales.skipLayout = true;

export default function PublicCooperativeSales() {
  const { canCreate, canEdit, canDelete } = usePageLock('public_cooperative_sales');
  const { studentWord, t, schoolWord } = useSchoolTerminology();
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('Tunai');
  const [cashAmount, setCashAmount] = useState(0);
  const [searchProduct, setSearchProduct] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCheckBalanceScanner, setShowCheckBalanceScanner] = useState(false);
  const [balanceInfo, setBalanceInfo] = useState(null);
  const html5QrCodeRef = useRef(null);
  const balanceScannerRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: products = [] } = useQuery({
    queryKey: ['cooperativeProducts'],
    queryFn: () => base44.entities.CooperativeProduct.list('-created_date')
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const { data: sales = [] } = useQuery({
    queryKey: ['cooperativeSales'],
    queryFn: () => base44.entities.CooperativeSale.list('-created_date', 50)
  });

  const createSaleMutation = useMutation({
    mutationFn: (data) => base44.entities.CooperativeSale.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['cooperativeSales']);
      queryClient.invalidateQueries(['cooperativeProducts']);
    }
  });

  const updateEMoneyMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.StudentEMoney.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['studentEMoney']);
    }
  });

  const updateProductStockMutation = useMutation({
    mutationFn: ({ id, stok }) => base44.entities.CooperativeProduct.update(id, { stok }),
    onSuccess: () => {
      queryClient.invalidateQueries(['cooperativeProducts']);
    }
  });

  const createEMoneyTransactionMutation = useMutation({
    mutationFn: (data) => base44.entities.EMoneyTransaction.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['eMoneyTransactions']);
    }
  });

  const addToCart = (product) => {
    if (product.stok <= 0) {
      toast.error('Stok produk habis');
      return;
    }
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      if (existingItem.qty >= product.stok) {
        toast.error('Stok tidak mencukupi');
        return;
      }
      setCart(cart.map(item =>
        item.id === product.id ? { ...item, qty: item.qty + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const updateQty = (productId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }
    const product = products.find(p => p.id === productId);
    if (newQty > product.stok) {
      toast.error('Stok tidak mencukupi');
      return;
    }
    setCart(cart.map(item =>
      item.id === productId ? { ...item, qty: newQty } : item
    ));
  };

  const totalPrice = cart.reduce((sum, item) => sum + (item.harga_jual * item.qty), 0);

  const startScanning = async () => {
    if (html5QrCodeRef.current) {
      await stopScanning();
    }

    setShowScanner(true);

    setTimeout(async () => {
      try {
        const html5QrCode = new Html5Qrcode("qr-reader-public");
        html5QrCodeRef.current = html5QrCode;

        const config = {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
          disableFlip: false
        };

        await html5QrCode.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            onScanSuccess(decodedText);
          },
          () => {}
        );

        toast.success('Kamera aktif, arahkan ke kartu pelajar');
      } catch (err) {
        console.error("Error starting scanner:", err);
        html5QrCodeRef.current = null;
        setShowScanner(false);
        
        if (err.toString().includes('NotAllowedError')) {
          toast.error('Akses kamera ditolak. Izinkan akses kamera di browser.');
        } else if (err.toString().includes('NotFoundError')) {
          toast.error('Kamera tidak ditemukan');
        } else {
          toast.error('Gagal memulai kamera.');
        }
      }
    }, 100);
  };

  const stopScanning = async () => {
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
        html5QrCodeRef.current = null;
        setShowScanner(false);
      } catch (err) {
        console.error("Error stopping scanner:", err);
        setShowScanner(false);
      }
    }
  };

  const stopBalanceScanner = async (closeDialog = true) => {
    if (balanceScannerRef.current) {
      try {
        await balanceScannerRef.current.stop();
        balanceScannerRef.current.clear();
        balanceScannerRef.current = null;
        if (closeDialog) {
          setShowCheckBalanceScanner(false);
        }
      } catch (err) {
        console.error("Error stopping scanner:", err);
        if (closeDialog) {
          setShowCheckBalanceScanner(false);
        }
      }
    }
  };

  const startBalanceScanner = async () => {
    if (balanceScannerRef.current) {
      await stopBalanceScanner();
    }

    setShowCheckBalanceScanner(true);

    setTimeout(async () => {
      try {
        const html5QrCode = new Html5Qrcode("qr-reader-balance-public");
        balanceScannerRef.current = html5QrCode;

        const config = {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
          disableFlip: false
        };

        await html5QrCode.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            onBalanceScanSuccess(decodedText);
          },
          () => {}
        );

        toast.success('Kamera aktif, arahkan ke kartu pelajar');
      } catch (err) {
        console.error("Error starting scanner:", err);
        balanceScannerRef.current = null;
        setShowCheckBalanceScanner(false);
        
        if (err.toString().includes('NotAllowedError')) {
          toast.error('Akses kamera ditolak. Izinkan akses kamera di browser.');
        } else if (err.toString().includes('NotFoundError')) {
          toast.error('Kamera tidak ditemukan');
        } else {
          toast.error('Gagal memulai kamera.');
        }
      }
    }, 100);
  };

  const onBalanceScanSuccess = async (decodedText) => {
    await stopBalanceScanner(false);

    try {
      let student = null;
      
      if (decodedText.startsWith('STUDENT:')) {
        const parts = decodedText.split(':');
        const studentId = parts[1];
        student = students.find(s => s.id === studentId);
      } else {
        student = students.find(s => 
          s.nis === decodedText || 
          s.nisn === decodedText
        );
      }

      if (!student) {
        toast.error(`${studentWord} tidak ditemukan`);
        return;
      }

      const emoneyData = await base44.entities.StudentEMoney.filter({ siswa_id: student.id });
      if (!emoneyData || emoneyData.length === 0) {
        toast.error('Akun e-money tidak ditemukan');
        return;
      }

      const emoney = emoneyData[0];
      const kelas = classes.find(c => c.id === student.kelas_id);
      
      setBalanceInfo({
        nama: student.nama,
        nis: student.nis,
        kelas: kelas?.nama_kelas || '-',
        saldo: emoney.saldo,
        status: emoney.status,
        nomor_kartu: emoney.nomor_kartu
      });

      toast.success('Data saldo berhasil dimuat');
    } catch (error) {
      console.error('Error fetching balance:', error);
      toast.error('Gagal memuat data saldo');
    }
  };

  const onScanSuccess = async (decodedText) => {
    if (isProcessing) return;
    
    setIsProcessing(true);
    await stopScanning();

    try {
      let student = null;
      
      if (decodedText.startsWith('STUDENT:')) {
        const parts = decodedText.split(':');
        const studentId = parts[1];
        student = students.find(s => s.id === studentId);
      } else {
        student = students.find(s => 
          s.nis === decodedText || 
          s.nisn === decodedText
        );
      }

      if (!student) {
        toast.error(`${studentWord} tidak ditemukan`);
        setIsProcessing(false);
        return;
      }

      const emoneyData = await base44.entities.StudentEMoney.filter({ siswa_id: student.id });
      if (!emoneyData || emoneyData.length === 0) {
        toast.error('Akun e-money tidak ditemukan');
        setIsProcessing(false);
        return;
      }

      const emoney = emoneyData[0];
      if (emoney.status !== 'Aktif') {
        toast.error('Akun e-money tidak aktif');
        setIsProcessing(false);
        return;
      }

      if (emoney.saldo < totalPrice) {
        toast.error('Saldo tidak mencukupi untuk transaksi ini', {
          duration: 6000,
          description: (
            <div className="mt-1 space-y-0.5 text-xs">
              <div className="flex justify-between gap-4"><span>Saldo:</span><span className="font-semibold">Rp {emoney.saldo.toLocaleString('id-ID')}</span></div>
              <div className="flex justify-between gap-4"><span>Total belanja:</span><span className="font-semibold">Rp {totalPrice.toLocaleString('id-ID')}</span></div>
              <div className="flex justify-between gap-4 text-red-600"><span>Kekurangan:</span><span className="font-bold">Rp {(totalPrice - emoney.saldo).toLocaleString('id-ID')}</span></div>
            </div>
          ),
        });
        setIsProcessing(false);
        return;
      }

      toast.loading('Memproses pembayaran...', { id: 'payment-process' });
      await processEMoneyPayment(student, emoney);
      
    } catch (error) {
      console.error('Error processing payment:', error);
      toast.error('Gagal memproses pembayaran');
      setIsProcessing(false);
    }
  };

  const processPayment = async () => {
    if (cart.length === 0) {
      toast.error('Keranjang kosong');
      return;
    }

    if (paymentMethod === 'Tunai' && cashAmount < totalPrice) {
      toast.error('Jumlah bayar tidak mencukupi');
      return;
    }

    const now = new Date();
    const saleData = {
      nomor_transaksi: `TRX-${Date.now()}`,
      tanggal: now.toISOString().split('T')[0],
      jam: now.toTimeString().split(' ')[0].substring(0, 5),
      metode_pembayaran: paymentMethod,
      siswa_id: null,
      items: JSON.stringify(cart.map(item => ({
        produk_id: item.id,
        nama: item.nama_produk,
        qty: item.qty,
        harga: item.harga_jual,
        subtotal: item.harga_jual * item.qty
      }))),
      total_harga: totalPrice,
      jumlah_bayar: cashAmount,
      kembalian: cashAmount - totalPrice,
      status: 'Selesai',
      kasir: 'Kasir'
    };

    await createSaleMutation.mutateAsync(saleData);

    for (const item of cart) {
      await updateProductStockMutation.mutateAsync({
        id: item.id,
        stok: item.stok - item.qty
      });
    }

    toast.success('✅ Transaksi berhasil!', { duration: 3000 });
    resetTransaction();
  };

  const processEMoneyPayment = async (student, emoney) => {
    if (cart.length === 0) {
      toast.error('Keranjang kosong');
      return;
    }

    const now = new Date();
    const saleData = {
      nomor_transaksi: `TRX-${Date.now()}`,
      tanggal: now.toISOString().split('T')[0],
      jam: now.toTimeString().split(' ')[0].substring(0, 5),
      metode_pembayaran: 'E-Money',
      siswa_id: student.id,
      nomor_kartu: emoney?.nomor_kartu,
      items: JSON.stringify(cart.map(item => ({
        produk_id: item.id,
        nama: item.nama_produk,
        qty: item.qty,
        harga: item.harga_jual,
        subtotal: item.harga_jual * item.qty
      }))),
      total_harga: totalPrice,
      jumlah_bayar: totalPrice,
      kembalian: 0,
      status: 'Selesai',
      kasir: 'Kasir'
    };

    await createSaleMutation.mutateAsync(saleData);

    for (const item of cart) {
      await updateProductStockMutation.mutateAsync({
        id: item.id,
        stok: item.stok - item.qty
      });
    }

    const newBalance = emoney.saldo - totalPrice;
    await updateEMoneyMutation.mutateAsync({
      id: emoney.id,
      data: { saldo: newBalance }
    });

    await createEMoneyTransactionMutation.mutateAsync({
      siswa_id: student.id,
      nomor_kartu: emoney.nomor_kartu,
      tanggal: now.toISOString().split('T')[0],
      jam: now.toTimeString().split(' ')[0].substring(0, 5),
      jenis_transaksi: 'Pembelian',
      nominal: totalPrice,
      saldo_sebelum: emoney.saldo,
      saldo_sesudah: newBalance,
      keterangan: `Pembelian di koperasi - ${saleData.nomor_transaksi}`,
      operator: 'Kasir'
    });

    toast.dismiss('payment-process');
    toast.success('Pembayaran E-Money berhasil', {
      duration: 5000,
      description: (
        <div className="mt-1 space-y-0.5 text-xs">
          <div className="flex justify-between gap-4"><span>{studentWord}:</span><span className="font-semibold">{student.nama}</span></div>
          <div className="flex justify-between gap-4"><span>Total bayar:</span><span className="font-semibold">Rp {totalPrice.toLocaleString('id-ID')}</span></div>
          <div className="flex justify-between gap-4 text-green-700"><span>Saldo akhir:</span><span className="font-bold">Rp {newBalance.toLocaleString('id-ID')}</span></div>
        </div>
      ),
    });
    resetTransaction();
    
    setTimeout(() => {
      setIsProcessing(false);
    }, 1000);
  };

  const resetTransaction = () => {
    setCart([]);
    setPaymentMethod('Tunai');
    setCashAmount(0);
    setShowTransactionForm(false);
  };

  const openNewTransaction = () => {
    resetTransaction();
    setShowTransactionForm(true);
  };

  const printReceipt = (saleData) => {
    try {
      const printWindow = window.open('', '_blank');
      if (!printWindow) return;
      
      printWindow.document.write(`
        <html>
          <head>
            <title>Nota - ${saleData.nomor_transaksi}</title>
            <style>
              body { font-family: monospace; padding: 20px; max-width: 300px; margin: 0 auto; }
              h2 { text-align: center; margin: 0; }
              .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
              .item { display: flex; justify-content: space-between; margin: 5px 0; }
              .total { border-top: 1px dashed #000; padding-top: 10px; margin-top: 10px; font-weight: bold; }
              .footer { text-align: center; margin-top: 20px; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h2>KOPERASI ${schoolWord.toUpperCase()}</h2>
              <p>${schoolProfile?.nama_sekolah || schoolWord}</p>
              <p>${saleData.tanggal} ${saleData.jam}</p>
              <p>No: ${saleData.nomor_transaksi}</p>
            </div>
            ${JSON.parse(saleData.items).map(item => `
              <div class="item">
                <span>${item.nama} x${item.qty}</span>
                <span>Rp ${item.subtotal.toLocaleString('id-ID')}</span>
              </div>
            `).join('')}
            <div class="total">
              <div class="item">
                <span>TOTAL:</span>
                <span>Rp ${saleData.total_harga.toLocaleString('id-ID')}</span>
              </div>
              ${saleData.metode_pembayaran === 'Tunai' ? `
                <div class="item">
                  <span>Bayar:</span>
                  <span>Rp ${saleData.jumlah_bayar.toLocaleString('id-ID')}</span>
                </div>
                <div class="item">
                  <span>Kembali:</span>
                  <span>Rp ${saleData.kembalian.toLocaleString('id-ID')}</span>
                </div>
              ` : ''}
            </div>
            <div class="footer">
              <p>Terima kasih atas kunjungan Anda</p>
              <p>Metode: ${saleData.metode_pembayaran}</p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    } catch (error) {
      console.log('Print error:', error);
    }
  };

  const cancelSaleMutation = useMutation({
    mutationFn: ({ id }) => base44.entities.CooperativeSale.update(id, { status: 'Dibatalkan' }),
    onSuccess: () => {
      queryClient.invalidateQueries(['cooperativeSales']);
      toast.success('Transaksi berhasil dibatalkan');
    }
  });

  const handleCancelSale = async (sale) => {
    if (sale.status === 'Dibatalkan') {
      toast.error('Transaksi sudah dibatalkan');
      return;
    }

    if (!confirm('Yakin ingin membatalkan transaksi ini?')) return;

    const items = JSON.parse(sale.items);
    const currentProducts = await base44.entities.CooperativeProduct.list();
    
    for (const item of items) {
      const product = currentProducts.find(p => p.id === item.produk_id);
      if (product) {
        await updateProductStockMutation.mutateAsync({
          id: product.id,
          stok: product.stok + item.qty
        });
      }
    }

    await cancelSaleMutation.mutateAsync({ id: sale.id });
  };

  useEffect(() => {
    return () => {
      stopScanning();
      stopBalanceScanner();
    };
  }, []);

  // Realtime sync — saldo & transaksi e-money selalu fresh antar perangkat
  useEffect(() => {
    const unsub1 = base44.entities.StudentEMoney.subscribe(() => queryClient.invalidateQueries(['studentEMoney']));
    const unsub2 = base44.entities.EMoneyTransaction.subscribe(() => queryClient.invalidateQueries(['eMoneyTransactions']));
    const unsub3 = base44.entities.CooperativeSale.subscribe(() => queryClient.invalidateQueries(['cooperativeSales']));
    return () => { unsub1?.(); unsub2?.(); unsub3?.(); };
  }, []);

  const activeProducts = products.filter(p => p.status === 'Aktif');
  const filteredProducts = activeProducts.filter(p =>
    p.nama_produk?.toLowerCase().includes(searchProduct.toLowerCase()) ||
    p.kode_produk?.toLowerCase().includes(searchProduct.toLowerCase())
  );

  const todaySales = sales.filter(s => s.tanggal === new Date().toISOString().split('T')[0] && s.status === 'Selesai');
  const cashSales = todaySales.filter(s => s.metode_pembayaran === 'Tunai').reduce((sum, s) => sum + s.total_harga, 0);
  const emoneyS = todaySales.filter(s => s.metode_pembayaran === 'E-Money').reduce((sum, s) => sum + s.total_harga, 0);
  const totalRevenue = todaySales.reduce((sum, s) => sum + s.total_harga, 0);

  const salesColumns = [
    { header: 'No. Transaksi', accessor: 'nomor_transaksi' },
    { 
      header: 'Tanggal',
      render: (item) => `${item.tanggal} ${item.jam}`
    },
    { header: 'Metode', accessor: 'metode_pembayaran' },
    { 
      header: 'Total',
      render: (item) => `Rp ${item.total_harga?.toLocaleString('id-ID') || 0}`
    },
    { 
      header: 'Status',
      render: (item) => (
        <span className={`px-2 py-1 rounded text-xs ${
          item.status === 'Selesai' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {item.status}
        </span>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Store className="w-10 h-10 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Kasir Koperasi Sekolah</h1>
              <p className="text-gray-600">{schoolProfile?.nama_sekolah || schoolWord}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={startBalanceScanner} variant="outline" className="shadow-lg">
              <Wallet className="w-4 h-4 mr-2" />
              Cek Saldo
            </Button>
            {canCreate && (
              <Button onClick={openNewTransaction} className="bg-blue-600 shadow-lg">
                <Plus className="w-4 h-4 mr-2" />
                Transaksi Baru
              </Button>
            )}
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Banknote className="w-4 h-4" />
                Pendapatan Tunai Hari Ini
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">Rp {cashSales.toLocaleString('id-ID')}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Wallet className="w-4 h-4" />
                Pendapatan E-Money Hari Ini
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-600">Rp {emoneyS.toLocaleString('id-ID')}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Total Pendapatan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-purple-600">Rp {totalRevenue.toLocaleString('id-ID')}</p>
            </CardContent>
          </Card>
        </div>

        {/* Today's Transactions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Transaksi Hari Ini</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              data={todaySales}
              columns={salesColumns}
              isLoading={false}
              actions={(item) => (
                <>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => printReceipt(item)}
                    className="h-8 w-8 text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                    title="Cetak Nota"
                  >
                    <Printer className="w-4 h-4" />
                  </Button>
                  {canDelete && item.status === 'Selesai' && (
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleCancelSale(item)}
                      className="h-8 w-8 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                      title="Batalkan Transaksi"
                    >
                      <XCircle className="w-4 h-4" />
                    </Button>
                  )}
                </>
              )}
            />
          </CardContent>
        </Card>

        {/* Transaction Form Dialog */}
        <Dialog open={showTransactionForm} onOpenChange={(open) => {
          if (!open) resetTransaction();
          setShowTransactionForm(open);
        }}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Transaksi Baru</DialogTitle>
            </DialogHeader>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Produk</CardTitle>
                    <Input
                      placeholder="Cari produk..."
                      value={searchProduct}
                      onChange={(e) => setSearchProduct(e.target.value)}
                    />
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[500px] overflow-y-auto">
                      {filteredProducts.map(product => (
                        <Card
                          key={product.id}
                          className="cursor-pointer hover:shadow-lg transition-shadow"
                          onClick={() => addToCart(product)}
                        >
                          <CardContent className="p-3">
                            <p className="font-semibold text-sm truncate">{product.nama_produk}</p>
                            <p className="text-xs text-gray-500">{product.kategori}</p>
                            <p className="text-blue-600 font-bold mt-2">Rp {product.harga_jual.toLocaleString('id-ID')}</p>
                            <p className="text-xs text-gray-500">Stok: {product.stok}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingCart className="w-5 h-5" />
                      Keranjang
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-[300px] overflow-y-auto mb-4">
                      {cart.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">Keranjang kosong</p>
                      ) : (
                        cart.map(item => (
                          <div key={item.id} className="flex items-center justify-between border-b pb-2">
                            <div className="flex-1">
                              <p className="font-semibold text-sm">{item.nama_produk}</p>
                              <p className="text-xs text-gray-500">Rp {item.harga_jual.toLocaleString('id-ID')}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                size="icon"
                                variant="outline"
                                className="h-6 w-6"
                                onClick={() => updateQty(item.id, item.qty - 1)}
                              >
                                <Minus className="w-3 h-3" />
                              </Button>
                              <span className="w-8 text-center">{item.qty}</span>
                              <Button
                                size="icon"
                                variant="outline"
                                className="h-6 w-6"
                                onClick={() => updateQty(item.id, item.qty + 1)}
                              >
                                <Plus className="w-3 h-3" />
                              </Button>
                              <Button
                                size="icon"
                                variant="destructive"
                                className="h-6 w-6"
                                onClick={() => removeFromCart(item.id)}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-4">
                        <span className="font-bold text-lg">TOTAL:</span>
                        <span className="font-bold text-xl text-blue-600">Rp {totalPrice.toLocaleString('id-ID')}</span>
                      </div>

                      {cart.length > 0 && (
                        <div className="space-y-2">
                          <Label>Metode Pembayaran</Label>
                          <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Tunai">Tunai</SelectItem>
                              <SelectItem value="E-Money">E-Money</SelectItem>
                            </SelectContent>
                          </Select>

                          {paymentMethod === 'Tunai' ? (
                            <>
                              <Label>Jumlah Bayar</Label>
                              <Input
                                type="number"
                                value={cashAmount}
                                onChange={(e) => setCashAmount(parseFloat(e.target.value))}
                                placeholder="Masukkan jumlah bayar"
                              />
                              {cashAmount >= totalPrice && (
                                <p className="text-sm text-green-600">
                                  Kembalian: Rp {(cashAmount - totalPrice).toLocaleString('id-ID')}
                                </p>
                              )}
                              <Button
                                className="w-full bg-green-600"
                                disabled={cashAmount < totalPrice}
                                onClick={() => processPayment()}
                              >
                                Simpan
                              </Button>
                            </>
                          ) : (
                            <Button
                              className="w-full bg-blue-600"
                              onClick={startScanning}
                            >
                              <Scan className="w-4 h-4 mr-2" />
                              Scan Kartu E-Money
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Balance Scanner Dialog */}
        <Dialog open={showCheckBalanceScanner} onOpenChange={(open) => {
          if (!open) stopBalanceScanner();
          setShowCheckBalanceScanner(open);
          if (!open) setBalanceInfo(null);
        }}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Cek Saldo E-Money</DialogTitle>
            </DialogHeader>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Kamera Scanner - Kiri */}
              <div className="w-full">
                <div className="relative">
                  <div 
                    id="qr-reader-balance-public" 
                    className="rounded-lg overflow-hidden border-4 border-blue-500"
                    style={{ width: '100%' }}
                  />
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/50 to-transparent p-4">
                    <p className="text-white text-center font-semibold">
                      Arahkan ke QR Code/Barcode pada Kartu Pelajar
                    </p>
                  </div>
                </div>
                <Button 
                  onClick={stopBalanceScanner} 
                  variant="outline"
                  size="lg"
                  className="w-full mt-4 border-red-200 text-red-600 hover:bg-red-50"
                >
                  <XCircle className="w-5 h-5 mr-2" />
                  Tutup
                </Button>
              </div>

              {/* Info Siswa & Saldo - Kanan */}
              <div className="flex flex-col justify-center">
                {balanceInfo ? (
                  <div className="space-y-4">
                    <div className="bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-xl p-6 shadow-lg">
                      <p className="text-sm opacity-90 mb-1">{`Nama ${studentWord}`}</p>
                      <h3 className="text-2xl font-bold mb-4">{balanceInfo.nama}</h3>
                      
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-xs opacity-80">NIS</p>
                          <p className="font-semibold">{balanceInfo.nis}</p>
                        </div>
                        <div>
                          <p className="text-xs opacity-80">Kelas</p>
                          <p className="font-semibold">{balanceInfo.kelas}</p>
                        </div>
                      </div>
                      
                      <div className="bg-white/20 rounded-lg p-4 backdrop-blur-sm">
                        <p className="text-sm opacity-90 mb-1">Saldo E-Money</p>
                        <p className="text-3xl font-bold">Rp {balanceInfo.saldo.toLocaleString('id-ID')}</p>
                      </div>
                      
                      <div className="mt-4 flex items-center justify-between">
                        <div>
                          <p className="text-xs opacity-80">Status</p>
                          <p className="font-semibold">{balanceInfo.status}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs opacity-80">No. Kartu</p>
                          <p className="font-mono text-sm">{balanceInfo.nomor_kartu}</p>
                        </div>
                      </div>
                    </div>
                    
                    <Button 
                      onClick={() => {
                        setBalanceInfo(null);
                        startBalanceScanner();
                      }}
                      variant="outline"
                      className="w-full"
                    >
                      <Scan className="w-4 h-4 mr-2" />
                      Scan Lagi
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center space-y-4 p-8">
                      <div className="w-20 h-20 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
                        <Camera className="w-10 h-10 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-lg mb-2">Scan Kartu Pelajar</h4>
                        <p className="text-sm text-gray-600">
                          Arahkan kamera ke QR Code atau Barcode pada kartu pelajar siswa untuk melihat informasi saldo
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Scanner Dialog */}
        <Dialog open={showScanner} onOpenChange={(open) => {
          if (!open) stopScanning();
          setShowScanner(open);
        }}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{t('Scan Kartu Pelajar Siswa')}</DialogTitle>
            </DialogHeader>
            <div className="w-full">
              <div className="relative">
                <div 
                  id="qr-reader-public" 
                  className="rounded-lg overflow-hidden border-4 border-blue-500"
                  style={{ width: '100%' }}
                />
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/50 to-transparent p-4">
                  <p className="text-white text-center font-semibold">
                    Arahkan ke QR Code/Barcode pada Kartu Pelajar
                  </p>
                </div>
              </div>
              <Button 
                onClick={stopScanning} 
                variant="outline"
                size="lg"
                className="w-full mt-4 border-red-200 text-red-600 hover:bg-red-50"
              >
                <XCircle className="w-5 h-5 mr-2" />
                Tutup
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}