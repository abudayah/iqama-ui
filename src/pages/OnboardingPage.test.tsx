import { describe, it, expect, beforeAll, afterEach, afterAll, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { OnboardingPage } from './OnboardingPage';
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
  setSessionState({
    actorId: 12,
    email: 'volunteer@example.com',
    displayName: 'Bilal',
    role: 'PENDING_USER',
    masjidId: null,
    authType: 'session',
    scopes: [],
  });
});

describe('OnboardingPage access request flow', () => {
  it('submits a masjid choice and intro message and displays the pending approval card', async () => {
    const user = userEvent.setup();
    let submittedBody: unknown = null;
    server.use(
      http.get(`${BASE_URL}/api/v1/onboarding/masjids`, () =>
        HttpResponse.json([
          {
            id: 1,
            name: 'Masjid Al-Hidayah',
            slug: 'masjid-al-hidayah',
            address: 'Port Coquitlam',
          },
          { id: 2, name: 'Masjid Al-Noor', slug: 'masjid-al-noor', address: 'Surrey' },
        ]),
      ),
      http.get(`${BASE_URL}/api/v1/onboarding/access-request`, () =>
        HttpResponse.json({ request: null }),
      ),
      http.post(`${BASE_URL}/api/v1/onboarding/access-request`, async ({ request }) => {
        submittedBody = await request.json();
        return HttpResponse.json({
          request: {
            id: 5,
            status: 'PENDING',
            message: 'I am Bilal, volunteer coordinator for Masjid Al-Noor.',
            requestedMasjidId: 2,
            requestedMasjidName: null,
            requestedMasjid: { id: 2, name: 'Masjid Al-Noor', slug: 'masjid-al-noor' },
            reviewNote: null,
            reviewedAt: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        });
      }),
    );

    render(<OnboardingPage />);
    const select = await screen.findByLabelText('Choose a masjid');
    await user.selectOptions(select, '2');
    await user.type(
      screen.getByLabelText('Short message — who are you?'),
      'I am Bilal, volunteer coordinator for Masjid Al-Noor.',
    );
    await user.click(screen.getByRole('button', { name: 'Submit access request' }));

    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: 'Access request pending approval' }),
      ).toBeInTheDocument(),
    );
    expect(submittedBody).toEqual({
      masjidId: 2,
      message: 'I am Bilal, volunteer coordinator for Masjid Al-Noor.',
    });
    expect(screen.getByText('Masjid Al-Noor')).toBeInTheDocument();
  });
});
