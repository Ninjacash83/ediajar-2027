import React from 'react';
import { Progress } from '@/components/ui/progress';
import { Loader2 } from 'lucide-react';

/**
 * Progress bar overlay untuk proses batch (kenaikan kelas / kelulusan).
 * Menampilkan: judul, nama siswa yang sedang diproses, progress bar,
 * counter (x / total), dan pesan status.
 */
export default function ProcessProgressOverlay({ open, title, current, total, currentLabel, statusLabel }) {
  if (!open) return null;
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center">
            <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">{title}</h3>
            <p className="text-sm text-gray-500 mt-1">{statusLabel || 'Memproses data...'} harap tunggu</p>
          </div>

          {/* Progress bar */}
          <div className="w-full">
            <Progress value={pct} className="h-3" />
            <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
              <span className="truncate max-w-[60%]">{currentLabel || ''}</span>
              <span className="font-semibold text-blue-600">{current} / {total}</span>
            </div>
          </div>

          <p className="text-xs text-gray-400">{pct}% selesai</p>
        </div>
      </div>
    </div>
  );
}