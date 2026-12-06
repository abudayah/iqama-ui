import { DailySchedule } from '../types/index';
import { apiFetch } from '../api/api-client';

export async function fetchScheduleForDate(
  date: string,
  signal?: AbortSignal,
  masjidSlug?: string,
): Promise<DailySchedule> {
  const params = new URLSearchParams({ date });
  if (masjidSlug) {
    params.set('masjid', masjidSlug);
  }
  return apiFetch<DailySchedule>(
    `/api/v1/schedule?${params.toString()}`,
    signal ? { signal } : undefined,
  );
}

export async function fetchScheduleForRange(
  start: string,
  end: string,
  signal?: AbortSignal,
): Promise<DailySchedule[]> {
  return apiFetch<DailySchedule[]>(
    `/api/v1/schedule?start_date=${start}&end_date=${end}`,
    signal ? { signal } : undefined,
  );
}
