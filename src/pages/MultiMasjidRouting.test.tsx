import { describe, it, expect, beforeAll, afterEach, afterAll, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { PrayerViewerPage } from './PrayerViewerPage';
import { WidgetPage } from './WidgetPage';
import { HowToPage } from './HowToPage';
import { SignupPage } from './SignupPage';
import { resetMasjidsCache } from '../hooks/useMasjids';
import { resetUserLocationCache } from '../hooks/useUserLocation';
import { CONFIG_KEYS, type DailySchedule, type PublicMasjid } from '../types/index';

const BASE_URL = 'https://api.example.com';

const masjids: PublicMasjid[] = [
  {
    id: 1,
    name: 'Masjid Al-Hidayah',
    slug: 'masjid-al-hidayah',
    address: '2626 Kingsway Ave, Port Coquitlam, BC',
    latitude: 49.2628,
    longitude: -122.7789,
    timezone: 'America/Vancouver',
    isDefault: true,
  },
  {
    id: 2,
    name: 'Masjid Al-Noor',
    slug: 'masjid-al-noor',
    address: '13525 72 Ave, Surrey, BC',
    latitude: 49.1338,
    longitude: -122.8473,
    timezone: 'America/Vancouver',
  },
];

function makeSchedule(date: string, fajrIqama: string): DailySchedule {
  return {
    date,
    timezone: 'America/Vancouver',
    hijri_date: 'Rajab 15, 1446',
    hijri_day: 15,
    hijri_month: 7,
    day_of_week: 'Wednesday',
    is_dst: false,
    fajr: { azan: '05:30', iqama: fajrIqama },
    sunrise: '07:00',
    dhuhr: { azan: '12:15', iqama: '12:30' },
    asr: { azan: '15:30', iqama: '15:45' },
    maghrib: { azan: '17:45', iqama: '17:50' },
    isha: { azan: '19:15', iqama: '19:30' },
    metadata: { calculation_method: 'NorthAmerica', has_overrides: false },
  };
}

const server = setupServer();

beforeAll(() => {
  server.listen();
  if (!window.matchMedia) {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
  }
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(CONFIG_KEYS.BASE_URL, BASE_URL);
  resetMasjidsCache();
  resetUserLocationCache();
});

function renderAt(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/" element={<PrayerViewerPage />} />
        <Route path="/widget" element={<WidgetPage />} />
        <Route path="/widget/:masjidSlug" element={<WidgetPage />} />
        <Route path="/how-to" element={<HowToPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/:masjidSlug" element={<PrayerViewerPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Multi-masjid routing & persistence', () => {
  it('loads default masjid on /, opens switcher from footer, and saves selected masjid to localStorage', async () => {
    const requestedMasjids: Array<string | null> = [];
    server.use(
      http.get(`${BASE_URL}/api/v1/masjids`, () => HttpResponse.json(masjids)),
      http.get(`${BASE_URL}/api/v1/schedule`, ({ request }) => {
        const url = new URL(request.url);
        const masjid = url.searchParams.get('masjid');
        requestedMasjids.push(masjid);
        const date = url.searchParams.get('date') ?? '2026-01-01';
        return HttpResponse.json(
          makeSchedule(date, masjid === 'masjid-al-noor' ? '06:00' : '05:45'),
        );
      }),
    );

    renderAt('/');

    const switcherTrigger = await screen.findByRole('button', {
      name: /Change masjid \(currently Masjid Al-Hidayah\)/i,
    });
    fireEvent.click(switcherTrigger);

    const noorOption = await screen.findByRole('button', { name: /Masjid Al-Noor/i });
    fireEvent.click(noorOption);

    await waitFor(() => {
      expect(localStorage.getItem(CONFIG_KEYS.SELECTED_MASJID_SLUG)).toBe('masjid-al-noor');
    });
    await waitFor(() => {
      expect(requestedMasjids).toContain('masjid-al-noor');
    });
  });

  it('displays a shared /:masjidSlug route without overwriting localStorage', async () => {
    localStorage.setItem(CONFIG_KEYS.SELECTED_MASJID_SLUG, 'masjid-al-hidayah');

    server.use(
      http.get(`${BASE_URL}/api/v1/masjids`, () => HttpResponse.json(masjids)),
      http.get(`${BASE_URL}/api/v1/schedule`, ({ request }) => {
        const date = new URL(request.url).searchParams.get('date') ?? '2026-01-01';
        return HttpResponse.json(makeSchedule(date, '06:00'));
      }),
    );

    renderAt('/masjid-al-noor');

    await screen.findByRole('button', { name: /Change masjid \(currently Masjid Al-Noor\)/i });
    expect(localStorage.getItem(CONFIG_KEYS.SELECTED_MASJID_SLUG)).toBe('masjid-al-hidayah');
  });

  it('keeps /widget pinned to default masjid even when localStorage has another masjid', async () => {
    localStorage.setItem(CONFIG_KEYS.SELECTED_MASJID_SLUG, 'masjid-al-noor');
    const seenMasjids: Array<string | null> = [];

    server.use(
      http.get(`${BASE_URL}/api/v1/masjids`, () => HttpResponse.json(masjids)),
      http.get(`${BASE_URL}/api/v1/schedule`, ({ request }) => {
        const url = new URL(request.url);
        seenMasjids.push(url.searchParams.get('masjid'));
        return HttpResponse.json(
          makeSchedule(url.searchParams.get('date') ?? '2026-01-01', '05:45'),
        );
      }),
    );

    renderAt('/widget');

    await screen.findByText('Masjid Al-Hidayah');
    expect(seenMasjids.every((m) => m === null)).toBe(true);
    expect(screen.queryByRole('button', { name: /Change masjid/i })).not.toBeInTheDocument();
  });

  it('loads the requested masjid on /widget/:masjidSlug non-interactively', async () => {
    const seenMasjids: Array<string | null> = [];

    server.use(
      http.get(`${BASE_URL}/api/v1/masjids`, () => HttpResponse.json(masjids)),
      http.get(`${BASE_URL}/api/v1/schedule`, ({ request }) => {
        const url = new URL(request.url);
        seenMasjids.push(url.searchParams.get('masjid'));
        return HttpResponse.json(
          makeSchedule(url.searchParams.get('date') ?? '2026-01-01', '06:00'),
        );
      }),
    );

    renderAt('/widget/masjid-al-noor');

    await screen.findByText('Masjid Al-Noor');
    expect(seenMasjids).toContain('masjid-al-noor');
    expect(screen.queryByRole('button', { name: /Change masjid/i })).not.toBeInTheDocument();
  });

  it('shows a not-found alert for an unknown masjid slug', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/masjids`, () => HttpResponse.json(masjids)),
      http.get(`${BASE_URL}/api/v1/schedule`, () =>
        HttpResponse.json({ message: 'Not found' }, { status: 404 }),
      ),
    );

    renderAt('/unknown-masjid');

    await screen.findByText('Masjid not found');
  });

  it('matches /how-to before /:masjidSlug and does not trigger masjid-not-found', async () => {
    renderAt('/how-to');

    await screen.findByRole('heading', {
      level: 1,
      name: /^Welcome$/i,
    });
    expect(screen.queryByText('Masjid not found')).not.toBeInTheDocument();
  });

  it('matches /signup before /:masjidSlug and does not trigger masjid-not-found', async () => {
    renderAt('/signup');

    await screen.findByRole('heading', {
      level: 1,
      name: /Request access/i,
    });
    expect(screen.queryByText('Masjid not found')).not.toBeInTheDocument();
  });
});
