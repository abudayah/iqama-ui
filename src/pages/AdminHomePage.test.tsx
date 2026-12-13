import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AdminAuthGate } from '../components/AdminAuthGate';
import { CONFIG_KEYS } from '../types/index';
import { setSessionState } from '../store/session-store';
import { AdminHomePage } from './AdminHomePage';

const BASE = 'http://localhost:3000';
const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  setSessionState(null);
});
afterAll(() => server.close());

beforeEach(() => {
  localStorage.setItem(CONFIG_KEYS.BASE_URL, BASE);
  setSessionState(
    {
      actorId: 1,
      email: 'imam@masjid.ca',
      role: 'MASJID_ADMIN',
      masjidId: 1,
      authType: 'session',
      scopes: ['admin:read', 'admin:write'],
    },
    1,
  );
});

describe('AdminHomePage', () => {
  it('renders today schedule with 12h times, active override badge, setup card, and quick override modal', async () => {
    const user = userEvent.setup();
    server.use(
      http.get(`${BASE}/api/v1/partner/admin/masjid`, () =>
        HttpResponse.json({
          id: 1,
          name: 'Masjid al-Hidayah',
          slug: 'masjid-al-hidayah',
          address: 'Port Coquitlam',
          latitude: 49.26,
          longitude: -122.77,
          timezone: 'America/Vancouver',
          isActive: true,
          status: 'PENDING_APPROVAL',
        }),
      ),
      http.get(`${BASE}/api/v1/partner/admin/iqama-rules`, () =>
        HttpResponse.json({
          today: '2026-12-12',
          defaultEffectiveFrom: '2026-12-18',
          currentRevision: 0,
          latest: null,
          effective: null,
          upcoming: [],
          versions: [],
        }),
      ),
      http.get(`${BASE}/api/v1/partner/admin/iqama-rules/catalog`, () =>
        HttpResponse.json({
          prayers: [],
          baseTypes: [],
          modifiers: [],
          guardrails: { minGapAfterAzanMinutes: 3, fajrEndsBeforeSunriseMinutes: 60 },
        }),
      ),
      http.get(`${BASE}/api/v1/partner/admin/overrides`, () =>
        HttpResponse.json([
          {
            id: 1,
            prayer: 'fajr',
            overrideType: 'FIXED',
            value: '06:30',
            startDate: '2026-12-10',
            endDate: '2026-12-20',
          },
        ]),
      ),
      http.get(`${BASE}/api/v1/schedule`, () =>
        HttpResponse.json({
          date: '2026-12-12',
          sunrise: '07:50',
          fajr: { azan: '06:00', iqama: '06:30' },
          dhuhr: { azan: '12:15', iqama: '13:00' },
          asr: { azan: '14:20', iqama: '14:45' },
          maghrib: { azan: '16:15', iqama: '16:20' },
          isha: { azan: '17:50', iqama: '19:30' },
        }),
      ),
    );

    render(
      <MemoryRouter>
        <AdminAuthGate>
          <AdminHomePage />
        </AdminAuthGate>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'Today at a glance' })).toBeInTheDocument();
    expect(await screen.findByText('Finish setting up your masjid')).toBeInTheDocument();

    const fajrRow = await screen.findByTestId('home-prayer-row-fajr');
    expect(fajrRow).toHaveTextContent('06:30 AM');
    expect(await within(fajrRow).findByText('Override')).toBeInTheDocument();

    expect(screen.getByText(/^[^/]+\/masjid-al-hidayah$/)).toBeInTheDocument();
    expect(screen.getByText(/\/widget\/masjid-al-hidayah$/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Add temporary override/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
