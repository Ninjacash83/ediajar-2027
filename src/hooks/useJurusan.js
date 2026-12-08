import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

/**
 * Hook untuk mengecek apakah fitur jurusan aktif.
 * Fitur jurusan aktif jika:
 * 1. Jenjang sekolah adalah SMA, SMK, atau MA
 * 2. Pengaturan gunakan_jurusan diaktifkan di profil sekolah
 */
export default function useJurusan() {
  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const jenjang = schoolProfile?.jenjang || '';
  const isHighSchool = ['SMA', 'SMK', 'MA'].includes(jenjang);
  const jurusanEnabled = isHighSchool && schoolProfile?.gunakan_jurusan === true;

  return { jurusanEnabled, isHighSchool, schoolProfile };
}