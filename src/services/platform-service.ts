import { apiFetch } from '../api/api-client';
import { ApiError } from '../api/errors';

export interface PlatformMasjid {
  id: number;
  name: string;
  slug: string;
  address?: string | null;
  websiteUrl?: string | null;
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
  websiteUrl?: string | null;
  latitude: number;
  longitude: number;
  timezone: string;
  themeColor?: string | null;
  status?: 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED';
  logoUrl?: string | null;
  logoUpdatedAt?: string | null;
}
export type MasjidStaffRole = 'MASJID_OWNER' | 'MASJID_ADMIN' | 'MASJID_EDITOR';

export interface ProvisionMasjidPayload {
  name: string;
  slug: string;
  address?: string;
  websiteUrl?: string | null;
  latitude: number;
  longitude: number;
  timezone: string;
  themeColor?: string;
  adminEmail: string;
  adminPassword: string;
  apiKeyName?: string;
}
export interface ProvisionMasjidResponse {
  masjid: PlatformMasjid;
  admin?: { id: number; email: string };
  apiCredential?: { id: number; name: string; key: string; keyPrefix: string };
}
export interface PlatformAdminRecord {
  id: number;
  email: string;
  displayName?: string | null;
  role: MasjidStaffRole;
  isActive: boolean;
  createdAt?: string;
  lastLoginAt?: string | null;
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
      | 'name'
      | 'address'
      | 'websiteUrl'
      | 'latitude'
      | 'longitude'
      | 'timezone'
      | 'themeColor'
      | 'isActive'
      | 'status'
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
export const publishMasjid = async (): Promise<MasjidProfile> => {
  try {
    return await apiFetch<MasjidProfile>('/api/v1/partner/admin/masjid/publish', {
      method: 'POST',
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return saveMasjidProfile({ status: 'ACTIVE' });
    }
    throw err;
  }
};
export const listMasjidAdmins = (id: number) =>
  apiFetch<PlatformAdminRecord[]>(`/api/v1/platform/masjids/${id}/admins`);
export const createMasjidAdmin = (
  id: number,
  email: string,
  password: string,
  role: MasjidStaffRole = 'MASJID_ADMIN',
) =>
  apiFetch<PlatformAdminRecord>(`/api/v1/platform/masjids/${id}/admins`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, role }),
  });
export const updateMasjidAdmin = (
  id: number,
  adminId: number,
  payload: { password?: string; isActive?: boolean; role?: MasjidStaffRole },
) =>
  apiFetch<PlatformAdminRecord>(`/api/v1/platform/masjids/${id}/admins/${adminId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
export const listMasjidStaff = () => apiFetch<PlatformAdminRecord[]>('/api/v1/partner/admin/staff');
export const createMasjidStaff = (
  email: string,
  password: string,
  role: MasjidStaffRole = 'MASJID_ADMIN',
) =>
  apiFetch<PlatformAdminRecord>('/api/v1/partner/admin/staff', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, role }),
  });
export const updateMasjidStaff = (
  adminId: number,
  payload: { password?: string; isActive?: boolean; role?: MasjidStaffRole },
) =>
  apiFetch<PlatformAdminRecord>(`/api/v1/partner/admin/staff/${adminId}`, {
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

export type McpTokenStatus = 'ready' | 'unconfigured' | 'too_short' | 'matches_admin_password';

export interface McpToolDescriptor {
  name: string;
  access: 'read' | 'write';
  description: string;
}

export interface McpPromptDescriptor {
  name: string;
  title: string;
  description: string;
}

export interface McpSetupInfo {
  configured: boolean;
  tokenStatus: McpTokenStatus;
  endpointPath: string;
  transport: string;
  authMethods: string[];
  rateLimitPerMin: number;
  writeTenantScope: { masjidId: number; name: string };
  readTools: McpToolDescriptor[];
  writeTools: McpToolDescriptor[];
  prompts: McpPromptDescriptor[];
  setupGuides: {
    envVarName: string;
    minTokenLength: number;
    tokenGenerationCommand: string;
    claudeCodeCommand: string;
    claudeDesktopConfig: Record<string, unknown>;
    claudeProjectName: string;
    claudeProjectSystemPrompt: string;
  };
}

export const fetchMcpSetup = () => apiFetch<McpSetupInfo>('/api/v1/platform/mcp/setup');

export interface PlatformAccessRequest {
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
  applicant: {
    id: number;
    email: string;
    displayName: string | null;
    avatarUrl: string | null;
    role: string;
    masjidId: number | null;
    isActive: boolean;
  };
}

export const listAccessRequests = (status?: 'PENDING' | 'APPROVED' | 'REJECTED') =>
  apiFetch<PlatformAccessRequest[]>(
    status
      ? `/api/v1/platform/access-requests?status=${status}`
      : '/api/v1/platform/access-requests',
  );

export type ApprovalRole = MasjidStaffRole | 'PLATFORM_ADMIN';

export const approveAccessRequest = (
  id: number,
  body: { masjidId?: number; role: ApprovalRole; reviewNote?: string },
) =>
  apiFetch<PlatformAccessRequest>(`/api/v1/platform/access-requests/${id}/approve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

export const rejectAccessRequest = (id: number, body: { reviewNote?: string } = {}) =>
  apiFetch<PlatformAccessRequest>(`/api/v1/platform/access-requests/${id}/reject`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

export interface MasjidOnboardingRequestPayload {
  masjidName: string;
  address: string;
  adminEmail: string;
}
export interface MasjidOnboardingRequest {
  id: number;
  masjidName: string;
  address: string;
  adminEmail: string;
  status: 'PENDING' | 'REVIEWED';
  reviewNote: string | null;
  createdAt: string;
}
export interface UserNotification {
  id: number;
  type: string;
  title: string;
  message: string;
  href: string | null;
  readAt: string | null;
  createdAt: string;
}
export interface MasjidOnboardingRequestReceipt {
  id: number;
  status: 'PENDING' | 'REVIEWED';
  createdAt: string;
}
export const submitMasjidOnboardingRequest = (payload: MasjidOnboardingRequestPayload) =>
  apiFetch<MasjidOnboardingRequestReceipt>('/api/v1/masjid-onboarding-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
export const listMasjidOnboardingRequests = () =>
  apiFetch<MasjidOnboardingRequest[]>('/api/v1/platform/masjid-onboarding-requests');
export const reviewMasjidOnboardingRequest = (id: number, reviewNote: string) =>
  apiFetch<MasjidOnboardingRequest>(`/api/v1/platform/masjid-onboarding-requests/${id}/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reviewNote }),
  });
export const listNotifications = () => apiFetch<UserNotification[]>('/api/v1/notifications');
export const getUnreadNotificationCount = () =>
  apiFetch<{ count: number }>('/api/v1/notifications/unread-count');
export const markNotificationRead = (id: number) =>
  apiFetch<UserNotification>(`/api/v1/notifications/${id}/read`, { method: 'PATCH' });
export const markAllNotificationsRead = () =>
  apiFetch<{ updated: number }>('/api/v1/notifications/read-all', { method: 'POST' });

export interface PlatformUserRecord {
  id: number;
  email: string;
  displayName: string | null;
  role: 'PLATFORM_ADMIN' | 'MASJID_OWNER' | 'MASJID_ADMIN' | 'MASJID_EDITOR';
  isActive: boolean;
  masjidId: number | null;
  lastLoginAt: string | null;
  createdAt: string;
  masjid: {
    id: number;
    slug: string;
    name: string;
  } | null;
}

export const deleteMasjid = (id: number) =>
  apiFetch<{ deleted: boolean; id: number; slug: string; name: string }>(
    `/api/v1/platform/masjids/${id}`,
    {
      method: 'DELETE',
      requiresAuth: true,
    },
  );

export const deleteMasjidAdmin = (masjidId: number, adminId: number) =>
  apiFetch<{ deleted: boolean; id: number; email: string }>(
    `/api/v1/platform/masjids/${masjidId}/admins/${adminId}`,
    {
      method: 'DELETE',
      requiresAuth: true,
    },
  );

export const listAllPlatformUsers = () =>
  apiFetch<PlatformUserRecord[]>('/api/v1/platform/users', {
    requiresAuth: true,
  });

export const deletePlatformUser = (userId: number) =>
  apiFetch<{ deleted: boolean; id: number; email: string }>(`/api/v1/platform/users/${userId}`, {
    method: 'DELETE',
    requiresAuth: true,
  });
