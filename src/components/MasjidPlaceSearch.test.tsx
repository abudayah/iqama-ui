import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { MasjidPlaceSearch } from './MasjidPlaceSearch';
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

describe('MasjidPlaceSearch', () => {
  it('searches by masjid name and fills details including websiteUrl on selection', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    server.use(
      http.post(`${BASE_URL}/api/v1/places/autocomplete`, () =>
        HttpResponse.json({
          predictions: [
            {
              placeId: 'ChIJ-masjid-1',
              name: 'Masjid al-Hidayah',
              secondaryText: '2626 Kingsway Ave, Port Coquitlam, BC',
              description: 'Masjid al-Hidayah, 2626 Kingsway Ave, Port Coquitlam, BC',
            },
          ],
        }),
      ),
      http.get(`${BASE_URL}/api/v1/places/ChIJ-masjid-1`, () =>
        HttpResponse.json({
          placeId: 'ChIJ-masjid-1',
          name: 'Masjid al-Hidayah',
          address: '2626 Kingsway Ave, Port Coquitlam, BC V3C 1T7',
          latitude: 49.265205,
          longitude: -122.7789,
          websiteUrl: 'https://theisbc.ca',
          timezone: 'America/Vancouver',
        }),
      ),
    );

    render(<MasjidPlaceSearch onSelect={onSelect} />);

    const input = screen.getByRole('combobox');
    await user.type(input, 'Masjid al-Hidayah');

    const option = await screen.findByRole('option', { name: /Masjid al-Hidayah/i });
    await user.click(option);

    await waitFor(() =>
      expect(onSelect).toHaveBeenCalledWith({
        placeId: 'ChIJ-masjid-1',
        name: 'Masjid al-Hidayah',
        address: '2626 Kingsway Ave, Port Coquitlam, BC V3C 1T7',
        latitude: 49.265205,
        longitude: -122.7789,
        websiteUrl: 'https://theisbc.ca',
        timezone: 'America/Vancouver',
        source: 'google',
      }),
    );

    expect(screen.getByText('Filled from Google Maps: Masjid al-Hidayah')).toBeInTheDocument();
  });

  it('supports keyboard navigation and Escape to close', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    server.use(
      http.post(`${BASE_URL}/api/v1/places/autocomplete`, () =>
        HttpResponse.json({
          predictions: [
            {
              placeId: 'ChIJ-1',
              name: 'Masjid One',
              secondaryText: '100 First St',
              description: 'Masjid One, 100 First St',
            },
          ],
        }),
      ),
    );

    render(<MasjidPlaceSearch onSelect={onSelect} />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'Masjid');

    await screen.findByRole('listbox');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
