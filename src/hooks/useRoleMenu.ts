import { useMemo } from 'react';
import {
  ROLE_PERMISSIONS,
  SUPERADMIN_MENU_ITEMS,
  TENANT_ROLE_MENUS,
  resolveCurrentUserRole,
  type RoleMenuItem,
  type RoleMeta,
  type UserRole,
} from '@/config/rolePermissions';

export interface CurrentUserInput {
  role?: UserRole;
  isSuperAdmin?: boolean;
  name?: string;
}

export function useRoleMenu(currentUser?: CurrentUserInput | null): {
  role: UserRole;
  roleMeta: RoleMeta;
  menuItems: RoleMenuItem[];
  isSuperadmin: boolean;
} {
  const role: UserRole = useMemo(() => {
    if (currentUser?.isSuperAdmin) return 'superadmin';
    if (currentUser?.role && currentUser.role in ROLE_PERMISSIONS) {
      return currentUser.role;
    }
    return resolveCurrentUserRole();
  }, [currentUser?.role, currentUser?.isSuperAdmin]);

  const roleMeta = ROLE_PERMISSIONS[role];
  const menuItems = role === 'superadmin' ? SUPERADMIN_MENU_ITEMS : TENANT_ROLE_MENUS[role];

  return {
    role,
    roleMeta,
    menuItems,
    isSuperadmin: role === 'superadmin',
  };
}
