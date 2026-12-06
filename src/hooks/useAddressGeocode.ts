import { useCallback, useEffect, useRef, useState } from 'react';
import { geocodeAddress, type GeocodeResult } from '../services/geocoding-service';

interface UseAddressGeocodeOptions {
  /** Current address field value. */
  address: string;
  /** Whether the user has edited the address (prevents auto-lookup on initial form hydration). */
  dirty: boolean;
  /** Called when coordinates are resolved. */
  onResolve: (result: GeocodeResult) => void;
  /** Debounce delay in ms before auto-looking up after typing stops. */
  debounceMs?: number;
}

export function useAddressGeocode({
  address,
  dirty,
  onResolve,
  debounceMs = 700,
}: UseAddressGeocodeOptions) {
  const [lookingUp, setLookingUp] = useState(false);
  const [matchedName, setMatchedName] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const onResolveRef = useRef(onResolve);
  onResolveRef.current = onResolve;
  const abortRef = useRef<AbortController | null>(null);

  const runLookup = useCallback(async (query: string) => {
    const trimmed = query.trim();
    if (trimmed.length < 5) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLookingUp(true);
    setLookupError(null);
    setMatchedName(null);

    try {
      const result = await geocodeAddress(trimmed, controller.signal);
      if (controller.signal.aborted) return;
      if (result) {
        onResolveRef.current(result);
        setMatchedName(result.displayName);
      } else {
        setLookupError(
          'No matching coordinates found for this address. You can enter latitude and longitude manually.',
        );
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setLookupError(
        err instanceof Error
          ? `${err.message} You can enter latitude and longitude manually.`
          : 'Unable to look up coordinates. You can enter latitude and longitude manually.',
      );
    } finally {
      if (!controller.signal.aborted) setLookingUp(false);
    }
  }, []);

  useEffect(() => {
    if (!dirty) return;
    // Immediately abort any in-flight request when the address changes so a
    // slower response for the previous address can never overwrite coordinates.
    abortRef.current?.abort();
    const trimmed = address.trim();
    if (trimmed.length < 5) {
      setLookingUp(false);
      setMatchedName(null);
      setLookupError(null);
      return;
    }

    const timer = window.setTimeout(() => {
      void runLookup(trimmed);
    }, debounceMs);

    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [address, dirty, debounceMs, runLookup]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setLookingUp(false);
    setMatchedName(null);
    setLookupError(null);
  }, []);

  return {
    lookingUp,
    matchedName,
    lookupError,
    lookupNow: () => void runLookup(address),
    reset,
  };
}
