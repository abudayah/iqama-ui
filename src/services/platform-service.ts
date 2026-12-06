import { apiFetch } from '../api/api-client';

export interface PlatformMasjid {
  id: number;
  name: string;
  slug: string;
  address?: string | null;
  latitude: number;
  longitude: number;
  timezone: string;
  themeColor?: string | null;
  isActive: boolean;
  status?: 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED';
  logoUrl?: string | null;
  logoUpdatedAt?: string | null;
  _count?: { admins: number; apiCredentials: number };
}
export interface MasjidProfile {
  id: number;
  name: string;
  slug: string;
  address?: string | null;
  latitude: number;
  longitude: number;
  timezone: string;
  themeColor?: string | null;
  status?: 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED';
  logoUrl?: string | null;
  logoUpdatedAt?: string | null;
}
export interface ProvisionMasjidPayload {
  name: string;
  slug: string;
  address?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  themeColor?: string;
  adminUsername: string;
  adminPassword: string;
  apiKeyName?: string;
}
export interface ProvisionMasjidResponse {
  masjid: PlatformMasjid;
  admin?: { id: number; username: string };
  apiCredential?: { id: number; name: string; key: string; keyPrefix: string };
}
export interface PlatformAdminRecord {
  id: number;
  username: string;
  isActive: boolean;
  createdAt?: string;
}
export interface ApiCredentialRecord {
  id: number;
  name: string;
  keyPrefix: string;
  scopes: string[];
  lastUsedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
}

export const listMasjids = () => apiFetch<PlatformMasjid[]>('/api/v1/platform/masjids');
export const provisionMasjid = (payload: ProvisionMasjidPayload) =>
  apiFetch<ProvisionMasjidResponse>('/api/v1/platform/masjids', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
export const updateMasjid = (
  id: number,
  payload: Partial<
    Pick<
      PlatformMasjid,
      'name' | 'address' | 'latitude' | 'longitude' | 'timezone' | 'themeColor' | 'isActive' | 'status'
    >
  >,
) =>
  apiFetch<PlatformMasjid>(`/api/v1/platform/masjids/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
export const fetchMasjidProfile = () => apiFetch<MasjidProfile>('/api/v1/partner/admin/masjid');
export const saveMasjidProfile = (payload: Partial<MasjidProfile>) =>
  apiFetch<MasjidProfile>('/api/v1/partner/admin/masjid', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
export const listMasjidAdmins = (id: number) =>
  apiFetch<PlatformAdminRecord[]>(`/api/v1/platform/masjids/${id}/admins`);
export const createMasjidAdmin = (id: number, username: string, password: string) =>
  apiFetch<PlatformAdminRecord>(`/api/v1/platform/masjids/${id}/admins`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
export const updateMasjidAdmin = (
  id: number,
  adminId: number,
  payload: { password?: string; isActive?: boolean },
) =>
  apiFetch<PlatformAdminRecord>(`/api/v1/platform/masjids/${id}/admins/${adminId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
export const listApiCredentials = (id: number) =>
  apiFetch<ApiCredentialRecord[]>(`/api/v1/platform/masjids/${id}/api-credentials`);
export const issueApiCredential = (id: number, name: string) =>
  apiFetch<{ id: number; key: string; keyPrefix: string; name: string }>(
    `/api/v1/platform/masjids/${id}/api-credentials`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, scopes: ['schedule:read', 'hijri:read'] }),
    },
  );
export const revokeApiCredential = (id: number, credentialId: number) =>
  apiFetch<void>(`/api/v1/platform/masjids/${id}/api-credentials/${credentialId}/revoke`, {
    method: 'POST',
  });

export const uploadMasjidLogo = async (file: File) => {
  const body = new FormData();
  body.append('file', file);
  return apiFetch<{ logoUrl: string; logoUpdatedAt: string }>('/api/v1/partner/admin/masjid/logo', {
    method: 'POST',
    body,
  });
};
export const deleteMasjidLogo = () =>
  apiFetch<void>('/api/v1/partner/admin/masjid/logo', { method: 'DELETE' });
