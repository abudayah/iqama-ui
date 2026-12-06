import { describe, it, expect, beforeAll, afterEach, afterAll, beforeEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { fetchPublicMasjids } from './masjid-service';
import { CONFIG_KEYS, type PublicMasjid } from '../types/index';

const BASE_URL = 'https://api.example.com';

const fixtureMasjids: PublicMasjid[] = [
  {
    id: 1,
    name: 'Masjid Al-Hidayah',
    slug: 'masjid-al-hidayah',
    address: '2626 Kingsway Ave, Port Coquitlam, BC',
    latitude: 49.2628,
    longitude: -122.7789,
    timezone: 'America/Vancouver',
    logoUrl: '/logos/hidayah.png',
    isDefault: true,
  },
];

const server = setupServer();

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

beforeEach(() => {
  localStorage.setItem(CONFIG_KEYS.BASE_URL, BASE_URL);
});

describe('fetchPublicMasjids', () => {
  it('fetches the public masjid directory from /api/v1/masjids', async () => {
    server.use(http.get(`${BASE_URL}/api/v1/masjids`, () => HttpResponse.json(fixtureMasjids)));

    const result = await fetchPublicMasjids();
    expect(result).toEqual(fixtureMasjids);
  });
});
