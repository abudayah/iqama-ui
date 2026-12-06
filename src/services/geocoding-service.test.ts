import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { geocodeAddress } from './geocoding-service';

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('geocodeAddress', () => {
  it('resolves coordinates from Photon when available', async () => {
    server.use(
      http.get('https://photon.komoot.io/api/', ({ request }) => {
        const q = new URL(request.url).searchParams.get('q');
        expect(q).toBe('5768 203 St, Langley, BC V3A 1W3');
        return HttpResponse.json({
          type: 'FeatureCollection',
          features: [
            {
              geometry: { coordinates: [-122.659775, 49.1072228] },
              properties: {
                housenumber: '5768',
                street: '203 Street',
                city: 'Langley City',
                state: 'BC',
                postcode: 'V3A 1W3',
                country: 'Canada',
              },
            },
          ],
        });
      }),
    );

    const result = await geocodeAddress('5768 203 St, Langley, BC V3A 1W3');
    expect(result).toEqual({
      latitude: 49.107223,
      longitude: -122.659775,
      displayName: '5768 203 Street, Langley City, BC, V3A 1W3, Canada',
    });
  });

  it('falls back to Nominatim when Photon fails or returns no features', async () => {
    server.use(
      http.get('https://photon.komoot.io/api/', () => new HttpResponse(null, { status: 503 })),
      http.get('https://nominatim.openstreetmap.org/search', () =>
        HttpResponse.json([
          {
            lat: '49.2827291',
            lon: '-123.1207375',
            display_name: '123 Main Street, Vancouver, BC, Canada',
          },
        ]),
      ),
    );

    const result = await geocodeAddress('123 Main St, Vancouver');
    expect(result).toEqual({
      latitude: 49.282729,
      longitude: -123.120738,
      displayName: '123 Main Street, Vancouver, BC, Canada',
    });
  });

  it('returns null when both providers find no matches', async () => {
    server.use(
      http.get('https://photon.komoot.io/api/', () =>
        HttpResponse.json({ type: 'FeatureCollection', features: [] }),
      ),
      http.get('https://nominatim.openstreetmap.org/search', () => HttpResponse.json([])),
    );

    const result = await geocodeAddress('xyznonexistentplace99999');
    expect(result).toBeNull();
  });

  it('returns null without making a request for very short input', async () => {
    const result = await geocodeAddress('ab');
    expect(result).toBeNull();
  });

  it('throws a clear error when both providers fail', async () => {
    server.use(
      http.get('https://photon.komoot.io/api/', () => new HttpResponse(null, { status: 503 })),
      http.get(
        'https://nominatim.openstreetmap.org/search',
        () => new HttpResponse(null, { status: 502 }),
      ),
    );

    await expect(geocodeAddress('123 Main St, Vancouver')).rejects.toThrow(
      'Geocoding lookup failed (HTTP 503).',
    );
  });
});
