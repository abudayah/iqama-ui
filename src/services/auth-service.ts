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
    emailVerified?: boolean;
    permissions?: Permission[];
    masjid: { id: number; slug: string; name: string; status?: MasjidStatus } | null;
  };
  expiresAt: string;
  onboardingRequired?: boolean;
  emailVerificationRequired?: boolean;
}

export interface GoogleAuthResponse extends LoginResponse {
  onboardingRequired: boolean;
}

export interface OnboardingMasjidPayload {
  name: string;
  slug: string;
  address?: string;
  websiteUrl?: string;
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
    ...(account.emailVerified !== undefined ? { emailVerified: account.emailVerified } : {}),
    authType: 'session',
    scopes: [],
    ...(account.permissions ? { permissions: account.permissions } : {}),
  };
}

export interface RegisterPayload {
  email: string;
  password: string;
  displayName: string;
  turnstileToken?: string;
}

export async function registerAccount(payload: RegisterPayload): Promise<LoginResponse> {
  return apiFetch<LoginResponse>('/api/v1/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function verifyEmailCode(payload: {
  email: string;
  code: string;
}): Promise<LoginResponse> {
  return apiFetch<LoginResponse>('/api/v1/auth/verify-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function resendVerificationEmail(email: string): Promise<{ sent: boolean }> {
  return apiFetch<{ sent: boolean }>('/api/v1/auth/resend-verification', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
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

export async function uploadOnboardingMasjidLogo(
  file: File,
): Promise<{ logoUrl: string; logoUpdatedAt?: string }> {
  const body = new FormData();
  body.append('file', file);
  return apiFetch<{ logoUrl: string; logoUpdatedAt?: string }>('/api/v1/onboarding/masjid/logo', {
    method: 'POST',
    body,
  });
}

export async function logout(): Promise<void> {
  await apiFetch<void>('/api/v1/auth/logout', { method: 'POST' });
}

export async function fetchMe(): Promise<AuthPrincipal> {
  return apiFetch<AuthPrincipal>('/api/v1/auth/me');
}

export interface OnboardingMasjidOption {
  id: number;
  name: string;
  slug: string;
  address: string | null;
}

export interface AccessRequestRecord {
  id: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  message: string;
  requestedMasjidId: number | null;
  requestedMasjidName: string | null;
  requestedMasjid: { id: number; name: string; slug: string } | null;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AccessRequestPayload {
  masjidId?: number;
  requestedMasjidName?: string;
  message: string;
}

export async function fetchOnboardingMasjids(): Promise<OnboardingMasjidOption[]> {
  return apiFetch<OnboardingMasjidOption[]>('/api/v1/onboarding/masjids');
}

export async function fetchMyAccessRequest(): Promise<{ request: AccessRequestRecord | null }> {
  return apiFetch<{ request: AccessRequestRecord | null }>('/api/v1/onboarding/access-request');
}

export async function submitAccessRequest(
  payload: AccessRequestPayload,
): Promise<{ request: AccessRequestRecord }> {
  return apiFetch<{ request: AccessRequestRecord }>('/api/v1/onboarding/access-request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
