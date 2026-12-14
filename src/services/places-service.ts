import { apiFetch } from '../api/api-client';
import { ApiError } from '../api/errors';
import { searchPlacesWithPhoton } from './geocoding-service';

export interface PlacePrediction {
  placeId: string;
  name: string;
  secondaryText: string;
  description: string;
  source: 'google' | 'osm';
  fallbackCoords?: {
    latitude: number;
    longitude: number;
    address: string;
  };
}

export interface PlaceDetails {
  placeId: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  websiteUrl?: string | null;
  timezone?: string | null;
  source: 'google' | 'osm';
}

interface AutocompleteApiResponse {
  predictions: Array<{
    placeId: string;
    name: string;
    secondaryText?: string;
    description: string;
  }>;
}

interface PlaceDetailsApiResponse {
  placeId: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  websiteUrl?: string | null;
  timezone?: string | null;
}

/**
 * Searches for masjids or street addresses via `iqama-engine` Google Places proxy.
 * Automatically falls back to OpenStreetMap Photon if the engine does not have
 * Google Places configured (404 / 501 / 503).
 */
export async function autocompletePlaces(
  query: string,
  sessionToken: string,
  signal?: AbortSignal,
): Promise<PlacePrediction[]> {
  const trimmed = query.trim();
  if (trimmed.length < 3) return [];

  try {
    const data = await apiFetch<AutocompleteApiResponse>('/api/v1/places/autocomplete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: trimmed, sessionToken }),
      ...(signal ? { signal } : {}),
    });

    return (data.predictions ?? []).map((item) => ({
      placeId: item.placeId,
      name: item.name,
      secondaryText: item.secondaryText ?? '',
      description: item.description,
      source: 'google',
    }));
  } catch (err) {
    if (signal?.aborted) throw err;
    if (
      err instanceof ApiError &&
      (err.status === 404 || err.status === 501 || err.status === 503)
    ) {
      const osmResults = await searchPlacesWithPhoton(trimmed, 5, signal);
      return osmResults.map((item) => ({
        placeId: item.id,
        name: item.name,
        secondaryText: item.address,
        description: item.address,
        source: 'osm',
        fallbackCoords: {
          latitude: item.latitude,
          longitude: item.longitude,
          address: item.address,
        },
      }));
    }
    throw err;
  }
}

/**
 * Fetches full place details (coordinates, formatted address, and optional websiteUrl)
 * for a selected prediction.
 */
export async function getPlaceDetails(
  prediction: PlacePrediction,
  sessionToken: string,
  signal?: AbortSignal,
): Promise<PlaceDetails> {
  if (prediction.source === 'osm' && prediction.fallbackCoords) {
    return {
      placeId: prediction.placeId,
      name: prediction.name,
      address: prediction.fallbackCoords.address,
      latitude: prediction.fallbackCoords.latitude,
      longitude: prediction.fallbackCoords.longitude,
      websiteUrl: null,
      source: 'osm',
    };
  }

  const url = `/api/v1/places/${encodeURIComponent(prediction.placeId)}?sessionToken=${encodeURIComponent(sessionToken)}`;
  const data = await apiFetch<PlaceDetailsApiResponse>(url, signal ? { signal } : undefined);
  return {
    ...data,
    source: 'google',
  };
}
