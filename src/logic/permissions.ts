import type { AuthPrincipal, Permission, AdminRole } from '../store/session-store';

const ROLE_PERMISSIONS: Record<AdminRole, readonly Permission[]> = {
  PLATFORM_ADMIN: [
    'platform:masjids:manage',
    'platform:governance:write',
    'platform:governance:read',
    'masjid:profile:write',
    'masjid:iqama:write',
    'masjid:overrides:write',
    'masjid:staff:manage',
    'masjid:apikeys:manage',
  ],
  MASJID_OWNER: [
    'platform:governance:read',
    'masjid:profile:write',
    'masjid:iqama:write',
    'masjid:overrides:write',
    'masjid:staff:manage',
    'masjid:apikeys:manage',
  ],
  MASJID_ADMIN: [
    'platform:governance:read',
    'masjid:profile:write',
    'masjid:iqama:write',
    'masjid:overrides:write',
  ],
  MASJID_EDITOR: ['platform:governance:read', 'masjid:overrides:write'],
  PENDING_USER: [],
};

export function hasPermission(
  principal: AuthPrincipal | null | undefined,
  permission: Permission,
): boolean {
  if (!principal) return false;
  const permissions = principal.permissions ?? ROLE_PERMISSIONS[principal.role] ?? [];
  return permissions.includes(permission);
}
