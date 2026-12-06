import { useCallback, useEffect, useState } from 'react';
import type { GeoCoords } from '../logic/masjid-distance';

export type LocationStatus = 'idle' | 'loading' | 'granted' | 'denied' | 'unavailable';

let cachedCoords: GeoCoords | null = null;

export function resetUserLocationCache(): void {
  cachedCoords = null;
}

export function useUserLocation(enabled: boolean) {
  const [coords, setCoords] = useState<GeoCoords | null>(() => cachedCoords);
  const [status, setStatus] = useState<LocationStatus>(() => (cachedCoords ? 'granted' : 'idle'));

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('unavailable');
      return;
    }

    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next: GeoCoords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        cachedCoords = next;
        setCoords(next);
        setStatus('granted');
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setStatus('denied');
        } else {
          setStatus('unavailable');
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 8_000,
        maximumAge: 5 * 60 * 1_000,
      },
    );
  }, []);

  useEffect(() => {
    if (!enabled) return;
    if (cachedCoords) {
      setCoords(cachedCoords);
      setStatus('granted');
      return;
    }
    if (status === 'idle') {
      requestLocation();
    }
  }, [enabled, status, requestLocation]);

  return { coords, status, requestLocation };
}
