import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { CreditCard, ChevronRight, X, ArrowDownCircle, ArrowUpCircle, ShoppingCart, Wallet, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const formatCurrency = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0);

function TxDetailModal({ tx, onClose }) {
  const isPemasukan = tx.jenis_transaksi === 'Top Up' || tx.jenis_transaksi === 'Refund';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="bg-[#1f2c34] rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className={`px-5 py-4 flex items-center justify-between ${isPemasukan ? 'bg-emerald-700' : 'bg-orange-700'}`}>
          <div className="flex items-center gap-3">
            {isPemasukan ? <ArrowDownCircle className="w-5 h-5 text-white" /> : <ArrowUpCircle className="w-5 h-5 text-white" />}
            <p className="text-white font-bold text-base">{isPemasukan ? 'Top Up Saldo' : 'Pembelian'}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <div className="bg-[#2a3942] rounded-xl px-4 py-3">
            <p className="text-[#8696a0] text-xs">Tanggal & Waktu</p>
            <p className="text-white text-sm font-semibold">{tx.tanggal}{tx.jam ? ` · ${tx.jam}` : ''}</p>
          </div>
          {tx.keterangan && (
            <div className="bg-[#2a3942] rounded-xl px-4 py-3">
              <p className="text-[#8696a0] text-xs">Keterangan</p>
              <p className="text-white text-sm">{tx.keterangan}</p>
            </div>
          )}
          {tx.operator && (
            <div className="bg-[#2a3942] rounded-xl px-4 py-3">
              <p className="text-[#8696a0] text-xs">Operator</p>
              <p className="text-white text-sm">{tx.operator}</p>
            </div>
          )}
          <div className={`rounded-xl px-4 py-4 text-center ${isPemasukan ? 'bg-emerald-900/40 border border-emerald-700/40' : 'bg-orange-900/40 border border-orange-700/40'}`}>
            <p className="text-[#8696a0] text-xs mb-1">{isPemasukan ? 'Jumlah Top Up' : 'Jumlah Pembelian'}</p>
            <p className={`text-2xl font-bold ${isPemasukan ? 'text-emerald-400' : 'text-orange-400'}`}>{formatCurrency(tx.nominal)}</p>
          </div>
          {tx.saldo_sesudah !== undefined && tx.saldo_sesudah !== null && (
            <div className="bg-emerald-900/40 border border-emerald-700/40 rounded-xl px-4 py-3 text-center">
              <p className="text-[#8696a0] text-xs mb-1">Saldo Setelah Transaksi</p>
              <p className="text-emerald-400 text-lg font-bold">{formatCurrency(tx.saldo_sesudah)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EMoneySummary({ siswaId }) {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const queryClient = useQueryClient();

  const { data: accounts = [], isLoadingAccounts } = useQuery({
    queryKey: ['studentEMoney', siswaId],
    queryFn: () => base44.entities.StudentEMoney.filter({ siswa_id: siswaId }),
    enabled: !!siswaId,
  });

  // Pilih akun dengan tipe_pemilik Siswa agar tidak salah ambil akun duplikat (mis. akun guru)
  const account = accounts.find(a => a.tipe_pemilik === 'Siswa' || !a.tipe_pemilik) || accounts[0];

  const { data: txList = [], isLoadingTx } = useQuery({
    queryKey: ['eMoneyTransactions', siswaId],
    queryFn: () => base44.entities.EMoneyTransaction.filter({ siswa_id: siswaId }, '-created_date', 50),
    enabled: !!siswaId,
  });

  const saldo = account?.saldo || 0;
  const status = account?.status || '-';
  const nomorKartu = account?.nomor_kartu || '-';
  const displayedTx = expanded ? txList : txList.slice(0, 5);

  // Realtime sync — saldo & riwayat transaksi selalu fresh antar perangkat
  useEffect(() => {
    const unsub1 = base44.entities.StudentEMoney.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['studentEMoney', siswaId] });
    });
    const unsub2 = base44.entities.EMoneyTransaction.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['eMoneyTransactions', siswaId] });
    });
    return () => { unsub1?.(); unsub2?.(); };
  }, [siswaId]);

  const handleClearHistory = async () => {
    setClearing(true);
    try {
      // Hapus hanya riwayat transaksi — saldo disimpan terpisah di StudentEMoney, tidak ikut terhapus
      await base44.entities.EMoneyTransaction.deleteMany({ siswa_id: siswaId });
      await queryClient.invalidateQueries({ queryKey: ['eMoneyTransactions', siswaId] });
      await queryClient.invalidateQueries({ queryKey: ['studentEMoney', siswaId] });
      toast.success('Riwayat transaksi berhasil dibersihkan. Saldo tetap aman.');
      setConfirmClear(false);
    } catch (err) {
      toast.error('Gagal membersihkan riwayat: ' + (err.message || 'Terjadi kesalahan'));
    } finally {
      setClearing(false);
    }
  };

  return (
    <>
      {selected && <TxDetailModal tx={selected} onClose={() => setSelected(null)} />}

      {/* Confirm Clear Modal */}
      {confirmClear && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4" onClick={() => !clearing && setConfirmClear(false)}>
          <div className="bg-[#1f2c34] rounded-2xl w-full max-w-xs shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-5 text-center">
              <div className="w-14 h-14 rounded-full bg-red-900/50 flex items-center justify-center mx-auto mb-3">
                <Trash2 className="w-7 h-7 text-red-400" />
              </div>
              <p className="text-white font-bold text-base mb-1">Bersihkan Riwayat?</p>
              <p className="text-[#8696a0] text-sm mb-5">Semua riwayat transaksi e-money akan dihapus permanen. Saldo tidak terpengaruh.</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfirmClear(false)}
                  disabled={clearing}
                  className="flex-1 py-2.5 rounded-xl bg-[#2a3942] text-white text-sm font-semibold hover:bg-[#374249] transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={handleClearHistory}
                  disabled={clearing}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  {clearing ? 'Memproses...' : 'Bersihkan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mx-4 mt-4 space-y-4">
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 rounded-2xl shadow-lg overflow-hidden p-5 text-white">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white/80 text-xs">Saldo E-Money</p>
                <p className="text-white/60 text-[10px] font-mono">No. Kartu: {nomorKartu}</p>
              </div>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full font-semibold ${status === 'Aktif' ? 'bg-green-400/30 text-green-100' : 'bg-red-400/30 text-red-100'}`}>
              {status}
            </span>
          </div>
          <p className="text-3xl font-bold mt-3">{formatCurrency(saldo)}</p>
          <p className="text-white/60 text-xs mt-1">Gunakan untuk pembelian di koperasi & kantin</p>
        </div>

        {/* Transaction History */}
        <div className="bg-[#1f2c34] rounded-2xl shadow-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#2a3942] flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center flex-shrink-0">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-white font-semibold text-sm">Riwayat Transaksi</p>
              <p className="text-[#8696a0] text-xs">{txList.length} transaksi tercatat</p>
            </div>
            {txList.length > 0 && (
              <button
                onClick={() => setConfirmClear(true)}
                disabled={clearing}
                title="Bersihkan riwayat transaksi"
                className="w-9 h-9 rounded-full bg-red-900/40 hover:bg-red-800/50 flex items-center justify-center text-red-400 hover:text-red-300 transition-colors flex-shrink-0 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {isLoadingAccounts || isLoadingTx ? (
            <div className="px-4 py-5 text-center text-[#8696a0] text-sm">Memuat data...</div>
          ) : txList.length === 0 ? (
            <div className="px-4 py-5 text-center text-[#8696a0] text-sm">Belum ada transaksi e-money</div>
          ) : (
            <>
              {displayedTx.map((tx, idx) => {
                const isPemasukan = tx.jenis_transaksi === 'Top Up' || tx.jenis_transaksi === 'Refund';
                return (
                  <button
                    key={tx.id}
                    onClick={() => setSelected(tx)}
                    className={`w-full px-4 py-3.5 flex items-center gap-3 hover:bg-[#2a3942] transition-colors text-left ${idx < displayedTx.length - 1 ? 'border-b border-[#2a3942]' : ''}`}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${isPemasukan ? 'bg-emerald-900/60' : 'bg-orange-900/60'}`}>
                      {isPemasukan
                        ? <ArrowDownCircle className="w-4 h-4 text-emerald-400" />
                        : <ShoppingCart className="w-4 h-4 text-orange-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium">{isPemasukan ? tx.jenis_transaksi : 'Pembelian'}</p>
                      <p className="text-[#8696a0] text-xs mt-0.5 truncate">{tx.tanggal}{tx.jam ? ` · ${tx.jam}` : ''}{tx.keterangan ? ` · ${tx.keterangan}` : ''}</p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <p className={`text-sm font-semibold ${isPemasukan ? 'text-emerald-400' : 'text-orange-400'}`}>
                        {isPemasukan ? '+' : '-'}{formatCurrency(tx.nominal)}
                      </p>
                      <ChevronRight className="w-4 h-4 text-[#8696a0]" />
                    </div>
                  </button>
                );
              })}
              {txList.length > 5 && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="w-full py-3 text-center text-[#8696a0] hover:text-white text-xs transition-colors hover:bg-[#2a3942]"
                >
                  {expanded ? 'Sembunyikan' : `Lihat semua (${txList.length} transaksi)`}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}