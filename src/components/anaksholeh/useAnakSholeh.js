import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { HABIT_SEED } from '@/lib/anaksholeh/constants';

export function readIdentity() {
  try {
    const raw = localStorage.getItem('app_identity');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const currentSemester = () => {
  const month = new Date().getMonth() + 1;
  return month >= 7 ? 'Ganjil' : 'Genap';
};

export default function useAnakSholeh() {
  const identity = readIdentity();
  const isStudent = identity?.type === 'Siswa';
  const isTeacher = identity?.type === 'Guru';
  const isAdmin = isTeacher && identity?.isAdmin === true;

  const { data: schoolProfile } = useQuery({
    queryKey: ['as-school-profile'],
    queryFn: async () => (await base44.entities.SchoolProfile.list())[0] || null,
  });

  const { data: habits = HABIT_SEED } = useQuery({
    queryKey: ['as-habits'],
    queryFn: async () => {
      const page = await base44.entities.KAIHHabit.filter({ aktif: true }, { sort: 'urutan', limit: 50 });
      const list = page?.items || [];
      return list.length ? list : HABIT_SEED;
    },
    staleTime: 60000,
  });

  const { data: programs = [] } = useQuery({
    queryKey: ['as-programs'],
    queryFn: async () => {
      const page = await base44.entities.LKSProgram.filter({ aktif: true }, { sort: 'urutan', limit: 50 });
      return page?.items || [];
    },
    staleTime: 60000,
  });

  const { data: me, refetch: refetchMe } = useQuery({
    queryKey: ['as-me', identity?.id],
    queryFn: () => base44.entities.Student.get(identity.id),
    enabled: isStudent && !!identity?.id,
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['as-classes'],
    queryFn: async () => (await base44.entities.Class.filter({}, { sort: 'nama_kelas', limit: 200 }))?.items || [],
    enabled: !isStudent,
  });

  const { data: teacher } = useQuery({
    queryKey: ['as-teacher', identity?.id],
    queryFn: async () => (await base44.entities.Teacher.filter({ id: identity.id }))[0] || null,
    enabled: isTeacher,
  });

  const studentWord = schoolProfile?.jenjang === 'SMK' || schoolProfile?.jenjang === 'SMA' ? 'Siswa' : 'Siswa';
  const tahunAjaran = schoolProfile?.tahun_ajaran || '';
  const semester = currentSemester();

  return {
    identity,
    isStudent,
    isTeacher,
    isAdmin,
    canVerify: isTeacher,
    schoolProfile,
    habits,
    programs,
    me,
    refetchMe,
    classes,
    teacher,
    tahunAjaran,
    semester,
    studentWord,
    kelasNama: classes.find((c) => c.id === me?.kelas_id)?.nama_kelas || '',
    kelasId: me?.kelas_id || identity?.kelas_id || '',
  };
}