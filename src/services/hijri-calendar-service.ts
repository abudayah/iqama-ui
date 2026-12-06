import { apiFetch } from '../api/api-client';
import { EidPrayerRecord, HijriCalendarStatus, SubmitOverridePayload } from '../types';

export async function fetchHijriStatus(): Promise<HijriCalendarStatus> {
  return apiFetch<HijriCalendarStatus>('/api/v1/hijri-calendar/status');
}

// Moon-sighting governance remains on the legacy platform-controlled route.
export async function submitOverride(payload: SubmitOverridePayload): Promise<void> {
  return apiFetch<void>('/api/v1/hijri-calendar/override', {
    method: 'POST', requiresAuth: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
}
export async function deleteOverride(): Promise<void> {
  return apiFetch<void>('/api/v1/hijri-calendar/override', { method: 'DELETE', requiresAuth: true });
}

export async function fetchEidPrayers(date?: string, admin?: boolean): Promise<EidPrayerRecord[]> {
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  const query = params.toString();
  const base = admin ? '/api/v1/partner/admin/eid-prayers' : '/api/v1/hijri-calendar/eid-prayers';
  return apiFetch<EidPrayerRecord[]>(query ? `${base}?${query}` : base);
}

export async function saveEidPrayers(payload: {
  type: 'EID_AL_FITR' | 'EID_AL_ADHA'; hijriYear: number; date: string;
  prayers: { label: string; time: string }[];
}): Promise<void> {
  return apiFetch<void>('/api/v1/partner/admin/eid-prayers', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
}

export async function fetchQiyamConfig(admin = false): Promise<{ hijri_year: number; start_time: string } | null> {
  const path = admin ? '/api/v1/partner/admin/qiyam-config' : '/api/v1/hijri-calendar/qiyam-config';
  return apiFetch<{ hijri_year: number; start_time: string } | null>(path);
}

export async function saveQiyamConfig(startTime: string, hijriYear?: number): Promise<void> {
  return apiFetch<void>('/api/v1/partner/admin/qiyam-config', {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ hijriYear, start_time: startTime }),
  });
}
