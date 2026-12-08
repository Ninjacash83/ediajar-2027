import React from 'react';
import ResultsTabs from '@/components/supervisi/ResultsTabs';

export default function SupervisiHasil() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Hasil Supervisi & Observasi</h1>
        <p className="text-sm text-gray-600">Data yang sudah diajukan. Kepala sekolah/admin dapat me-review dan melanjutkan alur kerja.</p>
      </div>
      <ResultsTabs mode="results" />
    </div>
  );
}