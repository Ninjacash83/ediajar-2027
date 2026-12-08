import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function useSchoolJenjang() {
  const { data } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });
  // Normalize madrasah jenjang to equivalent umum level
  const raw = data?.jenjang || 'SMP';
  if (raw === 'SMA' || raw === 'SMK' || raw === 'MA' || raw === 'Paket C') return 'SMA';
  if (raw === 'SMP' || raw === 'MTs' || raw === 'Paket B') return 'SMP';
  if (raw === 'SD' || raw === 'MI' || raw === 'Paket A') return 'SD';
  return raw;
}