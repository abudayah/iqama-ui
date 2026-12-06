import { apiFetch } from '../api/api-client';
import type { AuthPrincipal } from '../store/session-store';

export interface LoginResponse {
  account: {
    id: number;
    username: string;
    role: 'PLATFORM_ADMIN' | 'MASJID_ADMIN';
    masjidId: number | null;
    masjid: { id: number; slug: string; name: string } | null;
  };
  expiresAt: string;
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
}

export async function logout(): Promise<void> {
  await apiFetch<void>('/api/v1/auth/logout', { method: 'POST' });
}

export async function fetchMe(): Promise<AuthPrincipal> {
  return apiFetch<AuthPrincipal>('/api/v1/auth/me');
}
