import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MasjidSwitcherModal } from './MasjidSwitcherModal';
import { resetUserLocationCache } from '../hooks/useUserLocation';
import { CONFIG_KEYS, type PublicMasjid } from '../types/index';

const masjids: PublicMasjid[] = [
  {
    id: 1,
    name: 'Masjid Al-Hidayah',
    slug: 'masjid-al-hidayah',
    address: '2626 Kingsway Ave, Port Coquitlam, BC',
    latitude: 49.2628,
    longitude: -122.7789,
    timezone: 'America/Vancouver',
    logoUrl: 'https://cdn.example.com/hidayah.png',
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
    logoUrl: null,
  },
];

describe('MasjidSwitcherModal', () => {
  const originalGeolocation = navigator.geolocation;

  beforeEach(() => {
    localStorage.setItem(CONFIG_KEYS.BASE_URL, 'https://api.example.com');
    resetUserLocationCache();
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'geolocation', {
      value: originalGeolocation,
      configurable: true,
    });
  });

  it('pins the nearest masjid on top with a "Nearest" badge when geolocation succeeds', () => {
    Object.defineProperty(navigator, 'geolocation', {
      value: {
        getCurrentPosition: (success: PositionCallback) => {
          success({
            coords: {
              latitude: 49.134,
              longitude: -122.847,
              accuracy: 10,
              altitude: null,
              altitudeAccuracy: null,
              heading: null,
              speed: null,
              toJSON: () => ({}),
            },
            timestamp: Date.now(),
            toJSON: () => ({}),
          });
        },
      },
      configurable: true,
    });

    const onSelect = vi.fn();
    const onClose = vi.fn();

    render(
      <MasjidSwitcherModal
        open={true}
        masjids={masjids}
        loading={false}
        error={null}
        activeMasjidSlug="masjid-al-hidayah"
        onSelect={onSelect}
        onRetry={vi.fn()}
        onClose={onClose}
      />,
    );

    const items = screen.getAllByRole('listitem');
    expect(items[0]?.textContent).toContain('Masjid Al-Noor');
    expect(items[0]?.textContent).toContain('Nearest');
    expect(items[0]?.textContent).toContain('13525 72 Ave, Surrey, BC');
    expect(items[1]?.textContent).toContain('Masjid Al-Hidayah');

    fireEvent.click(screen.getByRole('button', { name: /Masjid Al-Noor/i }));
    expect(onSelect).toHaveBeenCalledWith(masjids[1]);
    expect(onClose).toHaveBeenCalled();
  });

  it('falls back cleanly when geolocation is denied and closes on Escape', () => {
    Object.defineProperty(navigator, 'geolocation', {
      value: {
        getCurrentPosition: (_s: PositionCallback, error?: PositionErrorCallback) => {
          error?.({
            code: 1,
            PERMISSION_DENIED: 1,
            POSITION_UNAVAILABLE: 2,
            TIMEOUT: 3,
            message: 'Denied',
          });
        },
      },
      configurable: true,
    });

    const onClose = vi.fn();

    render(
      <MasjidSwitcherModal
        open={true}
        masjids={masjids}
        loading={false}
        error={null}
        activeMasjidSlug="masjid-al-hidayah"
        onSelect={vi.fn()}
        onRetry={vi.fn()}
        onClose={onClose}
      />,
    );

    expect(screen.queryByText('Nearest')).not.toBeInTheDocument();
    expect(screen.getByText(/Location access off/i)).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});
