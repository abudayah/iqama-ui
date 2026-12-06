export interface GeocodeResult {
  latitude: number;
  longitude: number;
  displayName: string;
}

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    name?: string;
    housenumber?: string;
    street?: string;
    city?: string;
    state?: string;
    postcode?: string;
    country?: string;
  };
}

interface PhotonResponse {
  features?: PhotonFeature[];
}

interface NominatimHit {
  lat: string;
  lon: string;
  display_name?: string;
}

const PHOTON_ENDPOINT = 'https://photon.komoot.io/api/';
const NOMINATIM_ENDPOINT = 'https://nominatim.openstreetmap.org/search';

function formatPhotonDisplayName(props: PhotonFeature['properties'], fallback: string): string {
  if (!props) return fallback;
  const streetLine = [props.housenumber, props.street].filter(Boolean).join(' ');
  const parts = [
    streetLine || props.name,
    props.city,
    props.state,
    props.postcode,
    props.country,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : fallback;
}

async function geocodeWithPhoton(
  query: string,
  signal?: AbortSignal,
): Promise<GeocodeResult | null> {
  const url = `${PHOTON_ENDPOINT}?limit=1&q=${encodeURIComponent(query)}`;
  const response = await fetch(url, {
    ...(signal ? { signal } : {}),
  });
  if (!response.ok) {
    throw new Error(`Geocoding lookup failed (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as PhotonResponse;
  const feature = data.features?.[0];
  const coords = feature?.geometry?.coordinates;
  if (!coords || coords.length < 2) return null;

  const [longitude, latitude] = coords;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  return {
    latitude: Number(latitude.toFixed(6)),
    longitude: Number(longitude.toFixed(6)),
    displayName: formatPhotonDisplayName(feature?.properties, query),
  };
}

async function geocodeWithNominatim(
  query: string,
  signal?: AbortSignal,
): Promise<GeocodeResult | null> {
  const url = `${NOMINATIM_ENDPOINT}?format=json&limit=1&q=${encodeURIComponent(query)}`;
  const response = await fetch(url, {
    ...(signal ? { signal } : {}),
  });
  if (!response.ok) {
    throw new Error(`Geocoding lookup failed (HTTP ${response.status}).`);
  }

  const results = (await response.json()) as NominatimHit[];
  const first = results[0];
  if (!first) return null;

  const latitude = Number(first.lat);
  const longitude = Number(first.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  return {
    latitude: Number(latitude.toFixed(6)),
    longitude: Number(longitude.toFixed(6)),
    displayName: first.display_name ?? query,
  };
}

/**
 * Looks up latitude and longitude for a street address.
 * Uses OpenStreetMap Photon first (fast, browser-friendly CORS), with Nominatim as fallback.
 * Returns `null` when no matching location is found.
 */
export async function geocodeAddress(
  address: string,
  signal?: AbortSignal,
): Promise<GeocodeResult | null> {
  const query = address.trim();
  if (query.length < 3) return null;

  let primaryError: unknown = null;
  try {
    const photonResult = await geocodeWithPhoton(query, signal);
    if (photonResult) return photonResult;
  } catch (err) {
    if (signal?.aborted) throw err;
    primaryError = err;
  }

  try {
    const nominatimResult = await geocodeWithNominatim(query, signal);
    if (nominatimResult) return nominatimResult;
    return null;
  } catch (err) {
    if (signal?.aborted) throw err;
    throw primaryError instanceof Error ? primaryError : err;
  }
}
