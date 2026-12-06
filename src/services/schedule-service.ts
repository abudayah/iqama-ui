import { DailySchedule } from '../types/index';
import { apiFetch } from '../api/api-client';

const partnerApiKey = import.meta.env['VITE_PARTNER_API_KEY'] as string | undefined;

export async function fetchScheduleForDate(date: string): Promise<DailySchedule> {
  if (partnerApiKey)
    return apiFetch<DailySchedule>(`/api/v1/schedule/partner?date=${date}`, {
      headers: { 'x-api-key': partnerApiKey },
    });
  return apiFetch<DailySchedule>(`/api/v1/schedule?date=${date}`);
}
export async function fetchScheduleForRange(start: string, end: string): Promise<DailySchedule[]> {
  if (partnerApiKey) {
    return apiFetch<DailySchedule[]>(
      `/api/v1/schedule/partner?start_date=${start}&end_date=${end}`,
      { headers: { 'x-api-key': partnerApiKey } },
    );
  }
  return apiFetch<DailySchedule[]>(`/api/v1/schedule?start_date=${start}&end_date=${end}`);
}
