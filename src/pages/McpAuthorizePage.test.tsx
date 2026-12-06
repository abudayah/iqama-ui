import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { McpAuthorizePage } from './McpAuthorizePage';
import { apiFetch } from '../api/api-client';
import { AuthError } from '../api/errors';
import type { AuthPrincipal } from '../store/session-store';

vi.mock('../api/api-client', () => ({
  apiFetch: vi.fn(),
}));

let mockPrincipal: AuthPrincipal = {
  actorId: 1,
  email: 'imam@example.com',
  role: 'PLATFORM_ADMIN',
  masjidId: null,
  authType: 'session',
  scopes: [],
};

vi.mock('../components/AdminAuthGate', () => ({
  useAdminAuth: () => ({ principal: mockPrincipal }),
}));

const OAUTH_QUERY =
  '/admin/mcp-authorize?client_id=mcp_123&redirect_uri=https%3A%2F%2Fclaude.ai%2Fapi%2Fmcp%2Fauth_callback&code_challenge=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa&code_challenge_method=S256&state=s1&scope=mcp%3Apartner&resource=https%3A%2F%2Fapi.example.com%2Fapi%2Fv1%2Fmcp';

describe('McpAuthorizePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrincipal = {
      actorId: 1,
      email: 'imam@example.com',
      role: 'PLATFORM_ADMIN',
      masjidId: null,
      authType: 'session',
      scopes: [],
    };
  });

  it('loads verified OAuth request info for PLATFORM_ADMIN and shows Approve & Connect Claude button', async () => {
    vi.mocked(apiFetch).mockResolvedValueOnce({
      clientId: 'mcp_123',
      clientName: 'Claude',
      redirectOrigin: 'https://claude.ai',
      scope: 'mcp:superadmin',
      role: 'PLATFORM_ADMIN',
      masjid: null,
    });

    render(
      <MemoryRouter initialEntries={[OAUTH_QUERY]}>
        <McpAuthorizePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Approve & Connect Claude' })).toBeInTheDocument();
    });
    expect(screen.getByText('https://claude.ai')).toBeInTheDocument();
    expect(screen.getByText(/imam@example\.com/)).toBeInTheDocument();
  });

  it('renders partner-specific consent copy and scope boundary for MASJID_ADMIN', async () => {
    mockPrincipal = {
      actorId: 12,
      email: 'partner@masjidnoor.org',
      role: 'MASJID_ADMIN',
      masjidId: 7,
      authType: 'session',
      scopes: [],
    };

    vi.mocked(apiFetch).mockResolvedValueOnce({
      clientId: 'mcp_123',
      clientName: 'Claude',
      redirectOrigin: 'https://claude.ai',
      scope: 'mcp:partner',
      role: 'MASJID_ADMIN',
      masjid: {
        id: 7,
        slug: 'masjid-noor',
        name: 'Masjid Noor',
        timezone: 'America/Vancouver',
        status: 'ACTIVE',
      },
    });

    render(
      <MemoryRouter initialEntries={[OAUTH_QUERY]}>
        <McpAuthorizePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText(
          /Authorize Claude \(https:\/\/claude\.ai\) to view and adjust non-destructive prayer settings for Masjid Noor/i,
        ),
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/Scoped strictly to Masjid Noor only/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        /No access to other masjids, staff or invites, API keys, logos, or moon-sighting overrides/i,
      ),
    ).toBeInTheDocument();
  });

  it('allows MASJID_EDITOR and submits all OAuth params on approve', async () => {
    mockPrincipal = {
      actorId: 15,
      email: 'editor@masjidnoor.org',
      role: 'MASJID_EDITOR',
      masjidId: 7,
      authType: 'session',
      scopes: [],
    };

    const assignMock = vi.fn();
    Object.defineProperty(window, 'location', {
      value: { ...window.location, assign: assignMock },
      writable: true,
    });

    vi.mocked(apiFetch)
      .mockResolvedValueOnce({
        clientId: 'mcp_123',
        clientName: 'Claude',
        redirectOrigin: 'https://claude.ai',
        scope: 'mcp:partner',
        role: 'MASJID_EDITOR',
        masjid: {
          id: 7,
          slug: 'masjid-noor',
          name: 'Masjid Noor',
          timezone: 'America/Vancouver',
          status: 'ACTIVE',
        },
      })
      .mockResolvedValueOnce({
        redirectUrl: 'https://claude.ai/api/mcp/auth_callback?code=abc&state=s1',
      });

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={[OAUTH_QUERY]}>
        <McpAuthorizePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Approve & Connect Claude' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Approve & Connect Claude' }));

    await waitFor(() => {
      expect(apiFetch).toHaveBeenCalledWith(
        '/api/v1/mcp/oauth/approve',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            client_id: 'mcp_123',
            redirect_uri: 'https://claude.ai/api/mcp/auth_callback',
            code_challenge: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
            code_challenge_method: 'S256',
            state: 's1',
            scope: 'mcp:partner',
            resource: 'https://api.example.com/api/v1/mcp',
          }),
        }),
      );
    });
    expect(assignMock).toHaveBeenCalledWith(
      'https://claude.ai/api/mcp/auth_callback?code=abc&state=s1',
    );
  });

  it('blocks PENDING_USER with a clear message and does not fetch authorize info', () => {
    mockPrincipal = {
      actorId: 99,
      email: 'pending@example.com',
      role: 'PENDING_USER',
      masjidId: 7,
      authType: 'session',
      scopes: [],
    };

    render(
      <MemoryRouter initialEntries={[OAUTH_QUERY]}>
        <McpAuthorizePage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Account approval required');
    expect(screen.getByRole('alert')).toHaveTextContent('pending@example.com');
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it('handles 403 errors gracefully (e.g. suspended masjid)', async () => {
    mockPrincipal = {
      actorId: 12,
      email: 'owner@suspended.org',
      role: 'MASJID_OWNER',
      masjidId: 9,
      authType: 'session',
      scopes: [],
    };

    vi.mocked(apiFetch).mockRejectedValueOnce(
      new AuthError(403, 'This masjid is currently suspended.'),
    );

    render(
      <MemoryRouter initialEntries={[OAUTH_QUERY]}>
        <McpAuthorizePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('This masjid is currently suspended.');
    });
  });
});
