import React from 'react';
import InstrumentSettingsView from '@/components/supervisi/InstrumentSettingsView';

export default function SupervisiPengaturan() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Pengaturan Instrumen</h1>
        <p className="text-sm text-gray-600">Struktur instrumen yang berlaku</p>
      </div>
      <InstrumentSettingsView />
    </div>
  );
}