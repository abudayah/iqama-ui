import type { PublicMasjid } from '../types/index';

export interface GeoCoords {
  latitude: number;
  longitude: number;
}

export interface RankedMasjid {
  masjid: PublicMasjid;
  distanceKm: number | null;
  isNearest: boolean;
}

const EARTH_RADIUS_KM = 6371;
const DEFAULT_DIRECTIONS_URL = 'https://maps.app.goo.gl/UFtWUajt1Q4Xib3B8';

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function hasValidCoords(
  lat: number | null | undefined,
  lon: number | null | undefined,
): boolean {
  return (
    typeof lat === 'number' &&
    typeof lon === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180 &&
    !(lat === 0 && lon === 0)
  );
}

/**
 * Great-circle distance in kilometers between two WGS84 coordinates.
 */
export function haversineDistanceKm(a: GeoCoords, b: GeoCoords): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon * sinLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
  return EARTH_RADIUS_KM * c;
}

/**
 * Ranks masjids for display in the switcher.
 *
 * - When `userCoords` is provided, computes distance for every masjid with valid
 *   coordinates, sorts ascending by distance (masjids without coords at the end),
 *   and pins the closest masjid at index 0 with `isNearest: true`.
 * - When `userCoords` is null, places the default masjid first (if any) and sorts
 *   the remaining masjids alphabetically by name.
 */
export function rankMasjids(masjids: PublicMasjid[], userCoords: GeoCoords | null): RankedMasjid[] {
  if (masjids.length === 0) return [];

  if (!userCoords || !hasValidCoords(userCoords.latitude, userCoords.longitude)) {
    const sorted = [...masjids].sort((a, b) => {
      if (a.isDefault && !b.isDefault) return -1;
      if (!a.isDefault && b.isDefault) return 1;
      return a.name.localeCompare(b.name);
    });
    return sorted.map((masjid) => ({ masjid, distanceKm: null, isNearest: false }));
  }

  const withDistances = masjids.map((masjid) => ({
    masjid,
    distanceKm: hasValidCoords(masjid.latitude, masjid.longitude)
      ? haversineDistanceKm(userCoords, {
          latitude: masjid.latitude,
          longitude: masjid.longitude,
        })
      : null,
  }));

  withDistances.sort((a, b) => {
    if (a.distanceKm !== null && b.distanceKm !== null) {
      if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm;
      return a.masjid.name.localeCompare(b.masjid.name);
    }
    if (a.distanceKm !== null) return -1;
    if (b.distanceKm !== null) return 1;
    return a.masjid.name.localeCompare(b.masjid.name);
  });

  const firstHasDistance = withDistances[0]?.distanceKm !== null;
  return withDistances.map((item, idx) => ({
    masjid: item.masjid,
    distanceKm: item.distanceKm,
    isNearest: firstHasDistance && idx === 0,
  }));
}

/**
 * Resolves a masjid logo URL against the API base URL.
 */
export function resolveMasjidLogoUrl(
  logoUrl: string | null | undefined,
  baseUrl: string,
): string | null {
  if (!logoUrl) return null;
  if (logoUrl.startsWith('http://') || logoUrl.startsWith('https://')) {
    return logoUrl;
  }
  try {
    return new URL(logoUrl, baseUrl || window.location.origin).toString();
  } catch {
    return null;
  }
}

/**
 * Builds a Google Maps directions URL for the active masjid, falling back to
 * the default Masjid Al-Hidayah link if no address or coordinates are present.
 */
export function buildMasjidDirectionsUrl(masjid: PublicMasjid | null | undefined): string {
  if (!masjid) return DEFAULT_DIRECTIONS_URL;
  if (masjid.address && masjid.address.trim()) {
    const query = encodeURIComponent(`${masjid.name}, ${masjid.address}`);
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  }
  if (hasValidCoords(masjid.latitude, masjid.longitude)) {
    return `https://www.google.com/maps/search/?api=1&query=${masjid.latitude},${masjid.longitude}`;
  }
  return DEFAULT_DIRECTIONS_URL;
}
