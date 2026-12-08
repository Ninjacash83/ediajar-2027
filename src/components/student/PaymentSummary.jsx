import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { CreditCard, ChevronRight, X, Receipt, Calendar, Tag, Hash, Building2, Landmark, Phone, User, Info } from 'lucide-react';

const formatCurrency = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0);

const getTotalDibayar = (p) => (p.nominal || 0) + (p.cicilan || []).reduce((s, c) => s + (c.nominal || 0), 0);
const getLunasStatus = (p) => {
  if (!p.jumlah_tagihan) return null;
  return getTotalDibayar(p) >= p.jumlah_tagihan ? 'lunas' : 'belum';
};

function PaymentDetailModal({ payment, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="bg-[#1f2c34] rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-emerald-700 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Receipt className="w-5 h-5 text-white" />
            <p className="text-white font-bold text-base">Kwitansi Pembayaran</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Receipt Body */}
        <div className="p-5 space-y-3">
          {payment.nomor_kwitansi && (
            <div className="bg-[#2a3942] rounded-xl px-4 py-3 flex items-center gap-3">
              <Hash className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <div>
                <p className="text-[#8696a0] text-xs">Nomor Kwitansi</p>
                <p className="text-white text-sm font-bold font-mono">{payment.nomor_kwitansi}</p>
              </div>
            </div>
          )}

          <div className="bg-[#2a3942] rounded-xl px-4 py-3 flex items-center gap-3">
            <Tag className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <div>
              <p className="text-[#8696a0] text-xs">Jenis Pembayaran</p>
              <p className="text-white text-sm font-semibold">{payment.jenis_pembayaran}</p>
            </div>
          </div>

          {payment.keterangan && (
            <div className="bg-[#2a3942] rounded-xl px-4 py-3">
              <p className="text-[#8696a0] text-xs">Keterangan</p>
              <p className="text-white text-sm">{payment.keterangan}</p>
            </div>
          )}

          {payment.bulan && (
            <div className="bg-[#2a3942] rounded-xl px-4 py-3 flex items-center gap-3">
              <Calendar className="w-4 h-4 text-purple-400 flex-shrink-0" />
              <div>
                <p className="text-[#8696a0] text-xs">Periode</p>
                <p className="text-white text-sm font-semibold">{payment.bulan} {payment.tahun || ''}</p>
              </div>
            </div>
          )}

          <div className="bg-[#2a3942] rounded-xl px-4 py-3 flex items-center gap-3">
            <Calendar className="w-4 h-4 text-orange-400 flex-shrink-0" />
            <div>
              <p className="text-[#8696a0] text-xs">Tanggal Pembayaran</p>
              <p className="text-white text-sm font-semibold">{payment.tanggal_pembayaran}</p>
            </div>
          </div>

          {/* Cicilan */}
          {(payment.cicilan || []).length > 0 && (
            <div className="bg-[#2a3942] rounded-xl px-4 py-3 space-y-1">
              <p className="text-[#8696a0] text-xs mb-2">Rincian Pembayaran</p>
              <div className="flex justify-between text-xs">
                <span className="text-white/70">Pembayaran ke-1</span>
                <span className="text-white">{formatCurrency(payment.nominal)}</span>
              </div>
              {(payment.cicilan || []).map((c, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <span className="text-white/70">Pembayaran ke-{i+2}</span>
                  <span className="text-white">{formatCurrency(c.nominal)}</span>
                </div>
              ))}
            </div>
          )}

          {/* Nominal */}
          <div className="bg-emerald-900/40 border border-emerald-700/40 rounded-xl px-4 py-4 text-center">
            <p className="text-[#8696a0] text-xs mb-1">Total Dibayar</p>
            <p className="text-emerald-400 text-2xl font-bold">{formatCurrency(getTotalDibayar(payment))}</p>
            {payment.jumlah_tagihan && (
              <p className="text-[#8696a0] text-xs mt-1">dari tagihan {formatCurrency(payment.jumlah_tagihan)}</p>
            )}
          </div>

          {getLunasStatus(payment) && (
            <div className={`rounded-xl px-4 py-3 text-center font-bold text-sm ${getLunasStatus(payment) === 'lunas' ? 'bg-green-900/40 border border-green-700/40 text-green-400' : 'bg-red-900/40 border border-red-700/40 text-red-400'}`}>
              {getLunasStatus(payment) === 'lunas' ? '✓ LUNAS' : '⚠ BELUM LUNAS'}
            </div>
          )}

          <p className="text-center text-[#8696a0] text-xs pt-1">✓ Pembayaran telah diterima</p>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSummary({ siswaId }) {
  const [expanded, setExpanded] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showBankInfo, setShowBankInfo] = useState(false);

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['studentPayments', siswaId],
    queryFn: () => base44.entities.Payment.filter({ siswa_id: siswaId }, '-tanggal_pembayaran', 50),
    enabled: !!siswaId,
  });

  const { data: appSettings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => { const r = await base44.entities.AppSettings.list(); return r[0] || null; }
  });

  const bankInfo = appSettings?.payment_bank_info
    ? (typeof appSettings.payment_bank_info === 'string' ? JSON.parse(appSettings.payment_bank_info) : appSettings.payment_bank_info)
    : null;

  const hasBankInfo = bankInfo && (bankInfo.nama_bank || bankInfo.nomor_rekening || bankInfo.nama_rekening || bankInfo.no_hp);

  const displayedPayments = expanded ? payments : payments.slice(0, 5);

  return (
    <>
      {selectedPayment && (
        <PaymentDetailModal payment={selectedPayment} onClose={() => setSelectedPayment(null)} />
      )}

      <div className="mx-4 mt-4 bg-[#1f2c34] rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#2a3942] flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0">
            <CreditCard className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-white font-semibold text-sm">Status Pembayaran</p>
            <p className="text-[#8696a0] text-xs">{payments.length} transaksi tercatat</p>
          </div>
          {hasBankInfo && (
            <button
              onClick={() => setShowBankInfo(!showBankInfo)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${showBankInfo ? 'bg-emerald-600 text-white' : 'bg-[#2a3942] text-[#8696a0] hover:text-white hover:bg-[#344955]'}`}
            >
              <Info className="w-3.5 h-3.5" />
              Info
            </button>
          )}
        </div>

        {/* Collapsible Bank Info */}
        {showBankInfo && hasBankInfo && (
          <div className="px-4 py-4 bg-gradient-to-r from-emerald-900/40 to-teal-900/40 border-b border-emerald-700/30">
            <div className="flex items-center gap-2 mb-3">
              <Building2 className="w-4 h-4 text-emerald-400" />
              <p className="text-emerald-400 font-semibold text-sm">Info Pembayaran Online</p>
            </div>
            <div className="space-y-2">
              {bankInfo.nama_bank && (
                <div className="flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-[#8696a0] flex-shrink-0" />
                  <p className="text-white text-sm">{bankInfo.nama_bank}</p>
                </div>
              )}
              {bankInfo.nomor_rekening && (
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#8696a0] flex-shrink-0" />
                  <p className="text-white text-sm font-mono">{bankInfo.nomor_rekening}</p>
                </div>
              )}
              {bankInfo.nama_rekening && (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#8696a0] flex-shrink-0" />
                  <p className="text-white text-sm">a.n. {bankInfo.nama_rekening}</p>
                </div>
              )}
              {bankInfo.no_hp && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#8696a0] flex-shrink-0" />
                  <p className="text-white text-sm">{bankInfo.no_hp}</p>
                </div>
              )}
            </div>
            {bankInfo.no_hp && (
              <p className="text-[#8696a0] text-xs mt-3 italic">
                Silakan konfirmasi pembayaran melalui WhatsApp ke nomor di atas
              </p>
            )}
          </div>
        )}

        {isLoading ? (
          <div className="px-4 py-5 text-center text-[#8696a0] text-sm">Memuat data...</div>
        ) : payments.length === 0 ? (
          <div className="px-4 py-5 text-center text-[#8696a0] text-sm">Belum ada data pembayaran</div>
        ) : (
          <>
            {displayedPayments.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => setSelectedPayment(p)}
                className={`w-full px-4 py-3.5 flex items-center gap-3 hover:bg-[#2a3942] transition-colors text-left ${idx < displayedPayments.length - 1 ? 'border-b border-[#2a3942]' : ''}`}
              >
                <div className="w-9 h-9 rounded-full bg-emerald-900/60 flex items-center justify-center flex-shrink-0">
                  <Receipt className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">
                    {p.jenis_pembayaran}{p.bulan ? ` – ${p.bulan}` : ''}
                  </p>
                  <p className="text-[#8696a0] text-xs mt-0.5">{p.tanggal_pembayaran}{p.nomor_kwitansi ? ` · No. ${p.nomor_kwitansi}` : ''}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <div className="text-right">
                    <p className="text-emerald-400 text-sm font-semibold">{formatCurrency(getTotalDibayar(p))}</p>
                    {getLunasStatus(p) && (
                      <span className={`text-xs font-bold ${getLunasStatus(p) === 'lunas' ? 'text-green-400' : 'text-red-400'}`}>
                        {getLunasStatus(p) === 'lunas' ? '✓ Lunas' : '⚠ Belum'}
                      </span>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#8696a0]" />
                </div>
              </button>
            ))}

            {payments.length > 5 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="w-full py-3 text-center text-[#8696a0] hover:text-white text-xs transition-colors hover:bg-[#2a3942]"
              >
                {expanded ? 'Sembunyikan' : `Lihat semua (${payments.length} transaksi)`}
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}