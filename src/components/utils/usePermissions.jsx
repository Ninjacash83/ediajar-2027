import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export function usePermissions(pageName) {
  const { data: settings = [] } = useQuery({
    queryKey: ['appSettings'],
    queryFn: () => base44.entities.AppSettings.list()
  });

  const appSettings = settings[0];
  const pageSettings = appSettings?.page_settings?.[pageName];
  const enabled = pageSettings?.enabled !== false;

  return {
    canView: true,
    canCreate: enabled,
    canEdit: enabled,
    canDelete: enabled,
    requirePassword: false,
    hasPassword: !!appSettings?.password
  };
}