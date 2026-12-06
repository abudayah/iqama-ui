export type AdminRole = 'PLATFORM_ADMIN' | 'MASJID_ADMIN';

export interface AuthPrincipal {
  actorId: number;
  username: string;
  role: AdminRole;
  masjidId: number | null;
  authType: 'session';
  scopes: string[];
}

export interface MasjidSummary {
  id: number;
  name: string;
  slug: string;
  timezone: string;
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
