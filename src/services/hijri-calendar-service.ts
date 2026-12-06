import { apiFetch } from '../api/api-client';
import { EidPrayerRecord, HijriCalendarStatus, SubmitOverridePayload } from '../types';

const partnerApiKey = import.meta.env['VITE_PARTNER_API_KEY'] as string | undefined;
const partnerHeaders = partnerApiKey ? { 'x-api-key': partnerApiKey } : undefined;

export async function fetchHijriStatus(): Promise<HijriCalendarStatus> {
  return apiFetch<HijriCalendarStatus>(
    partnerApiKey ? '/api/v1/partner/governance/hijri-calendar' : '/api/v1/hijri-calendar/status',
    partnerHeaders ? { headers: partnerHeaders } : undefined,
  );
}

// Moon-sighting governance remains on the legacy platform-controlled route.
export async function submitOverride(payload: SubmitOverridePayload): Promise<void> {
  return apiFetch<void>('/api/v1/hijri-calendar/override', {
    method: 'POST',
    requiresAuth: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
export async function deleteOverride(): Promise<void> {
  return apiFetch<void>('/api/v1/hijri-calendar/override', {
    method: 'DELETE',
    requiresAuth: true,
  });
}

export async function fetchEidPrayers(date?: string, admin?: boolean): Promise<EidPrayerRecord[]> {
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  const query = params.toString();
  const base = admin
    ? '/api/v1/partner/admin/eid-prayers'
    : partnerApiKey
      ? '/api/v1/partner/hijri-calendar/eid-prayers'
      : '/api/v1/hijri-calendar/eid-prayers';
  return apiFetch<EidPrayerRecord[]>(
    query ? `${base}?${query}` : base,
    !admin && partnerHeaders ? { headers: partnerHeaders } : undefined,
  );
}

export async function saveEidPrayers(payload: {
  type: 'EID_AL_FITR' | 'EID_AL_ADHA';
  hijriYear: number;
  date: string;
  prayers: { label: string; time: string }[];
}): Promise<void> {
  return apiFetch<void>('/api/v1/partner/admin/eid-prayers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function fetchQiyamConfig(
  admin = false,
): Promise<{ hijri_year: number; start_time: string } | null> {
  const path = admin
    ? '/api/v1/partner/admin/qiyam-config'
    : partnerApiKey
      ? '/api/v1/partner/hijri-calendar/qiyam-config'
      : '/api/v1/hijri-calendar/qiyam-config';
  return apiFetch<{ hijri_year: number; start_time: string } | null>(
    path,
    !admin && partnerHeaders ? { headers: partnerHeaders } : undefined,
  );
}

export async function saveQiyamConfig(startTime: string, hijriYear?: number): Promise<void> {
  return apiFetch<void>('/api/v1/partner/admin/qiyam-config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ hijriYear, start_time: startTime }),
  });
}
