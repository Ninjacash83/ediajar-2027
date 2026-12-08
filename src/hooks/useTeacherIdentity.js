import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

/**
 * Hook untuk mendapatkan identitas guru yang sedang login.
 * Mengembalikan:
 *  - teacherIdentity: data raw dari localStorage (id, name, type)
 *  - isTeacherLogin: true jika login sebagai guru
 *  - isAdminGuru: true jika guru tersebut punya is_admin = true (akses penuh)
 *  - isLoading: true saat DB masih loading (jangan filter data sebelum ini false)
 *  - shouldFilterByGuru: true jika perlu filter data per guru (login sebagai guru, bukan admin, dan sudah selesai loading)
 *  - teacherRecord: data lengkap guru dari database
 */
export function useTeacherIdentity() {
  const teacherIdentity = (() => {
    try {
      const s = localStorage.getItem('app_identity');
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  })();

  const isTeacherLogin = teacherIdentity?.type === 'Guru';

  // Admin backdoor tidak perlu query DB
  const isAdminBackdoor = teacherIdentity?.id === 'admin_backdoor';

  const { data: teacherRecords = [], isLoading, isFetched } = useQuery({
    queryKey: ['teacherRecord', teacherIdentity?.id],
    queryFn: () => base44.entities.Teacher.filter({ id: teacherIdentity.id }),
    enabled: !!teacherIdentity?.id && isTeacherLogin && !isAdminBackdoor,
    staleTime: 60000,
  });

  const teacherRecord = teacherRecords[0] || null;

  // Admin jika: admin backdoor, atau guru dengan is_admin = true di DB
  const isAdminGuru = isAdminBackdoor || !!(teacherRecord?.is_admin);

  // Belum selesai loading hanya jika query aktif dan belum pernah fetch
  const queryStillLoading = isTeacherLogin && !isAdminBackdoor && isLoading && !isFetched;

  // Hanya filter jika: login sebagai guru, bukan admin, dan query DB sudah selesai
  const shouldFilterByGuru = isTeacherLogin && !isAdminGuru && !queryStillLoading;

  // guru_id yang valid untuk disimpan (jangan simpan 'admin_backdoor')
  const validGuruId = isTeacherLogin && !isAdminBackdoor ? teacherIdentity?.id : null;

  return { teacherIdentity, isTeacherLogin, isAdminGuru, isLoading: queryStillLoading, shouldFilterByGuru, teacherRecord, validGuruId };
}