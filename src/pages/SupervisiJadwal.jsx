import React from 'react';
import SchedulePanel from '@/components/supervisi/SchedulePanel';

export default function SupervisiJadwal() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Jadwal Supervisi & Observasi</h1>
        <p className="text-sm text-gray-600">Atur jadwal, lalu tekan Mulai pada hari pelaksanaan</p>
      </div>
      <SchedulePanel />
    </div>
  );
}