import { describe, it, expect } from 'vitest';
import {
  buildMasjidDirectionsUrl,
  haversineDistanceKm,
  rankMasjids,
  resolveMasjidLogoUrl,
} from './masjid-distance';
import type { PublicMasjid } from '../types/index';

const pocoMasjid: PublicMasjid = {
  id: 1,
  name: 'Masjid Al-Hidayah',
  slug: 'masjid-al-hidayah',
  address: '2626 Kingsway Ave, Port Coquitlam, BC',
  latitude: 49.2628,
  longitude: -122.7789,
  timezone: 'America/Vancouver',
  isDefault: true,
};

const burnabyMasjid: PublicMasjid = {
  id: 2,
  name: 'Al-Salaam Mosque',
  slug: 'al-salaam-mosque',
  address: '5060 Canada Way, Burnaby, BC',
  latitude: 49.2488,
  longitude: -122.9805,
  timezone: 'America/Vancouver',
};

const surreyMasjid: PublicMasjid = {
  id: 3,
  name: 'Masjid Al-Noor',
  slug: 'masjid-al-noor',
  address: '13525 72 Ave, Surrey, BC',
  latitude: 49.1338,
  longitude: -122.8473,
  timezone: 'America/Vancouver',
};

describe('haversineDistanceKm', () => {
  it('returns 0 for identical coordinates', () => {
    expect(
      haversineDistanceKm(
        { latitude: 49.2628, longitude: -122.7789 },
        { latitude: 49.2628, longitude: -122.7789 },
      ),
    ).toBeCloseTo(0, 5);
  });

  it('computes accurate distance between Port Coquitlam and Burnaby (~14.7 km)', () => {
    const d = haversineDistanceKm(
      { latitude: pocoMasjid.latitude, longitude: pocoMasjid.longitude },
      { latitude: burnabyMasjid.latitude, longitude: burnabyMasjid.longitude },
    );
    expect(d).toBeGreaterThan(14);
    expect(d).toBeLessThan(15.5);
  });
});

describe('rankMasjids', () => {
  it('pins default first and sorts others alphabetically when userCoords is null', () => {
    const ranked = rankMasjids([surreyMasjid, burnabyMasjid, pocoMasjid], null);
    expect(ranked.map((r) => r.masjid.slug)).toEqual([
      'masjid-al-hidayah',
      'al-salaam-mosque',
      'masjid-al-noor',
    ]);
    expect(ranked.every((r) => !r.isNearest && r.distanceKm === null)).toBe(true);
  });

  it('pins the nearest masjid at index 0 with isNearest=true when userCoords is provided', () => {
    // Near Surrey
    const ranked = rankMasjids([pocoMasjid, burnabyMasjid, surreyMasjid], {
      latitude: 49.135,
      longitude: -122.85,
    });
    expect(ranked[0]?.masjid.slug).toBe('masjid-al-noor');
    expect(ranked[0]?.isNearest).toBe(true);
    expect(ranked[0]?.distanceKm).toBeLessThan(1);
    expect(ranked[1]?.isNearest).toBe(false);
    expect(ranked[2]?.isNearest).toBe(false);
  });

  it('places masjids with invalid coordinates at the end', () => {
    const noCoords: PublicMasjid = { ...burnabyMasjid, latitude: 0, longitude: 0 };
    const ranked = rankMasjids([noCoords, pocoMasjid], { latitude: 49.26, longitude: -122.78 });
    expect(ranked[0]?.masjid.slug).toBe('masjid-al-hidayah');
    expect(ranked[0]?.isNearest).toBe(true);
    expect(ranked[1]?.masjid.slug).toBe('al-salaam-mosque');
    expect(ranked[1]?.distanceKm).toBeNull();
  });
});

describe('resolveMasjidLogoUrl', () => {
  it('returns null when logoUrl is empty', () => {
    expect(resolveMasjidLogoUrl(null, 'https://api.example.com')).toBeNull();
  });

  it('keeps absolute URLs unchanged', () => {
    expect(
      resolveMasjidLogoUrl('https://cdn.example.com/logo.png', 'https://api.example.com'),
    ).toBe('https://cdn.example.com/logo.png');
  });

  it('resolves relative paths against API baseUrl', () => {
    expect(resolveMasjidLogoUrl('/uploads/logo.png', 'https://api.example.com')).toBe(
      'https://api.example.com/uploads/logo.png',
    );
  });
});

describe('buildMasjidDirectionsUrl', () => {
  it('uses address when available', () => {
    const url = buildMasjidDirectionsUrl(surreyMasjid);
    expect(url).toContain('google.com/maps/search');
    expect(url).toContain(encodeURIComponent('Masjid Al-Noor, 13525 72 Ave, Surrey, BC'));
  });

  it('falls back to coordinates when address is missing', () => {
    const url = buildMasjidDirectionsUrl({ ...surreyMasjid, address: null });
    expect(url).toContain(`${surreyMasjid.latitude},${surreyMasjid.longitude}`);
  });
});
