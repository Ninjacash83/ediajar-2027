import React from 'react';
import ResultsTabs from '@/components/supervisi/ResultsTabs';

export default function SupervisiLaporan() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Laporan Supervisi & Observasi</h1>
        <p className="text-sm text-gray-600">Lihat, cetak, atau simpan sebagai PDF mengikuti format dokumen sumber</p>
      </div>
      <ResultsTabs mode="report" />
    </div>
  );
}