import { describe, it, expect, beforeAll, afterEach, afterAll, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { MemoryRouter, useSearchParams } from 'react-router-dom';
import { AdminAuthGate } from './AdminAuthGate';
import { apiFetch } from '../api/api-client';
import { CONFIG_KEYS } from '../types/index';
import { setSessionState } from '../store/session-store';

const BASE_URL = 'https://api.example.com';
const principal = {
  actorId: 1,
  email: 'admin@example.com',
  role: 'MASJID_ADMIN' as const,
  masjidId: 3,
  authType: 'session' as const,
  scopes: [],
};
function Child() {
  return (
    <div>
      <p>Admin content</p>
      <button
        onClick={() => void apiFetch('/api/v1/partner/admin/overrides').catch(() => undefined)}
      >
        Fetch
      </button>
    </div>
  );
}
const server = setupServer();
beforeAll(() => server.listen());
afterEach(() => {
  server.resetHandlers();
  localStorage.clear();
  setSessionState(null);
});
afterAll(() => server.close());
beforeEach(() => {
  localStorage.setItem(CONFIG_KEYS.BASE_URL, BASE_URL);
  setSessionState(null);
});
function renderGate() {
  return render(
    <MemoryRouter>
      <AdminAuthGate>
        <Child />
      </AdminAuthGate>
    </MemoryRouter>,
  );
}

describe('AdminAuthGate session authentication', () => {
  it('restores an authenticated session on mount', async () => {
    server.use(http.get(`${BASE_URL}/api/v1/auth/me`, () => HttpResponse.json(principal)));
    renderGate();
    expect(await screen.findByText('Admin content')).toBeInTheDocument();
  });
  it('shows the email/password login screen when no session exists', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/auth/me`, () =>
        HttpResponse.json({ message: 'Unauthorized' }, { status: 401 }),
      ),
    );
    renderGate();
    expect(await screen.findByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
  });
  it('returns to login when an authenticated API request receives 401', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${BASE_URL}/api/v1/auth/me`, () => HttpResponse.json(principal)),
      http.get(`${BASE_URL}/api/v1/partner/admin/overrides`, () =>
        HttpResponse.json({ message: 'Unauthorized' }, { status: 401 }),
      ),
    );
    renderGate();
    await screen.findByText('Admin content');
    await user.click(screen.getByRole('button', { name: 'Fetch' }));
    await waitFor(() => expect(screen.getByLabelText('Email')).toBeInTheDocument());
  });
  it('routes a new Google account to masjid access request onboarding', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/onboarding/masjids`, () =>
        HttpResponse.json([
          {
            id: 1,
            name: 'Masjid Al-Hidayah',
            slug: 'masjid-al-hidayah',
            address: 'Port Coquitlam',
          },
        ]),
      ),
      http.get(`${BASE_URL}/api/v1/onboarding/access-request`, () =>
        HttpResponse.json({ request: null }),
      ),
    );
    setSessionState({
      actorId: 12,
      email: 'new@example.com',
      role: 'PENDING_USER',
      masjidId: null,
      authType: 'session',
      scopes: [],
    });
    renderGate();
    expect(
      await screen.findByRole('heading', { name: 'Request masjid access' }),
    ).toBeInTheDocument();
    expect(await screen.findByLabelText('Choose a masjid')).toBeInTheDocument();
    expect(screen.getByLabelText('Short message — who are you?')).toBeInTheDocument();
  });

  it('preserves OAuth query params on /admin/mcp-authorize across login', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${BASE_URL}/api/v1/auth/me`, () =>
        HttpResponse.json({ message: 'Unauthorized' }, { status: 401 }),
      ),
      http.post(`${BASE_URL}/api/v1/auth/login`, () =>
        HttpResponse.json({
          account: {
            id: 1,
            email: 'admin@example.com',
            role: 'MASJID_ADMIN',
            masjidId: 3,
            masjid: null,
          },
          expiresAt: '2026-12-31T00:00:00.000Z',
        }),
      ),
    );

    function OAuthParamsProbe() {
      const [params] = useSearchParams();
      return (
        <div data-testid="oauth-probe">
          {params.get('client_id')}|{params.get('redirect_uri')}|{params.get('code_challenge')}|
          {params.get('code_challenge_method')}|{params.get('state')}|{params.get('scope')}|
          {params.get('resource')}
        </div>
      );
    }

    render(
      <MemoryRouter
        initialEntries={[
          '/admin/mcp-authorize?client_id=mcp_123&redirect_uri=https%3A%2F%2Fclaude.ai%2Fapi%2Fmcp%2Fauth_callback&code_challenge=challenge_abc&code_challenge_method=S256&state=st_1&scope=mcp%3Apartner&resource=https%3A%2F%2Fapi.example.com%2Fmcp',
        ]}
      >
        <AdminAuthGate>
          <OAuthParamsProbe />
        </AdminAuthGate>
      </MemoryRouter>,
    );

    await user.type(await screen.findByLabelText('Email'), 'admin@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret-pw');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByTestId('oauth-probe')).toHaveTextContent(
      'mcp_123|https://claude.ai/api/mcp/auth_callback|challenge_abc|S256|st_1|mcp:partner|https://api.example.com/mcp',
    );
  });
});
