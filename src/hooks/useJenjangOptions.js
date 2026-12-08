import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

/**
 * Mengembalikan opsi jenjang pendidikan berdasarkan jenis_sekolah dari profil sekolah.
 * Madrasah → MI, MTs, MA | Umum → SD, SMP, SMA, SMK | PKBM → Paket A, Paket B, Paket C
 */
export default function useJenjangOptions() {
  const { data: school } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const isMadrasah = school?.jenis_sekolah === 'Madrasah';
  const isPKBM = school?.jenis_sekolah === 'PKBM';

  const jenjangOptions = isMadrasah
    ? [
        { value: 'MI', label: 'MI (Madrasah Ibtidaiyah)' },
        { value: 'MTs', label: 'MTs (Madrasah Tsanawiyah)' },
        { value: 'MA', label: 'MA (Madrasah Aliyah)' },
      ]
    : isPKBM
    ? [
        { value: 'Paket A', label: 'Paket A (Setara SD)' },
        { value: 'Paket B', label: 'Paket B (Setara SMP)' },
        { value: 'Paket C', label: 'Paket C (Setara SMA)' },
      ]
    : [
        { value: 'SD', label: 'SD' },
        { value: 'SMP', label: 'SMP' },
        { value: 'SMA', label: 'SMA' },
        { value: 'SMK', label: 'SMK' },
      ];

  const defaultJenjang = isMadrasah ? 'MTs' : isPKBM ? 'Paket C' : 'SMP';

  return { jenjangOptions, defaultJenjang, isMadrasah, isPKBM };
}