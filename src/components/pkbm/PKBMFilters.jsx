import React from 'react';
import RegionFilter from '@/components/pkbm/RegionFilter';
import PaketFilter from '@/components/pkbm/PaketFilter';

/**
 * Gabungan filter Wilayah + Paket untuk PKBM.
 * Otomatis tersembunyi untuk sekolah non-PKBM (masing-masing komponen menangani visibilitasnya sendiri).
 */
export default function PKBMFilters({ filterWilayah, setFilterWilayah, filterPaket, setFilterPaket, className = '' }) {
  return (
    <>
      <RegionFilter value={filterWilayah} onChange={setFilterWilayah} label="Wilayah" className={className} />
      <PaketFilter value={filterPaket} onChange={setFilterPaket} label="Paket" className={className} />
    </>
  );
}