import React from 'react';
import FollowUpBoard from '@/components/supervisi/FollowUpBoard';

export default function SupervisiTindakLanjut() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Tindak Lanjut</h1>
        <p className="text-sm text-gray-600">Pantau kesepakatan tindak lanjut, bukti, dan progresnya</p>
      </div>
      <FollowUpBoard />
    </div>
  );
}