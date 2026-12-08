import { useState, useMemo } from 'react';

/**
 * Hook untuk filter kelas berdasarkan wilayah dan paket (khusus PKBM).
 * Mengembalikan state filter dan fungsi filterClasses yang memfilter array kelas.
 * Untuk sekolah non-PKBM, filter tidak berpengaruh (mengembalikan classes apa adanya).
 */
export default function usePKBMClassFilter() {
  const [filterWilayah, setFilterWilayah] = useState('all');
  const [filterPaket, setFilterPaket] = useState('');

  /**
   * Filter daftar kelas berdasarkan wilayah dan paket.
   * @param {Array} classes - array kelas dari entity Class
   * @returns {Array} kelas yang sudah difilter
   */
  const filterClasses = useMemo(() => {
    return (classes) => {
      if (!classes) return [];
      return classes.filter(c => {
        if (filterWilayah && filterWilayah !== 'all' && c.region_id !== filterWilayah) return false;
        if (filterPaket && c.paket !== filterPaket && c.tingkat !== filterPaket) return false;
        return true;
      });
    };
  }, [filterWilayah, filterPaket]);

  return {
    filterWilayah,
    setFilterWilayah,
    filterPaket,
    setFilterPaket,
    filterClasses,
  };
}