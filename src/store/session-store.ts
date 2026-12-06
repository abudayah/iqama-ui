export type AdminRole =
  | 'PLATFORM_ADMIN'
  | 'MASJID_OWNER'
  | 'MASJID_ADMIN'
  | 'MASJID_EDITOR'
  | 'PENDING_USER';

export type Permission =
  | 'platform:masjids:manage'
  | 'platform:governance:write'
  | 'platform:governance:read'
  | 'masjid:profile:write'
  | 'masjid:iqama:write'
  | 'masjid:overrides:write'
  | 'masjid:staff:manage'
  | 'masjid:apikeys:manage';

export type MasjidStatus = 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED';

export interface AuthPrincipal {
  actorId: number;
  username: string;
  email?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
  role: AdminRole;
  masjidId: number | null;
  masjidStatus?: MasjidStatus | null;
  authType: 'session';
  scopes: string[];
  permissions?: Permission[];
}

export interface MasjidSummary {
  id: number;
  name: string;
  slug: string;
  timezone: string;
  status?: MasjidStatus;
  logoUrl?: string | null;
  logoUpdatedAt?: string | null;
}

interface SessionState {
  principal: AuthPrincipal | null;
  activeMasjidId: number | null;
}

let state: SessionState = { principal: null, activeMasjidId: null };
const listeners = new Set<() => void>();

export function getSessionState(): SessionState {
  return state;
}

export function setSessionState(
  principal: AuthPrincipal | null,
  activeMasjidId?: number | null,
): void {
  state = {
    principal,
    activeMasjidId: activeMasjidId === undefined ? (principal?.masjidId ?? null) : activeMasjidId,
  };
  listeners.forEach((listener) => listener());
}

export function setActiveMasjidId(activeMasjidId: number | null): void {
  state = { ...state, activeMasjidId };
  listeners.forEach((listener) => listener());
}

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
