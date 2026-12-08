import React from 'react';
import SupervisiDashboardView from '@/components/supervisi/SupervisiDashboardView';

export default function SupervisiDashboard() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Dashboard Supervisi & Observasi Guru</h1>
        <p className="text-sm text-gray-600">Ringkasan hasil supervisi dan observasi sejawat TP 2026/2027</p>
      </div>
      <SupervisiDashboardView />
    </div>
  );
}