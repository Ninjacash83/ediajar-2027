import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const STORAGE_KEY = 'app_identity';

function isStudent() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const identity = saved ? JSON.parse(saved) : null;
    return identity?.type === 'Siswa';
  } catch {
    return false;
  }
}

export default function usePageLock(pageKey) {
  const { data: settings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
  });

  const studentReadOnly = isStudent();
  const isViewOnly = studentReadOnly || settings?.page_settings?.[pageKey]?.view_only || false;

  return {
    isViewOnly,
    canCreate: !isViewOnly,
    canEdit: !isViewOnly,
    canDelete: !isViewOnly,
  };
}