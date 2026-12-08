import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Minus, ShoppingCart, Scan, Trash2, XCircle, Banknote, Wallet, TrendingUp, Camera, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Html5Qrcode } from 'html5-qrcode';
import DataTable from '@/components/ui/DataTable';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import DeleteConfirmDialog from '@/components/ui/DeleteConfirmDialog';

PublicCantinSales.skipLayout = true;

export default function PublicCantinSales() {
  const queryClient = useQueryClient();
  const { canCreate, canDelete } = usePageLock('public_cantin_sales');

  const [cart, setCart] = useState([]);
  const [searchProduct, setSearchProduct] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Tunai');
  const [formMeta, setFormMeta] = useState({ tanggal: format(new Date(), 'yyyy-MM-dd'), nama_pembeli: '', pembayaran: 0, keterangan: '' });
  const { studentWord, t } = useSchoolTerminology();

  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelId, setCancelId] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [showCheckBalanceScanner, setShowCheckBalanceScanner] = useState(false);
  const [balanceInfo, setBalanceInfo] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const html5QrCodeRef = useRef(null);
  const balanceScannerRef = useRef(null);

  const { data: products = [] } = useQuery({
    queryKey: ['cantinProductsPublic'],
    queryFn: () => base44.entities.CantinProduct.filter({ status: 'Aktif' }),
  });
  const { data: sales = [] } = useQuery({
    queryKey: ['cantinSalesPublic'],
    queryFn: () => base44.entities.CantinSale.list('-tanggal', 50),
  });
  const { data: students = [] } = useQuery({
    queryKey: ['studentsPublicCantin'],
    queryFn: () => base44.entities.Student.list(),
  });
  const { data: classes = [] } = useQuery({
    queryKey: ['classesPublicCantin'],
    queryFn: () => base44.entities.Class.list(),
  });
  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfilePublicCantin'],
    queryFn: async () => { const r = await base44.entities.SchoolProfile.list(); return r[0] || null; },
  });

  const createMutation = useMutation({
    mutationFn: (d) => base44.entities.CantinSale.create(d),
    onSuccess: () => { queryClient.invalidateQueries(['cantinSalesPublic']); toast.success('Transaksi berhasil'); resetForm(); },
  });
  const updateEMoneyMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.StudentEMoney.update(id, data),
  });
  const createEMoneyTxMutation = useMutation({
    mutationFn: (data) => base44.entities.EMoneyTransaction.create(data),
  });

  const addToCart = (product) => {
    if (product.stok !== undefined && product.stok <= 0) { toast.error('Stok habis'); return; }
    setCart(prev => {
      const existing = prev.find(c => c.id === product.id);
      if (existing) return prev.map(c => c.id === product.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { id: product.id, nama: product.nama_produk, harga: product.harga_jual, qty: 1 }];
    });
  };
  const removeFromCart = (id) => setCart(prev => prev.filter(c => c.id !== id));
  const updateQty = (id, delta) => setCart(prev =>
    prev.map(c => c.id === id ? { ...c, qty: Math.max(1, c.qty + delta) } : c)
  );
  const total = cart.reduce((s, c) => s + c.harga * c.qty, 0);

  const resetForm = () => {
    setCart([]);
    setFormMeta({ tanggal: format(new Date(), 'yyyy-MM-dd'), nama_pembeli: '', pembayaran: 0, keterangan: '' });
    setPaymentMethod('Tunai');
    setSearchProduct('');
    setShowForm(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) { toast.error('Keranjang masih kosong'); return; }
    if (paymentMethod === 'Tunai' && formMeta.pembayaran < total) { toast.error('Jumlah pembayaran tidak mencukupi'); return; }
    createMutation.mutate({
      tanggal: formMeta.tanggal,
      nama_pembeli: formMeta.nama_pembeli,
      keterangan: formMeta.keterangan,
      items: JSON.stringify(cart),
      total,
      pembayaran: formMeta.pembayaran,
      kembalian: Math.max(0, formMeta.pembayaran - total),
    });
  };

  // Scanner helpers
  const stopScanning = async () => {
    if (html5QrCodeRef.current) {
      try { await html5QrCodeRef.current.stop(); html5QrCodeRef.current.clear(); } catch {}
      html5QrCodeRef.current = null;
    }
    setShowScanner(false);
  };
  const stopBalanceScanner = async (closeDialog = true) => {
    if (balanceScannerRef.current) {
      try { await balanceScannerRef.current.stop(); balanceScannerRef.current.clear(); } catch {}
      balanceScannerRef.current = null;
    }
    if (closeDialog) setShowCheckBalanceScanner(false);
  };

  const startScanning = async () => {
    if (cart.length === 0) { toast.error('Keranjang masih kosong'); return; }
    if (html5QrCodeRef.current) await stopScanning();
    setShowScanner(true);
    setTimeout(async () => {
      try {
        const qr = new Html5Qrcode("public-cantin-qr-emoney");
        html5QrCodeRef.current = qr;
        await qr.start({ facingMode: "environment" }, { fps: 10, qrbox: { width: 250, height: 250 } }, onScanSuccess, () => {});
        toast.success('Kamera aktif, arahkan ke kartu pelajar');
      } catch (err) {
        html5QrCodeRef.current = null;
        setShowScanner(false);
        if (err.toString().includes('NotAllowedError')) toast.error('Izinkan akses kamera di browser');
        else toast.error('Gagal memulai kamera');
      }
    }, 100);
  };

  const startBalanceScanner = async () => {
    if (balanceScannerRef.current) await stopBalanceScanner();
    setShowCheckBalanceScanner(true);
    setTimeout(async () => {
      try {
        const qr = new Html5Qrcode("public-cantin-qr-balance");
        balanceScannerRef.current = qr;
        await qr.start({ facingMode: "environment" }, { fps: 10, qrbox: { width: 250, height: 250 } }, onBalanceScanSuccess, () => {});
        toast.success('Kamera aktif, arahkan ke kartu pelajar');
      } catch (err) {
        balanceScannerRef.current = null;
        setShowCheckBalanceScanner(false);
        toast.error('Gagal memulai kamera');
      }
    }, 100);
  };

  const resolveStudent = (decodedText) => {
    if (decodedText.startsWith('STUDENT:')) {
      const studentId = decodedText.split(':')[1];
      return students.find(s => s.id === studentId) || null;
    }
    return students.find(s => s.nis === decodedText || s.nisn === decodedText) || null;
  };

  const onBalanceScanSuccess = async (decodedText) => {
    await stopBalanceScanner(false);
    const student = resolveStudent(decodedText);
    if (!student) { toast.error(`${studentWord} tidak ditemukan`); return; }
    const emoneyData = await base44.entities.StudentEMoney.filter({ siswa_id: student.id });
    if (!emoneyData?.length) { toast.error('Akun e-money tidak ditemukan'); return; }
    const emoney = emoneyData[0];
    const kelas = classes.find(c => c.id === student.kelas_id);
    setBalanceInfo({ nama: student.nama, nis: student.nis, kelas: kelas?.nama_kelas || '-', saldo: emoney.saldo, status: emoney.status, nomor_kartu: emoney.nomor_kartu });
    toast.success('Data saldo berhasil dimuat');
  };

  const onScanSuccess = async (decodedText) => {
    if (isProcessing) return;
    setIsProcessing(true);
    await stopScanning();
    try {
      const student = resolveStudent(decodedText);
      if (!student) { toast.error(`${studentWord} tidak ditemukan`); setIsProcessing(false); return; }
      const emoneyData = await base44.entities.StudentEMoney.filter({ siswa_id: student.id });
      if (!emoneyData?.length) { toast.error('Akun e-money tidak ditemukan'); setIsProcessing(false); return; }
      const emoney = emoneyData[0];
      if (emoney.status !== 'Aktif') { toast.error('Akun e-money tidak aktif'); setIsProcessing(false); return; }
      if (emoney.saldo < total) {
        toast.error('Saldo tidak mencukupi untuk transaksi ini', {
          duration: 6000,
          description: (
            <div className="mt-1 space-y-0.5 text-xs">
              <div className="flex justify-between gap-4"><span>Saldo:</span><span className="font-semibold">Rp {emoney.saldo.toLocaleString('id-ID')}</span></div>
              <div className="flex justify-between gap-4"><span>Total belanja:</span><span className="font-semibold">Rp {total.toLocaleString('id-ID')}</span></div>
              <div className="flex justify-between gap-4 text-red-600"><span>Kekurangan:</span><span className="font-bold">Rp {(total - emoney.saldo).toLocaleString('id-ID')}</span></div>
            </div>
          ),
        });
        setIsProcessing(false);
        return;
      }
      toast.loading('Memproses pembayaran...', { id: 'cantin-public-pay' });
      const now = new Date();
      const noTrx = `CANTIN-${Date.now()}`;
      await createMutation.mutateAsync({
        nomor_transaksi: noTrx,
        tanggal: formMeta.tanggal,
        metode_pembayaran: 'E-Money',
        siswa_id: student.id,
        nomor_kartu: emoney.nomor_kartu,
        nama_pembeli: student.nama,
        keterangan: `E-Money - ${noTrx}`,
        items: JSON.stringify(cart),
        total,
        pembayaran: total,
        kembalian: 0,
      });
      const newBalance = emoney.saldo - total;
      await updateEMoneyMutation.mutateAsync({ id: emoney.id, data: { saldo: newBalance } });
      await createEMoneyTxMutation.mutateAsync({
        siswa_id: student.id,
        nomor_kartu: emoney.nomor_kartu,
        tanggal: now.toISOString().split('T')[0],
        jam: now.toTimeString().split(' ')[0].substring(0, 5),
        jenis_transaksi: 'Pembelian',
        nominal: total,
        saldo_sebelum: emoney.saldo,
        saldo_sesudah: newBalance,
        keterangan: `Pembelian di kantin - ${noTrx}`,
        operator: 'Kasir',
      });
      toast.dismiss('cantin-public-pay');
      toast.success('Pembayaran E-Money berhasil', {
        duration: 5000,
        description: (
          <div className="mt-1 space-y-0.5 text-xs">
            <div className="flex justify-between gap-4"><span>{studentWord}:</span><span className="font-semibold">{student.nama}</span></div>
            <div className="flex justify-between gap-4"><span>Total bayar:</span><span className="font-semibold">Rp {total.toLocaleString('id-ID')}</span></div>
            <div className="flex justify-between gap-4 text-green-700"><span>Saldo akhir:</span><span className="font-bold">Rp {newBalance.toLocaleString('id-ID')}</span></div>
          </div>
        ),
      });
      resetForm();
      setTimeout(() => setIsProcessing(false), 1000);
    } catch (err) {
      toast.dismiss('cantin-public-pay');
      toast.error('Gagal memproses pembayaran');
      setIsProcessing(false);
    }
  };

  useEffect(() => () => { stopScanning(); stopBalanceScanner(); }, []);

  // Realtime sync — saldo & transaksi e-money selalu fresh antar perangkat
  useEffect(() => {
    const unsub1 = base44.entities.StudentEMoney.subscribe(() => queryClient.invalidateQueries(['studentEMoney']));
    const unsub2 = base44.entities.EMoneyTransaction.subscribe(() => queryClient.invalidateQueries(['eMoneyTransactions']));
    const unsub3 = base44.entities.CantinSale.subscribe(() => queryClient.invalidateQueries(['cantinSales']));
    return () => { unsub1?.(); unsub2?.(); unsub3?.(); };
  }, []);

  const printReceipt = (sale) => {
    try {
      const printWindow = window.open('', '_blank');
      if (!printWindow) { toast.error('Pop-up diblokir oleh browser'); return; }
      const items = JSON.parse(sale.items || '[]');
      printWindow.document.write(`
        <html><head><title>Nota Kantin</title>
        <style>
          body { font-family: monospace; padding: 20px; max-width: 300px; margin: 0 auto; }
          h2 { text-align: center; margin: 0; }
          .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
          .item { display: flex; justify-content: space-between; margin: 5px 0; }
          .total { border-top: 1px dashed #000; padding-top: 10px; margin-top: 10px; font-weight: bold; }
          .footer { text-align: center; margin-top: 20px; font-size: 12px; }
        </style></head><body>
        <div class="header">
          <h2>KANTIN SEKOLAH</h2>
          <p>${sale.tanggal || ''}</p>
          ${sale.nama_pembeli ? `<p>Pembeli: ${sale.nama_pembeli}</p>` : ''}
        </div>
        ${items.map(it => `<div class="item"><span>${it.nama} x${it.qty}</span><span>Rp ${(it.harga * it.qty).toLocaleString('id-ID')}</span></div>`).join('')}
        <div class="total">
          <div class="item"><span>TOTAL:</span><span>Rp ${(sale.total || 0).toLocaleString('id-ID')}</span></div>
          ${sale.pembayaran ? `<div class="item"><span>Bayar:</span><span>Rp ${sale.pembayaran.toLocaleString('id-ID')}</span></div>` : ''}
          ${sale.kembalian ? `<div class="item"><span>Kembali:</span><span>Rp ${sale.kembalian.toLocaleString('id-ID')}</span></div>` : ''}
        </div>
        <div class="footer"><p>Terima kasih!</p>${sale.keterangan?.startsWith('E-Money') ? '<p>Metode: E-Money</p>' : '<p>Metode: Tunai</p>'}</div>
        </body></html>`);
      printWindow.document.close();
      printWindow.print();
    } catch { toast.error('Gagal mencetak nota'); }
  };

  const cancelMutation = useMutation({
    mutationFn: (id) => base44.entities.CantinSale.delete(id),
    onSuccess: () => { queryClient.invalidateQueries(['cantinSalesPublic']); toast.success('Transaksi berhasil dibatalkan'); setShowCancelDialog(false); setCancelId(null); },
  });

  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(s => s.tanggal === today);
  const cashTotal = todaySales.filter(s => !s.keterangan?.startsWith('E-Money')).reduce((s, i) => s + (i.total || 0), 0);
  const emoneyTotal = todaySales.filter(s => s.keterangan?.startsWith('E-Money')).reduce((s, i) => s + (i.total || 0), 0);

  const filteredProducts = products.filter(p =>
    p.nama_produk?.toLowerCase().includes(searchProduct.toLowerCase())
  );

  const columns = [
    { header: 'Pembeli', render: (i) => i.nama_pembeli || '-' },
    { header: 'Total', render: (i) => `Rp ${(i.total || 0).toLocaleString('id-ID')}` },
    { header: 'Metode', render: (i) => i.keterangan?.startsWith('E-Money')
      ? <span className="px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-700">E-Money</span>
      : <span className="px-2 py-0.5 rounded text-xs bg-green-100 text-green-700">Tunai</span>
    },
    { header: 'Item', render: (i) => {
      try { const items = JSON.parse(i.items || '[]'); return items.map(it => `${it.nama} x${it.qty}`).join(', '); } catch { return '-'; }
    }},
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center">
              <ShoppingCart className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Kasir Kantin Sekolah</h1>
              <p className="text-gray-600">{schoolProfile?.nama_sekolah || 'Kantin Sekolah'}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={startBalanceScanner} variant="outline" className="shadow-sm">
              <Wallet className="w-4 h-4 mr-2" />Cek Saldo
            </Button>
            {canCreate && (
              <Button onClick={() => setShowForm(true)} className="bg-orange-600 shadow-sm">
                <Plus className="w-4 h-4 mr-2" />Transaksi Baru
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium flex items-center gap-2"><Banknote className="w-4 h-4" />Tunai Hari Ini</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold text-green-600">Rp {cashTotal.toLocaleString('id-ID')}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium flex items-center gap-2"><Wallet className="w-4 h-4" />E-Money Hari Ini</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold text-blue-600">Rp {emoneyTotal.toLocaleString('id-ID')}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium flex items-center gap-2"><TrendingUp className="w-4 h-4" />Total Hari Ini</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold text-orange-600">Rp {(cashTotal + emoneyTotal).toLocaleString('id-ID')}</p></CardContent>
          </Card>
        </div>

        {/* Today Transactions */}
        <Card>
          <CardHeader><CardTitle>Transaksi Hari Ini</CardTitle></CardHeader>
          <CardContent>
            <DataTable
            data={todaySales}
            columns={columns}
            isLoading={false}
            actions={(item) => (
              <>
                <Button size="icon" variant="ghost" onClick={() => printReceipt(item)} className="h-8 w-8 text-purple-600 hover:text-purple-700 hover:bg-purple-50" title="Cetak Nota">
                  <Printer className="w-4 h-4" />
                </Button>
                {canDelete && (
                  <Button size="icon" variant="ghost" onClick={() => { setCancelId(item.id); setShowCancelDialog(true); }} className="h-8 w-8 text-orange-600 hover:text-orange-700 hover:bg-orange-50" title="Batalkan Transaksi">
                    <XCircle className="w-4 h-4" />
                  </Button>
                )}
              </>
            )}
          />
          </CardContent>
        </Card>

        {/* Transaction Form Dialog */}
        <Dialog open={showForm} onOpenChange={(open) => { if (!open) resetForm(); setShowForm(open); }}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Transaksi Baru</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Produk */}
                <div className="lg:col-span-2 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Tanggal</Label><Input type="date" value={formMeta.tanggal} onChange={e => setFormMeta({ ...formMeta, tanggal: e.target.value })} required /></div>
                    <div><Label>Nama Pembeli</Label><Input value={formMeta.nama_pembeli} onChange={e => setFormMeta({ ...formMeta, nama_pembeli: e.target.value })} placeholder="Opsional" /></div>
                  </div>
                  <div>
                    <Label className="mb-2 block">Pilih Menu</Label>
                    <Input placeholder="Cari menu..." value={searchProduct} onChange={e => setSearchProduct(e.target.value)} className="mb-2" />
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto border rounded-lg p-3 bg-gray-50">
                      {filteredProducts.map(p => (
                        <button key={p.id} type="button" onClick={() => addToCart(p)}
                          className="text-left p-2 rounded-lg bg-white border hover:border-orange-400 hover:bg-orange-50 transition-colors text-xs">
                          <div className="font-medium truncate">{p.nama_produk}</div>
                          <div className="text-orange-600 font-semibold">Rp {(p.harga_jual || 0).toLocaleString('id-ID')}</div>
                          {p.stok !== undefined && <div className="text-gray-400">Stok: {p.stok}</div>}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Keranjang */}
                <div>
                  <Card>
                    <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base"><ShoppingCart className="w-4 h-4" />Keranjang</CardTitle></CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2 max-h-56 overflow-y-auto">
                        {cart.length === 0
                          ? <p className="text-center text-gray-400 py-6 text-sm">Keranjang kosong</p>
                          : cart.map(c => (
                            <div key={c.id} className="flex items-center gap-1 border-b pb-2">
                              <span className="flex-1 text-xs font-medium truncate">{c.nama}</span>
                              <button type="button" onClick={() => updateQty(c.id, -1)} className="w-6 h-6 rounded border flex items-center justify-center text-gray-600 hover:bg-gray-100"><Minus className="w-3 h-3" /></button>
                              <span className="w-6 text-center text-sm">{c.qty}</span>
                              <button type="button" onClick={() => updateQty(c.id, 1)} className="w-6 h-6 rounded border flex items-center justify-center text-gray-600 hover:bg-gray-100"><Plus className="w-3 h-3" /></button>
                              <span className="text-xs w-20 text-right text-orange-600">Rp {(c.harga * c.qty).toLocaleString('id-ID')}</span>
                              <button type="button" onClick={() => removeFromCart(c.id)} className="text-red-400 hover:text-red-600"><Trash2 className="w-3 h-3" /></button>
                            </div>
                          ))
                        }
                      </div>

                      <div className="border-t pt-3">
                        <div className="flex justify-between font-bold text-base mb-3">
                          <span>TOTAL</span>
                          <span className="text-orange-600">Rp {total.toLocaleString('id-ID')}</span>
                        </div>

                        {cart.length > 0 && (
                          <div className="space-y-2">
                            <Label>Metode Pembayaran</Label>
                            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Tunai">Tunai</SelectItem>
                                <SelectItem value="E-Money">E-Money</SelectItem>
                              </SelectContent>
                            </Select>

                            {paymentMethod === 'Tunai' ? (
                              <>
                                <div><Label>Pembayaran (Rp)</Label>
                                  <Input type="number" value={formMeta.pembayaran === 0 ? '' : formMeta.pembayaran} onChange={e => setFormMeta({ ...formMeta, pembayaran: e.target.value === '' ? 0 : parseFloat(e.target.value) || 0 })} placeholder="0" />
                                </div>
                                {formMeta.pembayaran >= total && (
                                  <div className="bg-green-50 px-3 py-2 rounded text-sm text-green-700 font-semibold">
                                    Kembalian: Rp {(formMeta.pembayaran - total).toLocaleString('id-ID')}
                                  </div>
                                )}
                                <div className="flex gap-2 pt-1">
                                  <Button type="button" variant="outline" onClick={resetForm} className="flex-1">Batal</Button>
                                  <Button type="submit" className="flex-1 bg-orange-600" disabled={formMeta.pembayaran < total}>Simpan</Button>
                                </div>
                              </>
                            ) : (
                              <Button type="button" className="w-full bg-blue-600" onClick={startScanning}>
                                <Scan className="w-4 h-4 mr-2" />Scan Kartu E-Money
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* E-Money Scanner */}
        <Dialog open={showScanner} onOpenChange={(open) => { if (!open) stopScanning(); }}>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>{t('Scan Kartu Pelajar Siswa')}</DialogTitle></DialogHeader>
            <div className="w-full">
              <div className="relative">
                <div id="public-cantin-qr-emoney" className="rounded-lg overflow-hidden border-4 border-blue-500" style={{ width: '100%' }} />
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/50 to-transparent p-4">
                  <p className="text-white text-center font-semibold">Arahkan ke QR Code/Barcode pada Kartu Pelajar</p>
                </div>
              </div>
              <Button onClick={stopScanning} variant="outline" size="lg" className="w-full mt-4 border-red-200 text-red-600 hover:bg-red-50">
                <XCircle className="w-5 h-5 mr-2" />Tutup
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <DeleteConfirmDialog open={showCancelDialog} onOpenChange={setShowCancelDialog} onConfirm={() => cancelId && cancelMutation.mutate(cancelId)} title="Batalkan Transaksi" description="Apakah Anda yakin ingin membatalkan transaksi ini?" />

      {/* Balance Scanner */}
        <Dialog open={showCheckBalanceScanner} onOpenChange={(open) => { if (!open) { stopBalanceScanner(); setBalanceInfo(null); } }}>
          <DialogContent className="max-w-4xl">
            <DialogHeader><DialogTitle>Cek Saldo E-Money</DialogTitle></DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="relative">
                  <div id="public-cantin-qr-balance" className="rounded-lg overflow-hidden border-4 border-blue-500" style={{ width: '100%' }} />
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/50 to-transparent p-4">
                    <p className="text-white text-center font-semibold">Arahkan ke QR Code/Barcode pada Kartu Pelajar</p>
                  </div>
                </div>
                <Button onClick={() => stopBalanceScanner()} variant="outline" size="lg" className="w-full mt-4 border-red-200 text-red-600 hover:bg-red-50">
                  <XCircle className="w-5 h-5 mr-2" />Tutup
                </Button>
              </div>
              <div className="flex flex-col justify-center">
                {balanceInfo ? (
                  <div className="space-y-4">
                    <div className="bg-gradient-to-br from-orange-500 to-amber-600 text-white rounded-xl p-6 shadow-lg">
                      <p className="text-sm opacity-90 mb-1">{`Nama ${studentWord}`}</p>
                      <h3 className="text-2xl font-bold mb-4">{balanceInfo.nama}</h3>
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div><p className="text-xs opacity-80">NIS</p><p className="font-semibold">{balanceInfo.nis}</p></div>
                        <div><p className="text-xs opacity-80">Kelas</p><p className="font-semibold">{balanceInfo.kelas}</p></div>
                      </div>
                      <div className="bg-white/20 rounded-lg p-4 backdrop-blur-sm">
                        <p className="text-sm opacity-90 mb-1">Saldo E-Money</p>
                        <p className="text-3xl font-bold">Rp {balanceInfo.saldo.toLocaleString('id-ID')}</p>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <div><p className="text-xs opacity-80">Status</p><p className="font-semibold">{balanceInfo.status}</p></div>
                        <div className="text-right"><p className="text-xs opacity-80">No. Kartu</p><p className="font-mono text-sm">{balanceInfo.nomor_kartu}</p></div>
                      </div>
                    </div>
                    <Button onClick={() => { setBalanceInfo(null); startBalanceScanner(); }} variant="outline" className="w-full">
                      <Scan className="w-4 h-4 mr-2" />Scan Lagi
                    </Button>
                  </div>
                ) : (
                  <div className="text-center space-y-4 p-8">
                    <div className="w-20 h-20 mx-auto bg-orange-100 rounded-full flex items-center justify-center">
                      <Camera className="w-10 h-10 text-orange-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Scan Kartu Pelajar</h4>
                      <p className="text-sm text-gray-600">Arahkan kamera ke QR Code atau Barcode pada kartu pelajar siswa</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}