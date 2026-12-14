import { describe, it, expect, beforeAll, afterEach, afterAll, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { SetupWizardPage } from './SetupWizardPage';
import { AdminAuthGate } from '../components/AdminAuthGate';
import { ENGINE_CATALOG } from '../test/engine-catalog.fixture';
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
  setSessionState(
    {
      actorId: 1,
      email: 'platform@iqama.ca',
      role: 'PLATFORM_ADMIN',
      masjidId: 7,
      masjidStatus: 'PENDING_APPROVAL',
      authType: 'session',
      scopes: [],
      permissions: ['masjid:iqama:write', 'masjid:profile:write'],
    },
    7,
  );
});

describe('SetupWizardPage', () => {
  it('starts with simple presets, previews phone and TV layouts, then publishes with share links', async () => {
    const user = userEvent.setup();
    let publishedCalled = false;

    server.use(
      http.get(`${BASE_URL}/api/v1/partner/admin/masjid`, () =>
        HttpResponse.json({
          id: 7,
          name: 'Masjid al-Sahaba',
          slug: 'masjid-al-sahaba',
          latitude: 49.26,
          longitude: -122.77,
          timezone: 'America/Vancouver',
          status: 'PENDING_APPROVAL',
        }),
      ),
      http.get(`${BASE_URL}/api/v1/partner/admin/iqama-rules`, () =>
        HttpResponse.json({
          currentRevision: 0,
          today: '2026-01-01',
          timezone: 'America/Vancouver',
          defaultEffectiveFrom: '2026-01-01',
          effective: null,
          latest: null,
          upcoming: [],
          versions: [],
        }),
      ),
      http.get(`${BASE_URL}/api/v1/partner/admin/iqama-rules/catalog`, () =>
        HttpResponse.json(ENGINE_CATALOG),
      ),
      http.post(`${BASE_URL}/api/v1/partner/admin/iqama-rules/preview`, () =>
        HttpResponse.json({
          previewId: 'prev-1',
          effectiveFrom: '2026-01-01',
          currentRevision: 0,
          requestHash: 'hash-1',
          warnings: [],
          days: [
            {
              date: '2026-01-01',
              day_of_week: 'Thursday',
              prayers: {
                fajr: {
                  azan: '06:00',
                  current: { iqama: '07:15', clamped: false },
                  proposed: { iqama: '07:15', clamped: false },
                },
                dhuhr: {
                  azan: '12:15',
                  current: { iqama: '13:45', clamped: false },
                  proposed: { iqama: '13:45', clamped: false },
                },
                asr: {
                  azan: '14:30',
                  current: { iqama: '16:00', clamped: false },
                  proposed: { iqama: '16:00', clamped: false },
                },
                maghrib: {
                  azan: '16:30',
                  current: { iqama: '16:35', clamped: false },
                  proposed: { iqama: '16:35', clamped: false },
                },
                isha: {
                  azan: '18:00',
                  current: { iqama: '18:15', clamped: false },
                  proposed: { iqama: '18:15', clamped: false },
                },
              },
            },
          ],
          summary: {
            from: '2026-01-01',
            to: '2026-12-31',
            totalDays: 365,
            daysChanged: 365,
            daysClamped: 0,
            daysClampedCurrent: 0,
            firstChangedDates: [],
            firstClampedDates: [],
            byPrayer: {},
          },
        }),
      ),
      http.put(`${BASE_URL}/api/v1/partner/admin/iqama-rules/base`, () =>
        HttpResponse.json({
          id: 1,
          effectiveFrom: '2026-01-01',
          settings: '{}',
          createdBy: 'imam@sahaba.ca',
          createdAt: '2026-01-01T00:00:00Z',
        }),
      ),
      http.get(`${BASE_URL}/api/v1/partner/admin/mcp/setup`, () =>
        HttpResponse.json({
          endpointPath: '/mcp',
          transport: 'Streamable HTTP',
          authMethod: 'OAuth 2.1',
          scope: 'mcp:partner',
          rateLimitPerMin: 60,
          masjid: {
            id: 7,
            slug: 'masjid-al-sahaba',
            name: 'Masjid al-Sahaba',
            timezone: 'America/Vancouver',
            status: 'PENDING_APPROVAL',
          },
          readTools: [],
          writeTools: [],
          prompts: [],
          setupGuides: {
            connectorUrl: '<API_BASE_URL>/mcp',
            claudeCodeCommand: 'claude mcp add iqama <API_BASE_URL>/mcp',
            claudeProjectName: 'Masjid al-Sahaba',
            claudeProjectSystemPrompt: 'Manage iqama times',
          },
        }),
      ),
      http.post(`${BASE_URL}/api/v1/partner/admin/masjid/publish`, () => {
        publishedCalled = true;
        return HttpResponse.json({
          id: 7,
          name: 'Masjid al-Sahaba',
          slug: 'masjid-al-sahaba',
          latitude: 49.26,
          longitude: -122.77,
          timezone: 'America/Vancouver',
          status: 'ACTIVE',
        });
      }),
    );

    render(
      <MemoryRouter>
        <AdminAuthGate>
          <SetupWizardPage />
        </AdminAuthGate>
      </MemoryRouter>,
    );

    await screen.findByRole('heading', { name: 'Configure iqama rules' });

    // Select a simple preset before saving.
    await user.click(screen.getByRole('button', { name: /15 minutes after Azan/ }));
    expect(screen.getByRole('button', { name: /15 minutes after Azan/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // Save rules & advance to Preview
    await user.click(screen.getByRole('button', { name: 'Save rules & preview' }));
    await screen.findByRole('heading', { name: 'Preview live updates' });
    expect(screen.getByRole('tab', { name: 'Phone view' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Masjid TV view' })).toBeInTheDocument();
    expect(screen.getByText(/\/masjid-al-sahaba/)).toBeInTheDocument();

    // Advance to Publish
    await user.click(screen.getByRole('button', { name: 'Continue to publish' }));
    await screen.findByRole('heading', { name: 'Publish your masjid' });

    await user.click(screen.getByRole('button', { name: 'Publish masjid' }));
    await waitFor(() =>
      expect(screen.getByText('Masjid al-Sahaba is now published')).toBeInTheDocument(),
    );
    expect(publishedCalled).toBe(true);
    expect(screen.getByText('Public link')).toBeInTheDocument();
    expect(screen.getByText('TV widget link')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy public prayer page URL' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Copy TV and website widget URL' }),
    ).toBeInTheDocument();
  });
});
