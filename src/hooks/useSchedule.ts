import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchScheduleForDate } from '../services/schedule-service';
import type { DailySchedule } from '../types/index';

const REVALIDATE_INTERVAL_MS = 5 * 60 * 1_000;

function isAbortError(err: unknown): boolean {
  const cause = (err as { cause?: unknown } | null)?.cause;
  return (
    (err instanceof DOMException && err.name === 'AbortError') ||
    (err instanceof Error && err.name === 'AbortError') ||
    (cause instanceof Error && cause.name === 'AbortError')
  );
}

export function useSchedule(date: string, masjidSlug?: string) {
  const [data, setData] = useState<DailySchedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const prevSlugRef = useRef<string | undefined>(masjidSlug);

  const load = useCallback(
    async (silent = false) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (!silent) {
        setLoading(true);
        setError(null);
      }
      try {
        const result = await fetchScheduleForDate(date, controller.signal, masjidSlug);
        if (controller.signal.aborted) return;
        setData(result);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted || isAbortError(err)) return;
        if (!silent) {
          setError(err instanceof Error ? err : new Error(String(err)));
        }
      } finally {
        if (!controller.signal.aborted && !silent) {
          setLoading(false);
        }
      }
    },
    [date, masjidSlug],
  );

  useEffect(() => {
    if (prevSlugRef.current !== masjidSlug) {
      prevSlugRef.current = masjidSlug;
      setData(null);
    }
    void load(false);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void load(true);
    };
    const onOnline = () => void load(true);
    const intervalId = window.setInterval(() => void load(true), REVALIDATE_INTERVAL_MS);

    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onOnline);

    return () => {
      abortRef.current?.abort();
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onOnline);
    };
  }, [load]);

  const refetch = useCallback(() => load(false), [load]);
  return { data, loading, error, refetch };
}
