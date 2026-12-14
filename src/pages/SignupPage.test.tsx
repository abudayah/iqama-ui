import { describe, it, expect, beforeAll, afterEach, afterAll, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { SignupPage } from './SignupPage';
import { CONFIG_KEYS } from '../types/index';
import { setSessionState } from '../store/session-store';

const BASE_URL = 'https://api.example.com';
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
});

describe('SignupPage', () => {
  it('completes registration and simplified new-masjid onboarding using the browser timezone', async () => {
    const user = userEvent.setup();
    let onboardPayload: unknown = null;

    server.use(
      http.get(`${BASE_URL}/api/v1/auth/me`, () =>
        HttpResponse.json({ message: 'Unauthorized' }, { status: 401 }),
      ),
      http.post(`${BASE_URL}/api/v1/auth/register`, () =>
        HttpResponse.json({
          account: {
            id: 99,
            email: 'imam@masjid.ca',
            displayName: 'Bilal Ahmad',
            role: 'PENDING_USER',
            masjidId: null,
            masjid: null,
          },
          expiresAt: '2026-12-31T00:00:00Z',
          onboardingRequired: true,
        }),
      ),
      http.get(`${BASE_URL}/api/v1/onboarding/masjids`, () =>
        HttpResponse.json([
          {
            id: 1,
            name: 'Masjid Al-Noor',
            slug: 'masjid-al-noor',
            address: 'Surrey, BC',
          },
        ]),
      ),
      http.get(`${BASE_URL}/api/v1/onboarding/access-request`, () =>
        HttpResponse.json({ request: null }),
      ),
      http.post(`${BASE_URL}/api/v1/onboarding/masjid`, async ({ request }) => {
        onboardPayload = await request.json();
        return HttpResponse.json({
          masjid: {
            id: 5,
            name: 'Masjid al-Hidayah',
            slug: 'masjid-al-hidayah',
            status: 'PENDING_APPROVAL',
          },
          status: 'PENDING_APPROVAL',
          approvalRequired: true,
        });
      }),
    );

    render(
      <MemoryRouter>
        <SignupPage />
      </MemoryRouter>,
    );

    await user.type(await screen.findByLabelText('Full name'), 'Bilal Ahmad');
    await user.type(screen.getByLabelText('Email'), 'imam@masjid.ca');
    await user.type(screen.getByLabelText('Password'), 'strongpassword123');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await screen.findByRole('heading', { name: 'Associate your masjid' });
    await user.click(screen.getByRole('tab', { name: 'Register a new masjid' }));

    expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: "Can't find your masjid? Enter details manually" }),
    );

    await user.type(screen.getByLabelText('Name'), 'Masjid al-Hidayah');
    expect(screen.getByText(`${window.location.origin}/masjid-al-hidayah`)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Edit URL' }));
    expect(screen.getByLabelText('Custom page URL')).toHaveValue('masjid-al-hidayah');
    await user.type(screen.getByLabelText('Address'), '2626 Kingsway Ave, Port Coquitlam, BC');
    await user.click(screen.getByText('Location details (auto-detected)'));
    expect(screen.queryByLabelText('Timezone')).not.toBeInTheDocument();
    await user.type(screen.getByLabelText('Latitude'), '49.2652047');
    await user.type(screen.getByLabelText('Longitude'), '-122.7789');
    await user.click(screen.getByRole('button', { name: 'Submit masjid for approval' }));

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Request pending approval' })).toBeInTheDocument(),
    );
    expect(screen.getByText(/noreply@theisbc\.ca/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What happens next' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open the admin how-to guide' })).toHaveAttribute(
      'href',
      '/how-to',
    );
    expect(onboardPayload).toMatchObject({
      name: 'Masjid al-Hidayah',
      slug: 'masjid-al-hidayah',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Vancouver',
      latitude: 49.2652047,
      longitude: -122.7789,
    });
  });

  it('requires email verification when emailVerificationRequired is true and supports resend', async () => {
    const user = userEvent.setup();
    let resendCalled = false;

    server.use(
      http.get(`${BASE_URL}/api/v1/auth/me`, () =>
        HttpResponse.json({ message: 'Unauthorized' }, { status: 401 }),
      ),
      http.post(`${BASE_URL}/api/v1/auth/register`, () =>
        HttpResponse.json({
          account: {
            id: 100,
            email: 'verify@masjid.ca',
            displayName: 'Tariq',
            role: 'PENDING_USER',
            masjidId: null,
            emailVerified: false,
            masjid: null,
          },
          expiresAt: '2026-12-31T00:00:00Z',
          onboardingRequired: true,
          emailVerificationRequired: true,
        }),
      ),
      http.post(`${BASE_URL}/api/v1/auth/resend-verification`, () => {
        resendCalled = true;
        return HttpResponse.json({ sent: true });
      }),
      http.post(`${BASE_URL}/api/v1/auth/verify-email`, () =>
        HttpResponse.json({
          account: {
            id: 100,
            email: 'verify@masjid.ca',
            displayName: 'Tariq',
            role: 'PENDING_USER',
            masjidId: null,
            emailVerified: true,
            masjid: null,
          },
          expiresAt: '2026-12-31T00:00:00Z',
          onboardingRequired: true,
        }),
      ),
      http.get(`${BASE_URL}/api/v1/onboarding/masjids`, () => HttpResponse.json([])),
      http.get(`${BASE_URL}/api/v1/onboarding/access-request`, () =>
        HttpResponse.json({ request: null }),
      ),
    );

    render(
      <MemoryRouter>
        <SignupPage />
      </MemoryRouter>,
    );

    await user.type(await screen.findByLabelText('Full name'), 'Tariq');
    await user.type(screen.getByLabelText('Email'), 'verify@masjid.ca');
    await user.type(screen.getByLabelText('Password'), 'strongpassword123');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await screen.findByRole('heading', { name: 'Verify your email' });
    await user.click(screen.getByRole('button', { name: 'Resend code' }));
    await waitFor(() => expect(resendCalled).toBe(true));

    await user.type(screen.getByLabelText('Verification code'), '654321');
    await user.click(screen.getByRole('button', { name: 'Verify email' }));

    await screen.findByRole('heading', { name: 'Associate your masjid' });
  });

  it('auto-fills masjid name, address, coordinates, and website from Google Maps search', async () => {
    const user = userEvent.setup();
    let onboardPayload: unknown = null;

    server.use(
      http.get(`${BASE_URL}/api/v1/auth/me`, () =>
        HttpResponse.json({
          actorId: 101,
          email: 'admin@masjid.ca',
          displayName: 'Amina',
          role: 'PENDING_USER',
          masjidId: null,
          emailVerified: true,
          authType: 'session',
          scopes: [],
        }),
      ),
      http.get(`${BASE_URL}/api/v1/onboarding/masjids`, () => HttpResponse.json([])),
      http.get(`${BASE_URL}/api/v1/onboarding/access-request`, () =>
        HttpResponse.json({ request: null }),
      ),
      http.post(`${BASE_URL}/api/v1/places/autocomplete`, () =>
        HttpResponse.json({
          predictions: [
            {
              placeId: 'ChIJ-al-noor',
              name: 'Masjid Al-Noor',
              secondaryText: '123 Main St, Vancouver, BC',
              description: 'Masjid Al-Noor, 123 Main St, Vancouver, BC',
            },
          ],
        }),
      ),
      http.get(`${BASE_URL}/api/v1/places/ChIJ-al-noor`, () =>
        HttpResponse.json({
          placeId: 'ChIJ-al-noor',
          name: 'Masjid Al-Noor',
          address: '123 Main St, Vancouver, BC V6A 2S5',
          latitude: 49.282729,
          longitude: -123.120738,
          websiteUrl: 'https://masjidalnoor.ca',
          timezone: 'America/Vancouver',
        }),
      ),
      http.post(`${BASE_URL}/api/v1/onboarding/masjid`, async ({ request }) => {
        onboardPayload = await request.json();
        return HttpResponse.json({
          masjid: {
            id: 6,
            name: 'Masjid Al-Noor',
            slug: 'masjid-al-noor',
            status: 'PENDING_APPROVAL',
          },
          status: 'PENDING_APPROVAL',
          approvalRequired: true,
        });
      }),
    );

    render(
      <MemoryRouter>
        <SignupPage />
      </MemoryRouter>,
    );

    await screen.findByRole('heading', { name: 'Associate your masjid' });
    expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();

    const searchInput = await screen.findByRole('combobox');
    await user.type(searchInput, 'Masjid Al-Noor');
    const option = await screen.findByRole('option', { name: /Masjid Al-Noor/i });
    await user.click(option);

    await waitFor(() => {
      expect(screen.getByLabelText('Name')).toHaveValue('Masjid Al-Noor');
      expect(screen.getByLabelText('Address')).toHaveValue('123 Main St, Vancouver, BC V6A 2S5');
      expect(screen.getByLabelText('Masjid website (optional)')).toHaveValue(
        'https://masjidalnoor.ca',
      );
      expect(screen.getByLabelText('Latitude')).toHaveValue(49.282729);
      expect(screen.getByLabelText('Longitude')).toHaveValue(-123.120738);
    });

    await user.click(screen.getByRole('button', { name: 'Submit masjid for approval' }));

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Request pending approval' })).toBeInTheDocument(),
    );
    expect(onboardPayload).toMatchObject({
      name: 'Masjid Al-Noor',
      slug: 'masjid-al-noor',
      address: '123 Main St, Vancouver, BC V6A 2S5',
      websiteUrl: 'https://masjidalnoor.ca/',
      latitude: 49.282729,
      longitude: -123.120738,
      timezone: 'America/Vancouver',
    });
  });

  it('keeps a pending-approval masjid owner on the pending screen instead of entering admin', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/auth/me`, () =>
        HttpResponse.json({
          actorId: 102,
          email: 'owner@pendingmasjid.ca',
          displayName: 'Bilal',
          role: 'MASJID_OWNER',
          masjidId: 8,
          masjidStatus: 'PENDING_APPROVAL',
          emailVerified: true,
          authType: 'session',
          scopes: [],
        }),
      ),
    );

    render(
      <MemoryRouter>
        <SignupPage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole('heading', { name: 'Request pending approval' }),
    ).toBeInTheDocument();
  });
});
