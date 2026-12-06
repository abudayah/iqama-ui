import { apiFetch } from '../api/api-client';
import type { AuthPrincipal, AdminRole, MasjidStatus, Permission } from '../store/session-store';

export interface LoginResponse {
  account: {
    id: number;
    email: string;
    displayName?: string | null;
    avatarUrl?: string | null;
    role: AdminRole;
    masjidId: number | null;
    permissions?: Permission[];
    masjid: { id: number; slug: string; name: string; status?: MasjidStatus } | null;
  };
  expiresAt: string;
  onboardingRequired?: boolean;
}

export interface GoogleAuthResponse extends LoginResponse {
  onboardingRequired: boolean;
}

export interface OnboardingMasjidPayload {
  name: string;
  slug: string;
  address?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  themeColor?: string;
}

export interface OnboardingResponse {
  masjid: {
    id: number;
    name: string;
    slug: string;
    status: MasjidStatus;
  };
  status: MasjidStatus;
  approvalRequired: boolean;
}

export function principalFromLogin(response: LoginResponse): AuthPrincipal {
  const account = response.account;
  return {
    actorId: account.id,
    email: account.email,
    displayName: account.displayName ?? null,
    avatarUrl: account.avatarUrl ?? null,
    role: account.role,
    masjidId: account.masjidId,
    masjidStatus: account.masjid?.status ?? null,
    authType: 'session',
    scopes: [],
    ...(account.permissions ? { permissions: account.permissions } : {}),
  };
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

export async function loginWithGoogle(idToken: string): Promise<GoogleAuthResponse> {
  return apiFetch<GoogleAuthResponse>('/api/v1/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });
}

export async function completeMasjidOnboarding(
  payload: OnboardingMasjidPayload,
): Promise<OnboardingResponse> {
  return apiFetch<OnboardingResponse>('/api/v1/onboarding/masjid', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function logout(): Promise<void> {
  await apiFetch<void>('/api/v1/auth/logout', { method: 'POST' });
}

export async function fetchMe(): Promise<AuthPrincipal> {
  return apiFetch<AuthPrincipal>('/api/v1/auth/me');
}
