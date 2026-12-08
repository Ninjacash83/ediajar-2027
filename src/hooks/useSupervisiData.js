import { useMemo, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { INSTRUMENTS } from '@/lib/supervisi/instruments';

// Mengambil master data EXISTING (Teacher, Subject, Class, SchoolProfile) — tidak ada duplikasi data.
export default function useSupervisiData() {
  const identity = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('app_identity')); } catch { return null; }
  }, []);

  const { data: teachers = [], isLoading: loadingT } = useQuery({
    queryKey: ['sv-teachers'],
    queryFn: () => base44.entities.Teacher.list('nama', 1000),
    staleTime: 60000,
  });
  const { data: subjects = [] } = useQuery({
    queryKey: ['sv-subjects'],
    queryFn: () => base44.entities.Subject.list('nama_mapel', 1000),
    staleTime: 60000,
  });
  const { data: classes = [] } = useQuery({
    queryKey: ['sv-classes'],
    queryFn: () => base44.entities.Class.list('nama_kelas', 500),
    staleTime: 60000,
  });
  const { data: school } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => (await base44.entities.SchoolProfile.list())[0] || null,
    staleTime: 60000,
  });

  const me = teachers.find((t) => t.id === identity?.id) || null;
  const isAdmin = identity?.isAdmin === true || me?.is_admin === true || me?.jabatan === 'Kepala Sekolah';

  const teacherName = useCallback((id) => teachers.find((t) => t.id === id)?.nama || '-', [teachers]);
  const teacherNip = useCallback((id) => {
    const t = teachers.find((x) => x.id === id);
    return t?.nip || t?.nuptk || t?.nik || '';
  }, [teachers]);
  const subjectName = useCallback((id) => subjects.find((s) => s.id === id)?.nama_mapel || '-', [subjects]);
  const className = useCallback((id) => classes.find((c) => c.id === id)?.nama_kelas || '-', [classes]);

  return { identity, me, myId: me?.id || identity?.id || null, isAdmin, teachers, subjects, classes, school, loading: loadingT, teacherName, teacherNip, subjectName, className };
}

// Data transaksi sesuai scope: admin/kepala sekolah = semua, guru = hanya yang terkait dirinya.
export function useSupervisiRecords(type) {
  const d = useSupervisiData();
  const cfg = INSTRUMENTS[type];
  const q = useQuery({
    queryKey: ['sv-records', type, d.isAdmin, d.myId],
    enabled: !d.loading,
    queryFn: async () => {
      const E = base44.entities[cfg.entity];
      if (d.isAdmin) return E.list('-updated_date', 1000);
      if (!d.myId) return [];
      const fields = type === 'supervision' ? ['teacher_id', 'supervisor_id'] : ['observed_teacher_id', 'observer_teacher_id'];
      const lists = await Promise.all(fields.map((f) => E.filter({ [f]: d.myId }, '-updated_date', 500)));
      const map = new Map();
      lists.flat().forEach((r) => map.set(r.id, r));
      return [...map.values()].sort((a, b) => String(b.updated_date).localeCompare(String(a.updated_date)));
    },
  });
  return { ...q, records: q.data || [], cfg, d };
}