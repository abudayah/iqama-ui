import { useState, useEffect, useCallback } from 'react';
import { fetchPublicMasjids } from '../services/masjid-service';
import type { PublicMasjid } from '../types/index';

let cachedMasjids: PublicMasjid[] | null = null;

export function resetMasjidsCache(): void {
  cachedMasjids = null;
}

export function useMasjids() {
  const [masjids, setMasjids] = useState<PublicMasjid[]>(() => cachedMasjids ?? []);
  const [loading, setLoading] = useState(() => cachedMasjids === null);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchPublicMasjids(signal);
      if (signal?.aborted) return;
      const safeList = Array.isArray(list) ? list : [];
      cachedMasjids = safeList;
      setMasjids(safeList);
      setError(null);
    } catch (err) {
      if (signal?.aborted) return;
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (cachedMasjids !== null) return;
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const refetch = useCallback(() => {
    cachedMasjids = null;
    return load();
  }, [load]);

  return { masjids, loading, error, refetch };
}
