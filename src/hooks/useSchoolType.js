import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

/**
 * Returns school type info including PKBM support.
 * PKBM: Guru→Tutor, Siswa→Warga Belajar, Kelas→Kelompok Belajar, Kepala Sekolah→Kepala PKBM
 */
export default function useSchoolType() {
  const { data } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const isMadrasah = data?.jenis_sekolah === 'Madrasah';
  const isPKBM = data?.jenis_sekolah === 'PKBM';
  const isSMK = data?.jenjang === 'SMK';

  return {
    isMadrasah,
    isPKBM,
    isSMK,
    schoolWord: isPKBM ? 'PKBM' : isMadrasah ? 'Madrasah' : 'Sekolah',
    headWord: isPKBM ? 'Kepala PKBM' : isMadrasah ? 'Kepala Madrasah' : 'Kepala Sekolah',
    teacherWord: isPKBM ? 'Tutor' : 'Guru',
    studentWord: isPKBM ? 'Warga Belajar' : 'Siswa',
    classWord: isPKBM ? 'Kelompok Belajar' : 'Kelas',
    osisWord: isPKBM ? 'IWB' : isMadrasah ? 'OSIM' : 'OSIS',
    rkasWord: isMadrasah ? 'RKAM' : 'RKAS',
    uksWord: isMadrasah ? 'UKM' : 'UKS',
    kesiswaanWord: 'Kesiswaan',
    osisFullWord: isPKBM ? 'Ikatan Warga Belajar' : isMadrasah ? 'Organisasi Siswa Intra Madrasah' : 'Organisasi Siswa Intra Sekolah',
    rkasFullWord: isMadrasah ? 'Rencana Kegiatan dan Anggaran Madrasah' : 'Rencana Kegiatan dan Anggaran Sekolah',
  };
}