import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { McpAuthorizePage } from './McpAuthorizePage';
import { apiFetch } from '../api/api-client';

vi.mock('../api/api-client', () => ({
  apiFetch: vi.fn(),
}));

const mockPrincipal = {
  actorId: 1,
  email: 'imam@example.com',
  role: 'PLATFORM_ADMIN' as const,
  masjidId: null,
  authType: 'session' as const,
  scopes: [],
};

vi.mock('../components/AdminAuthGate', () => ({
  useAdminAuth: () => ({ principal: mockPrincipal }),
}));

describe('McpAuthorizePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads verified OAuth request info and shows Approve & Connect Claude button', async () => {
    vi.mocked(apiFetch).mockResolvedValueOnce({
      clientId: 'mcp_123',
      clientName: 'Claude',
      redirectOrigin: 'https://claude.ai',
      scope: 'mcp:superadmin',
    });

    render(
      <MemoryRouter
        initialEntries={[
          '/admin/mcp-authorize?client_id=mcp_123&redirect_uri=https%3A%2F%2Fclaude.ai%2Fapi%2Fmcp%2Fauth_callback&code_challenge=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa&code_challenge_method=S256&state=s1',
        ]}
      >
        <McpAuthorizePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Approve & Connect Claude' })).toBeInTheDocument();
    });
    expect(screen.getByText('https://claude.ai')).toBeInTheDocument();
    expect(screen.getByText('imam@example.com')).toBeInTheDocument();
  });
});
