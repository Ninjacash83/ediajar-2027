import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export function useAcademicYears() {
  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const result = await base44.entities.SchoolProfile.list();
      return result[0] || null;
    },
  });

  const activeYear = schoolProfile?.tahun_ajaran || '2024/2025';
  
  // Parse the active year to get start and end year
  const [startYear, endYear] = activeYear.split('/').map(y => parseInt(y));
  
  // Generate 3 years: previous, current, next
  const previousYear = `${startYear - 1}/${endYear - 1}`;
  const currentYear = activeYear;
  const nextYear = `${startYear + 1}/${endYear + 1}`;
  
  return {
    academicYears: [previousYear, currentYear, nextYear],
    activeYear: currentYear,
    isLoading: !schoolProfile
  };
}