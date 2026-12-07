import { apiFetch } from '../api/api-client';
import type { AdminRole, MasjidStatus } from '../store/session-store';
import type { McpPromptDescriptor, McpToolDescriptor } from './platform-service';

export interface McpMasjidSummary {
  id: number;
  slug: string;
  name: string;
  timezone: string;
  status: MasjidStatus;
}

export interface McpAuthorizeInfo {
  clientId: string;
  clientName: string;
  redirectOrigin: string;
  scope: 'mcp:superadmin' | 'mcp:partner' | string;
  role: AdminRole;
  masjid: McpMasjidSummary | null;
}

export interface McpApprovePayload {
  client_id: string;
  redirect_uri: string;
  code_challenge: string;
  code_challenge_method: string;
  state?: string;
  scope?: string;
  resource?: string;
}

export interface PartnerMcpSetupInfo {
  endpointPath: string;
  transport: string;
  authMethod: string;
  scope: string;
  rateLimitPerMin: number;
  masjid: McpMasjidSummary;
  readTools: McpToolDescriptor[];
  writeTools: McpToolDescriptor[];
  prompts: McpPromptDescriptor[];
  setupGuides: {
    connectorUrl: string;
    claudeCodeCommand: string;
    claudeProjectName: string;
    claudeProjectSystemPrompt: string;
  };
}

export interface McpOAuthConnection {
  id: string | number;
  clientId: string;
  clientName: string;
  scope: string;
  createdAt: string;
  lastUsedAt: string | null;
  refreshExpiresAt: string | null;
}

export interface McpConnectionsResponse {
  connections: McpOAuthConnection[];
}

export const fetchMcpAuthorizeInfo = (params: URLSearchParams) =>
  apiFetch<McpAuthorizeInfo>(`/api/v1/mcp/oauth/authorize/info?${params.toString()}`);

export const approveMcpAuthorize = (payload: McpApprovePayload) =>
  apiFetch<{ redirectUrl: string }>('/api/v1/mcp/oauth/approve', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

export const fetchPartnerMcpSetup = () =>
  apiFetch<PartnerMcpSetupInfo>('/api/v1/partner/admin/mcp/setup');

export const fetchMcpConnections = () =>
  apiFetch<McpConnectionsResponse>('/api/v1/mcp/oauth/connections');

export const revokeMcpConnection = (id: string | number) =>
  apiFetch<void>(`/api/v1/mcp/oauth/connections/${encodeURIComponent(String(id))}/revoke`, {
    method: 'POST',
  });
