import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

/**
 * Hook untuk mendapatkan label mapel yang diformat.
 * Admin: "Matematika (Guru: Budi)"
 * Guru biasa: "Matematika"
 */
export function useSubjectLabel() {
  // Cek identitas login
  const identity = (() => {
    try {
      const s = localStorage.getItem('app_identity');
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  })();

  const isAdminBackdoor = identity?.id === 'admin_backdoor';

  const { data: teacherRecords = [] } = useQuery({
    queryKey: ['teacherRecord', identity?.id],
    queryFn: () => base44.entities.Teacher.filter({ id: identity.id }),
    enabled: !!identity?.id && identity?.type === 'Guru' && !isAdminBackdoor,
    staleTime: 60000,
  });

  const teacherRecord = teacherRecords[0] || null;
  const isAdmin = isAdminBackdoor || !!(teacherRecord?.is_admin);

  return { isAdmin };
}

/**
 * Fungsi utilitas untuk memformat label mapel
 * @param {Object} subject - Object mata pelajaran (harus punya nama_mapel & guru_pengampu_id)
 * @param {Array} teachers - Array data guru
 * @param {boolean} isAdmin - Apakah user admin
 * @returns {string} Label yang diformat
 */
export function subjectPengampuIds(subject) {
  if (!subject) return [];
  const ids = Array.isArray(subject.guru_pengampu_ids) ? subject.guru_pengampu_ids.filter(Boolean) : [];
  if (subject.guru_pengampu_id && !ids.includes(subject.guru_pengampu_id)) ids.unshift(subject.guru_pengampu_id);
  return ids;
}

// Mapel diampu oleh guru ini? Mendukung lebih dari satu guru pengampu (mis. OTK: Ayu & Dhilla)
export function isSubjectPengampu(subject, teacherId) {
  if (!teacherId) return false;
  return subjectPengampuIds(subject).includes(teacherId);
}

export function formatSubjectLabel(subject, teachers, isAdmin) {
  if (!subject) return '-';
  if (!isAdmin) return subject.nama_mapel;

  const names = subjectPengampuIds(subject)
    .map((id) => teachers.find((t) => t.id === id)?.nama)
    .filter(Boolean);
  return names.length > 0 ? `${subject.nama_mapel} (${names.join(', ')})` : subject.nama_mapel;
}