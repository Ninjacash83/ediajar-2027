import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

/**
 * Paket filter component for PKBM school type.
 * Automatically hidden for non-PKBM schools.
 * Shows dropdown of active paket (Paket A, B, C) from school profile.
 */
export default function PaketFilter({ value, onChange, label = 'Filter Paket', className = '' }) {
  const { data: profile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const isPKBM = profile?.jenis_sekolah === 'PKBM';
  if (!isPKBM) return null;

  let paketList = [];
  try {
    paketList = JSON.parse(profile?.paket_aktif || '[]');
  } catch {
    paketList = [];
  }
  if (paketList.length === 0) paketList = ['Paket A', 'Paket B', 'Paket C'];

  return (
    <div className={className}>
      <Label className="text-sm font-medium mb-1 block">{label}</Label>
      <Select value={value || 'all'} onValueChange={(v) => onChange(v === 'all' ? '' : v)}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Semua Paket" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua Paket</SelectItem>
          {paketList.map(paket => (
            <SelectItem key={paket} value={paket}>{paket}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}