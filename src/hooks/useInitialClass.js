import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

/**
 * Menentukan kelas awal (tingkat pertama) berdasarkan jenjang sekolah.
 * Mapping: SD/MI → I, SMP/MTs → VII, SMA/SMK/MA → X
 */
const JENJANG_TO_TINGKAT_AWAL = {
  'SD': 'I',
  'MI': 'I',
  'SMP': 'VII',
  'MTs': 'VII',
  'SMA': 'X',
  'SMK': 'X',
  'MA': 'X',
};

export default function useInitialClass() {
  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const jenjang = schoolProfile?.jenjang || 'SMP';
  const tingkatAwal = JENJANG_TO_TINGKAT_AWAL[jenjang] || 'VII';
  const initialClasses = classes.filter(c => c.tingkat === tingkatAwal);
  const initialClass = initialClasses[0];
  const initialClassId = initialClass?.id || '';

  return { initialClassId, tingkatAwal, initialClass, initialClasses, classes, schoolProfile };
}