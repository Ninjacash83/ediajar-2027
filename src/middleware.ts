import { canAccessRoute, type UserRole } from './config/rolePermissions';

/**
 * Next.js Middleware compatible RBAC guard for /superadmin/* routes.
 * Blocks all non-superadmin roles at the edge before page render.
 */
export interface MiddlewareRequestLike {
  nextUrl: { pathname: string };
  url: string;
  cookies: { get(name: string): { value: string } | undefined };
}

export function checkSuperadminMiddlewareAccess(req: MiddlewareRequestLike): {
  allowed: boolean;
  redirectTo?: string;
} {
  const pathname = req.nextUrl.pathname;
  if (!pathname.startsWith('/superadmin')) {
    return { allowed: true };
  }

  const roleCookie = (req.cookies.get('ediajar_role')?.value || 'guru') as UserRole;
  if (!canAccessRoute(roleCookie, pathname)) {
    return { allowed: false, redirectTo: '/Dashboard?error=superadmin_only' };
  }

  return { allowed: true };
}

export const config = {
  matcher: ['/superadmin/:path*'],
};
