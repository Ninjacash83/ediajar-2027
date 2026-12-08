import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

/**
 * Region (wilayah) filter component for PKBM schools with enable_wilayah enabled.
 * Automatically hidden for non-PKBM schools or when wilayah is not enabled.
 * Shows dropdown of all regions from the Region entity.
 */
export default function RegionFilter({ value, onChange, label = 'Filter Wilayah', className = '' }) {
  const { isPKBM, enableWilayah } = useSchoolTerminology();

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: () => base44.entities.Region.list(),
    enabled: isPKBM && enableWilayah,
  });

  if (!isPKBM || !enableWilayah) return null;

  return (
    <div className={className}>
      <Label className="text-sm font-medium mb-1 block">{label}</Label>
      <Select value={value || 'all'} onValueChange={(v) => onChange(v === 'all' ? 'all' : v)}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Semua Wilayah" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua Wilayah</SelectItem>
          {regions.map((r) => (
            <SelectItem key={r.id} value={r.id}>{r.nama_wilayah}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}