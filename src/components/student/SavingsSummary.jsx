import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Wallet, ChevronRight, X, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const formatCurrency = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0);

function SavingsDetailModal({ tx, onClose }) {
  const isSetor = tx.jenis_transaksi === 'Setor';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="bg-[#1f2c34] rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className={`px-5 py-4 flex items-center justify-between ${isSetor ? 'bg-blue-700' : 'bg-rose-700'}`}>
          <div className="flex items-center gap-3">
            {isSetor ? <ArrowDownCircle className="w-5 h-5 text-white" /> : <ArrowUpCircle className="w-5 h-5 text-white" />}
            <p className="text-white font-bold text-base">{isSetor ? 'Setor Tabungan' : 'Tarik Tabungan'}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <div className="bg-[#2a3942] rounded-xl px-4 py-3">
            <p className="text-[#8696a0] text-xs">Tanggal</p>
            <p className="text-white text-sm font-semibold">{tx.tanggal}</p>
          </div>
          {tx.keterangan && (
            <div className="bg-[#2a3942] rounded-xl px-4 py-3">
              <p className="text-[#8696a0] text-xs">Keterangan</p>
              <p className="text-white text-sm">{tx.keterangan}</p>
            </div>
          )}
          {tx.petugas && (
            <div className="bg-[#2a3942] rounded-xl px-4 py-3">
              <p className="text-[#8696a0] text-xs">Petugas</p>
              <p className="text-white text-sm">{tx.petugas}</p>
            </div>
          )}
          <div className={`rounded-xl px-4 py-4 text-center ${isSetor ? 'bg-blue-900/40 border border-blue-700/40' : 'bg-rose-900/40 border border-rose-700/40'}`}>
            <p className="text-[#8696a0] text-xs mb-1">{isSetor ? 'Jumlah Setor' : 'Jumlah Tarik'}</p>
            <p className={`text-2xl font-bold ${isSetor ? 'text-blue-400' : 'text-rose-400'}`}>{formatCurrency(tx.nominal)}</p>
          </div>
          {tx.saldo !== undefined && tx.saldo !== null && (
            <div className="bg-emerald-900/40 border border-emerald-700/40 rounded-xl px-4 py-3 text-center">
              <p className="text-[#8696a0] text-xs mb-1">Saldo Setelah Transaksi</p>
              <p className="text-emerald-400 text-lg font-bold">{formatCurrency(tx.saldo)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SavingsSummary({ siswaId }) {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(null);
  const { studentWord } = useSchoolTerminology();

  const { data: txList = [], isLoading } = useQuery({
    queryKey: ['studentSavings', siswaId],
    queryFn: () => base44.entities.StudentSavings.filter({ siswa_id: siswaId }, '-tanggal', 50),
    enabled: !!siswaId,
  });

  // Get latest saldo
  const latestSaldo = txList.length > 0 ? txList[0].saldo : null;
  const displayedTx = expanded ? txList : txList.slice(0, 5);

  return (
    <>
      {selected && <SavingsDetailModal tx={selected} onClose={() => setSelected(null)} />}

      <div className="mx-4 mt-4 bg-[#1f2c34] rounded-2xl shadow-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[#2a3942] flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-white font-semibold text-sm">Tabungan {studentWord}</p>
            <p className="text-[#8696a0] text-xs">{txList.length} transaksi tercatat</p>
          </div>
          {latestSaldo !== null && (
            <div className="text-right">
              <p className="text-[#8696a0] text-xs">Saldo</p>
              <p className="text-emerald-400 text-sm font-bold">{formatCurrency(latestSaldo)}</p>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="px-4 py-5 text-center text-[#8696a0] text-sm">Memuat data...</div>
        ) : txList.length === 0 ? (
          <div className="px-4 py-5 text-center text-[#8696a0] text-sm">Belum ada data tabungan</div>
        ) : (
          <>
            {displayedTx.map((tx, idx) => {
              const isSetor = tx.jenis_transaksi === 'Setor';
              return (
                <button
                  key={tx.id}
                  onClick={() => setSelected(tx)}
                  className={`w-full px-4 py-3.5 flex items-center gap-3 hover:bg-[#2a3942] transition-colors text-left ${idx < displayedTx.length - 1 ? 'border-b border-[#2a3942]' : ''}`}
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${isSetor ? 'bg-blue-900/60' : 'bg-rose-900/60'}`}>
                    {isSetor
                      ? <ArrowDownCircle className="w-4 h-4 text-blue-400" />
                      : <ArrowUpCircle className="w-4 h-4 text-rose-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium">{tx.jenis_transaksi}</p>
                    <p className="text-[#8696a0] text-xs mt-0.5">{tx.tanggal}{tx.keterangan ? ` · ${tx.keterangan}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <p className={`text-sm font-semibold ${isSetor ? 'text-blue-400' : 'text-rose-400'}`}>
                      {isSetor ? '+' : '-'}{formatCurrency(tx.nominal)}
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
    </>
  );
}