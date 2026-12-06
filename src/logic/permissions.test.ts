import { describe, expect, it } from 'vitest';
import { hasPermission } from './permissions';
import type { AuthPrincipal } from '../store/session-store';

const principal = (role: AuthPrincipal['role'], permissions?: AuthPrincipal['permissions']) =>
  ({
    actorId: 1,
    email: 'test@example.com',
    role,
    masjidId: 2,
    authType: 'session',
    scopes: [],
    permissions,
  }) as AuthPrincipal;

describe('hasPermission', () => {
  it('uses server permissions when supplied', () => {
    expect(
      hasPermission(principal('MASJID_EDITOR', ['masjid:iqama:write']), 'masjid:iqama:write'),
    ).toBe(true);
    expect(hasPermission(principal('MASJID_OWNER', []), 'masjid:iqama:write')).toBe(false);
  });
  it('falls back to the engine role matrix for older responses', () => {
    expect(hasPermission(principal('MASJID_OWNER'), 'masjid:staff:manage')).toBe(true);
    expect(hasPermission(principal('MASJID_EDITOR'), 'masjid:profile:write')).toBe(false);
    expect(hasPermission(principal('PLATFORM_ADMIN'), 'platform:masjids:manage')).toBe(true);
    expect(hasPermission(principal('PENDING_USER'), 'masjid:profile:write')).toBe(false);
  });
  it('denies missing principals', () => {
    expect(hasPermission(null, 'platform:masjids:manage')).toBe(false);
  });
});
