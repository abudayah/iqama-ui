export interface GeocodeResult {
  latitude: number;
  longitude: number;
  displayName: string;
}

export interface PhotonPlaceResult {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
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

/**
 * Searches OpenStreetMap Photon for up to `limit` places matching a name or address.
 * Used as a free fallback when Google Places is not configured on the engine.
 */
export async function searchPlacesWithPhoton(
  query: string,
  limit = 5,
  signal?: AbortSignal,
): Promise<PhotonPlaceResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 3) return [];

  const url = `${PHOTON_ENDPOINT}?limit=${limit}&q=${encodeURIComponent(trimmed)}`;
  const response = await fetch(url, {
    ...(signal ? { signal } : {}),
  });
  if (!response.ok) {
    throw new Error(`Place search failed (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as PhotonResponse;
  const features = data.features ?? [];
  const results: PhotonPlaceResult[] = [];

  for (let i = 0; i < features.length; i += 1) {
    const feature = features[i];
    const coords = feature?.geometry?.coordinates;
    if (!coords || coords.length < 2) continue;
    const [longitude, latitude] = coords;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;

    const props = feature?.properties;
    const address = formatPhotonDisplayName(props, trimmed);
    const name = props?.name?.trim() || address.split(',')[0]?.trim() || trimmed;
    results.push({
      id: `osm-${i}-${latitude.toFixed(5)}-${longitude.toFixed(5)}`,
      name,
      address,
      latitude: Number(latitude.toFixed(6)),
      longitude: Number(longitude.toFixed(6)),
    });
  }

  return results;
}
