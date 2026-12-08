import React from 'react';
import { STATUS_LABEL, STATUS_COLOR, PREDICATE_COLOR } from '@/lib/supervisi/instruments';

export function StatusBadge({ status }) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLOR[status] || STATUS_COLOR.DRAFT}`}>
      {STATUS_LABEL[status] || status}
    </span>
  );
}

export function PredicateBadge({ predicate }) {
  if (!predicate) return null;
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${PREDICATE_COLOR[predicate] || 'bg-gray-100 text-gray-700'}`}>
      {predicate}
    </span>
  );
}