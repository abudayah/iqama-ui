import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { autocompletePlaces, getPlaceDetails } from './places-service';
import { CONFIG_KEYS } from '../types/index';

const BASE_URL = 'https://api.example.com';
const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  localStorage.clear();
});
afterAll(() => server.close());
beforeEach(() => {
  localStorage.setItem(CONFIG_KEYS.BASE_URL, BASE_URL);
});

describe('places-service', () => {
  it('returns empty array for short queries without making network requests', async () => {
    const results = await autocompletePlaces('ab', 'token-1');
    expect(results).toEqual([]);
  });

  it('fetches Google Places predictions and details including websiteUrl', async () => {
    server.use(
      http.post(`${BASE_URL}/api/v1/places/autocomplete`, async ({ request }) => {
        const body = (await request.json()) as { query: string; sessionToken: string };
        expect(body).toEqual({ query: 'Masjid al-Hidayah', sessionToken: 'sess-123' });
        return HttpResponse.json({
          predictions: [
            {
              placeId: 'ChIJ123',
              name: 'Masjid al-Hidayah',
              secondaryText: '2626 Kingsway Ave, Port Coquitlam, BC',
              description: 'Masjid al-Hidayah, 2626 Kingsway Ave, Port Coquitlam, BC',
            },
          ],
        });
      }),
      http.get(`${BASE_URL}/api/v1/places/ChIJ123`, ({ request }) => {
        expect(new URL(request.url).searchParams.get('sessionToken')).toBe('sess-123');
        return HttpResponse.json({
          placeId: 'ChIJ123',
          name: 'Masjid al-Hidayah',
          address: '2626 Kingsway Ave, Port Coquitlam, BC V3C 1T7',
          latitude: 49.265205,
          longitude: -122.7789,
          websiteUrl: 'https://theisbc.ca',
          timezone: 'America/Vancouver',
        });
      }),
    );

    const predictions = await autocompletePlaces('Masjid al-Hidayah', 'sess-123');
    expect(predictions).toHaveLength(1);
    expect(predictions[0]?.source).toBe('google');

    const details = await getPlaceDetails(predictions[0]!, 'sess-123');
    expect(details).toEqual({
      placeId: 'ChIJ123',
      name: 'Masjid al-Hidayah',
      address: '2626 Kingsway Ave, Port Coquitlam, BC V3C 1T7',
      latitude: 49.265205,
      longitude: -122.7789,
      websiteUrl: 'https://theisbc.ca',
      timezone: 'America/Vancouver',
      source: 'google',
    });
  });

  it('falls back to OpenStreetMap Photon when engine returns 404 or 503', async () => {
    server.use(
      http.post(`${BASE_URL}/api/v1/places/autocomplete`, () =>
        HttpResponse.json({ message: 'Not configured' }, { status: 503 }),
      ),
      http.get('https://photon.komoot.io/api/', () =>
        HttpResponse.json({
          type: 'FeatureCollection',
          features: [
            {
              geometry: { coordinates: [-122.7789, 49.265205] },
              properties: {
                name: 'Masjid al-Hidayah',
                housenumber: '2626',
                street: 'Kingsway Ave',
                city: 'Port Coquitlam',
                state: 'BC',
              },
            },
          ],
        }),
      ),
    );

    const predictions = await autocompletePlaces('Masjid al-Hidayah', 'sess-456');
    expect(predictions).toHaveLength(1);
    expect(predictions[0]?.source).toBe('osm');

    const details = await getPlaceDetails(predictions[0]!, 'sess-456');
    expect(details).toMatchObject({
      name: 'Masjid al-Hidayah',
      address: '2626 Kingsway Ave, Port Coquitlam, BC',
      latitude: 49.265205,
      longitude: -122.7789,
      websiteUrl: null,
      source: 'osm',
    });
  });
});
